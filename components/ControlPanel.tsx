import React, { useState, useEffect, useRef } from 'react';
import { useMatch } from '../context/MatchContext';
import { Scene } from '../types';
import { X, Clock, PlayCircle, AlertTriangle, Users } from 'lucide-react';
import AudioPanel from './AudioPanel';
import { ClockWidget, ScoreboardWidget, SceneSelectorWidget, PenaltiesWidget, AudioWidget, RosterWidget, MediaButtonsWidget } from './DashboardWidgets';

// Simple Error Boundary
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error("ControlPanel Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-white bg-red-900/50 rounded-xl m-4 border-l-4 border-red-500">
          <h2 className="text-xl font-bold mb-2">En feil oppstod i kontrollpanelet.</h2>
          <pre className="text-[10px] opacity-70">{String(this.state.error)}</pre>
          <button onClick={() => window.location.reload()} className="mt-4 bg-red-600 px-4 py-2 rounded font-bold">Last på nytt</button>
        </div>
      );
    }
    return this.props.children;
  }
}

import UpdateNotification from './UpdateNotification';

const ControlPanel: React.FC = () => {
  return (
    <ErrorBoundary>
      <UpdateNotification />
      <ControlPanelContent />
    </ErrorBoundary>
  );
};

const ControlPanelContent: React.FC = () => {
  const { state, dispatch } = useMatch();

  // Local States
  const [showEndMatchConfirm, setShowEndMatchConfirm] = useState(false);
  const [selectingTeam, setSelectingTeam] = useState<'HOME' | 'AWAY' | null>(null);
  const [teamSearch, setTeamSearch] = useState('');
  const [buzzerVisual, setBuzzerVisual] = useState(false);
  const [showOvertimeModal, setShowOvertimeModal] = useState(false);
  const [overtimeInput, setOvertimeInput] = useState('5');

  // Audio Cache & Logic
  const audioCache = useRef<Record<string, HTMLAudioElement>>({});
  const buzzerTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getSoundUrl = (label: string) => {
    // Local files in public/Lydefekter
    const localPaths: Record<string, string> = {
      'Air Horn': '/Lydefekter/Air Horn.MP3',
      'Buzzer': '/Lydefekter/Buzzer.MP3',
      'Cheer': '/Lydefekter/Cheering .MP3',
      'Intro': '/Lydefekter/3-2-1-go.MP3',
    };
    if (localPaths[label]) return localPaths[label];
    const base = 'https://firebasestorage.googleapis.com/v0/b/penaltyboard.firebasestorage.app/o/';
    const suffix = '?alt=media';
    const remotePaths: Record<string, string> = {
      'Boo': 'Lyder%2FBoo.mp3',
      'Organ': 'https://www.soundjay.com/misc/sounds/music-box-1.mp3',
      'Def!': 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3'
    };
    const path = remotePaths[label];
    if (!path) return null;
    return path.startsWith('http') ? path : `${base}${path}${suffix}`;
  };

  const playSFX = (label: string) => {
    try {
      let audio = audioCache.current[label];
      const url = getSoundUrl(label);
      if (!audio) {
        if (!url) return;
        audio = new Audio(url);
        audio.preload = 'auto';
        audioCache.current[label] = audio;
      }
      if (audio.error) audio.load();
      audio.currentTime = 0;
      audio.play().catch(console.error);
    } catch (err) { console.error(err); }
  };

  const stopAllSFX = () => {
    Object.values(audioCache.current).forEach((audio: any) => {
      audio.pause();
      audio.currentTime = 0;
    });
  };

  useEffect(() => {
    const sounds = ['Air Horn', 'Buzzer', 'Cheer', 'Boo'];
    sounds.forEach(label => {
      const url = getSoundUrl(label);
      if (url) {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audioCache.current[label] = audio;
      }
    });
  }, []);

  // Spacebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_CLOCK' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Buzzer & Timers
  useEffect(() => {
    if (state.timeRemaining === 0 && state.period > 0 && state.activeScene !== Scene.STANDBY) {
      playSFX('Buzzer');
    }
  }, [state.timeRemaining, state.period, state.activeScene]);

  // Handle Transitions (Period End / Pause End)
  useEffect(() => {
    if (state.lastTransitionTimestamp > 0 && (state.lastTransitionType === 'PERIOD_END' || state.lastTransitionType === 'PAUSE_END')) {
      playSFX('Buzzer');
    }
  }, [state.lastTransitionTimestamp, state.lastTransitionType]);

  useEffect(() => {
    if (state.isClockRunning && state.matchConfig.hasBuzzerInterval && state.activeScene === Scene.GAME_ACTIVE) {
      const elapsed = state.matchConfig.periodLength - state.timeRemaining;
      if (elapsed > 0 && elapsed % state.matchConfig.buzzerIntervalSeconds === 0) {
        setBuzzerVisual(true);
        playSFX('Buzzer');

        if (buzzerTimeoutRef.current) clearTimeout(buzzerTimeoutRef.current);
        buzzerTimeoutRef.current = setTimeout(() => {
          setBuzzerVisual(false);
          buzzerTimeoutRef.current = null;
        }, 3000);
      }
    }
  }, [state.timeRemaining, state.isClockRunning, state.matchConfig.hasBuzzerInterval, state.activeScene]);

  useEffect(() => {
    return () => {
      if (buzzerTimeoutRef.current) clearTimeout(buzzerTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (state.isTimeoutActive && state.timeoutTimeRemaining === 0) {
      playSFX('Buzzer');
    }
  }, [state.timeoutTimeRemaining, state.isTimeoutActive]);

  const handleSetOvertime = () => {
    const minutes = parseInt(overtimeInput);
    if (!isNaN(minutes) && minutes > 0) {
      dispatch({ type: 'SET_OVERTIME_MODE', payload: { active: true, duration: minutes * 60 } });
      setShowOvertimeModal(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 overflow-hidden relative">



      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {/* FALLBACK STATIC GRID LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 auto-rows-min pb-20">

          {/* ROW 1: Clock & Scoreboard */}
          <div className="lg:col-span-12 xl:col-span-5 h-64 xl:h-56">
            <ClockWidget buzzerVisual={buzzerVisual} setShowEndMatchConfirm={setShowEndMatchConfirm} setShowOvertimeModal={setShowOvertimeModal} className="h-full w-full" />
          </div>
          <div className="lg:col-span-12 xl:col-span-7 h-64 xl:h-56">
            <ScoreboardWidget className="h-full w-full" />
          </div>

          {/* LEFT COLUMN */}
          <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4">
            <div className="h-40 xl:h-52">
              <SceneSelectorWidget className="h-full w-full" />
            </div>
            <div className="h-44">
              <MediaButtonsWidget className="h-full w-full" />
            </div>
            <div className="h-[480px]">
              <RosterWidget className="h-full w-full" />
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-4">
            <div className="h-56 xl:h-52">
              <PenaltiesWidget className="h-full w-full" />
            </div>
            <div className="h-[550px] xl:h-[624px]">
              <AudioWidget playSFX={playSFX} stopAllSFX={stopAllSFX} className="h-full w-full" />
            </div>
          </div>
        </div>
      </div>

      {/* STANDBY OVERLAY */}
      {state.activeScene === Scene.STANDBY && (
        <div className="absolute inset-0 z-[100] bg-slate-950/98 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
          <div className="max-w-xl w-full">
            <div className="mb-12">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 text-white font-display font-bold text-3xl mx-auto mb-6">AC</div>
              <h2 className="text-5xl font-black text-white uppercase italic tracking-tighter mb-2 drop-shadow-lg">Arena Control</h2>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-[0.2em] opacity-60">Produksjonsoppsett</p>
            </div>
            {/* Player Grid */}
            <div className="grid grid-cols-2 gap-8 relative p-8 rounded-[24px] overflow-hidden"
              style={{
                backgroundImage: 'url(/ice-rink-bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              {/* Subtle overlay for better card visibility */}
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-0"></div>

              {/* TEAM CARDS */}
              {['HOME', 'AWAY'].map(side => {
                const team = side === 'HOME' ? state.homeTeam : state.awayTeam;
                const isSelected = team.logoUrl !== '';
                return (
                  <div key={side} className={`relative z-10 p-8 rounded-[2rem] border-2 transition-all group flex flex-col items-center text-center ${isSelected ? 'bg-slate-900 border-slate-700 shadow-2xl' : 'bg-slate-900/50 border-dashed border-slate-800'}`}>
                    <div className={`w-32 h-32 bg-black rounded-full mb-6 flex items-center justify-center border-4 shadow-xl overflow-hidden transition-transform group-hover:scale-105 ${isSelected ? 'border-slate-700' : 'border-slate-800'}`}>
                      {isSelected ? <img src={team.logoUrl} className="w-full h-full object-contain p-4" /> : <Users size={48} className="text-slate-800" />}
                    </div>
                    <div className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">{side === 'HOME' ? 'Hjemmelag' : 'Bortelag'}</div>
                    <div className="text-2xl font-black text-white uppercase truncate px-2 mb-6 max-w-full">{isSelected ? team.internalName || team.name : 'Velg Lag...'}</div>

                    <button
                      onClick={() => setSelectingTeam(side as any)}
                      className={`w-full py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isSelected ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20'}`}
                    >
                      {isSelected ? 'Endre Valg' : 'Velg fra Bibliotek'}
                    </button>
                  </div>
                );
              })}

              {/* START BUTTON (Spans full width) */}
              <div className="col-span-2 relative z-10 pt-4 border-t border-white/10">
                <button
                  disabled={state.homeTeam.logoUrl === '' || state.awayTeam.logoUrl === ''}
                  onClick={() => dispatch({ type: 'START_MATCH' })}
                  className="w-full bg-gradient-to-r from-emerald-600 to-green-600 disabled:opacity-20 disabled:grayscale hover:brightness-110 text-white py-6 rounded-[2rem] font-black text-3xl uppercase italic flex items-center justify-center gap-4 transition-all active:scale-95 shadow-2xl shadow-green-900/40"
                >
                  <PlayCircle size={40} /> Start Produksjon
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TEAM SELECTOR */}
      {
        selectingTeam && (
          <div className="absolute inset-0 z-[250] bg-slate-950/95 backdrop-blur-sm p-8 flex items-center justify-center">
            <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-8 w-full max-w-2xl shadow-2xl flex flex-col max-h-[80vh]">
              <div className="flex justify-between items-center mb-8"><h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Velg {selectingTeam === 'HOME' ? 'Hjemmelag' : 'Bortelag'}</h3><button onClick={() => setSelectingTeam(null)} className="text-slate-500 hover:text-white bg-slate-800 p-2 rounded-full"><X /></button></div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {state.teamLibrary
                  .filter(t => selectingTeam === 'HOME' ? t.type === 'HOME_CLUB' : t.type === 'OPPONENT')
                  .filter(t => (t.internalName || t.name).toLowerCase().includes(teamSearch.toLowerCase())).map(team => (
                    <button key={team.id} onClick={() => { dispatch({ type: 'APPLY_TEAM_FROM_LIBRARY', payload: { side: selectingTeam, teamId: team.id } }); setSelectingTeam(null); }} className="w-full flex items-center gap-6 p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl border border-slate-700 transition group text-left"><div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center p-1 shrink-0"><img src={team.logoUrl} className="w-full h-full object-contain p-1" /></div><div className="flex-1 overflow-hidden"><div className="font-black text-white text-xl uppercase italic group-hover:text-cyan-400 truncate">{team.internalName || team.name}</div><div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{team.shortName} {team.internalName ? `• ${team.name}` : ''}</div></div></button>
                  ))}
              </div>
              <input type="text" placeholder="Søk..." className="mt-4 w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white" value={teamSearch} onChange={(e) => setTeamSearch(e.target.value)} />
            </div>
          </div>
        )
      }

      {/* END MATCH MODAL */}
      {
        showEndMatchConfirm && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl max-w-md w-full text-center">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">Avslutt Kamp?</h3>
              <p className="text-slate-400 mb-8">Dette vil nullstille tavla og statistikken.</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setShowEndMatchConfirm(false)} className="py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700">Avbryt</button>
                <button onClick={() => { dispatch({ type: 'END_MATCH' }); setShowEndMatchConfirm(false); }} className="py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500">Avslutt</button>
              </div>
            </div>
          </div>
        )
      }

      {/* OVERTIME MODAL */}
      {
        showOvertimeModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl max-w-sm w-full text-center">
              <Clock className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Start Overtid</h3>
              <p className="text-slate-400 mb-6">Sett lengde på overtid (minutter):</p>
              <input
                type="number"
                value={overtimeInput}
                onChange={(e) => setOvertimeInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-3 text-center text-2xl font-bold text-white mb-6 focus:border-orange-500 outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setShowOvertimeModal(false)} className="py-3 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700">Avbryt</button>
                <button onClick={handleSetOvertime} className="py-3 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-500">OK</button>
              </div>
            </div>
          </div>
        )
      }

    </div>
  );
};

export default ControlPanel;

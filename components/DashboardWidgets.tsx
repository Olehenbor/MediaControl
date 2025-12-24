import React, { useState } from 'react';
import { useMatch } from '../context/MatchContext';
import { Scene } from '../types';
import { Play, Pause, Plus, Minus, Power, Clock, Check, X, StopCircle, Zap, ListChecks, ListX, Settings2, Eye, EyeOff, Users, Film, Image } from 'lucide-react';
import AudioPanel from './AudioPanel';

// --- Shared Types ---
interface WidgetProps {
    className?: string;
    style?: React.CSSProperties;
    onMouseDown?: React.MouseEventHandler;
    onMouseUp?: React.MouseEventHandler;
    onTouchEnd?: React.TouchEventHandler;
}

// --- 1. CLOCK WIDGET ---
export const ClockWidget: React.FC<WidgetProps & { buzzerVisual: boolean, setShowEndMatchConfirm: (v: boolean) => void, setShowOvertimeModal: (v: boolean) => void }> = ({ buzzerVisual, setShowEndMatchConfirm, setShowOvertimeModal, ...props }) => {
    const { state, dispatch } = useMatch();

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleTimeoutAction = (team: 'HOME' | 'AWAY') => {
        const isUsed = team === 'HOME' ? state.homeTimeoutUsed : state.awayTimeoutUsed;
        if (state.isTimeoutActive) {
            if (state.timeoutTeam === team) {
                dispatch({ type: 'TOGGLE_TIMEOUT', payload: { team: null } });
            } else if (!isUsed) {
                dispatch({ type: 'TOGGLE_TIMEOUT', payload: { team } });
            }
        } else if (!isUsed) {
            dispatch({ type: 'TOGGLE_TIMEOUT', payload: { team } });
        }
    };

    return (
        <div {...props} className={`h-full flex flex-col justify-between rounded-xl p-4 border shadow-xl transition-colors relative group ${buzzerVisual ? 'bg-red-900 border-red-500' : 'bg-slate-800 border-slate-700'} ${props.className}`}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${state.isOvertime ? 'bg-orange-600 text-white' : 'bg-slate-700 text-slate-300'}`}>{state.isOvertime ? 'Overtid' : `Periode ${state.period}`}</span>
                    <div className="flex bg-slate-900 rounded p-1 border border-slate-700 gap-1">
                        <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_PERIOD', payload: state.period - 1 })} className="text-slate-400 hover:text-white p-0.5"><Minus size={14} /></button>
                        <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_PERIOD', payload: state.period + 1 })} className="text-slate-400 hover:text-white p-0.5"><Plus size={14} /></button>
                    </div>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowOvertimeModal(true)} className={`ml-2 px-3 py-1 rounded border text-[10px] font-black uppercase transition-all ${state.isOvertime ? 'bg-orange-600 border-orange-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>OT</button>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => state.penaltyShootout.isActive ? dispatch({ type: 'END_PENALTY_SHOOTOUT' }) : dispatch({ type: 'START_PENALTY_SHOOTOUT' })} className={`ml-2 px-3 py-1 rounded border text-[10px] font-black uppercase transition-all ${state.penaltyShootout.isActive ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-500 hover:text-white'}`}>Straffer</button>
                </div>
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowEndMatchConfirm(true)} className="p-1 text-red-500 hover:bg-red-950/30 rounded transition"><Power size={18} /></button>
            </div>

            <div className="flex items-center gap-4 mb-4 flex-1">
                <div className={`text-6xl font-display font-bold tabular-nums tracking-widest bg-black/40 px-4 py-2 rounded-lg ${state.isTimeoutActive ? 'text-indigo-400' : buzzerVisual ? 'text-red-400' : 'text-white'}`}>{formatTime(state.isTimeoutActive ? state.timeoutTimeRemaining : state.timeRemaining)}</div>
                <div className="flex flex-col gap-2 flex-1 h-full">
                    <div className="flex gap-2 h-full relative">
                        <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'TOGGLE_CLOCK' })} className={`flex-1 rounded-xl flex items-center justify-center text-white shadow-lg transition ${state.isClockRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-green-600 hover:bg-green-700'}`}>{state.isClockRunning ? <Pause size={24} /> : <Play size={24} className="ml-1" />}</button>

                        <div className="flex-1 flex flex-col gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-700">
                            <div className="flex justify-center text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5"><Clock size={8} className="mr-1" /> Timeout</div>
                            <button onMouseDown={(e) => e.stopPropagation()} disabled={state.homeTimeoutUsed && !(state.isTimeoutActive && state.timeoutTeam === 'HOME')} onClick={() => handleTimeoutAction('HOME')} className={`w-full py-2 rounded text-[10px] font-black uppercase transition-all ${state.isTimeoutActive && state.timeoutTeam === 'HOME' ? 'bg-white text-indigo-600 animate-pulse ring-2 ring-indigo-500' : state.homeTimeoutUsed ? 'bg-slate-800 text-slate-600 cursor-not-allowed grayscale' : 'bg-red-600 hover:bg-red-500 text-white'}`}>{state.homeTimeoutUsed && !state.isTimeoutActive ? 'BRUKT' : 'HJEMME'}</button>
                            <button onMouseDown={(e) => e.stopPropagation()} disabled={state.awayTimeoutUsed && !(state.isTimeoutActive && state.timeoutTeam === 'AWAY')} onClick={() => handleTimeoutAction('AWAY')} className={`w-full py-2 rounded text-[10px] font-black uppercase transition-all ${state.isTimeoutActive && state.timeoutTeam === 'AWAY' ? 'bg-white text-indigo-600 animate-pulse ring-2 ring-indigo-500' : state.awayTimeoutUsed ? 'bg-slate-800 text-slate-600 cursor-not-allowed grayscale' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}>{state.awayTimeoutUsed && !state.isTimeoutActive ? 'BRUKT' : 'BORTE'}</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex gap-1">
                    {[60, 10, 1].map(v => <button onMouseDown={(e) => e.stopPropagation()} key={`p${v}`} onClick={() => dispatch({ type: 'ADJUST_TIME', payload: v })} className="flex-1 bg-emerald-900/20 text-emerald-400 text-[10px] font-bold py-2 rounded border border-emerald-900/50">+{v}s</button>)}
                </div>
                <div className="flex gap-1">
                    {[60, 10, 1].map(v => <button onMouseDown={(e) => e.stopPropagation()} key={`m${v}`} onClick={() => dispatch({ type: 'ADJUST_TIME', payload: -v })} className="flex-1 bg-red-900/20 text-red-400 text-[10px] font-bold py-2 rounded border border-red-800/50">-{v}s</button>)}
                </div>
            </div>

            {/* Penalty Shootout UI - Absolute Overlay */}
            {state.penaltyShootout.isActive && (
                <div className="absolute top-[95%] left-0 w-full bg-slate-800 border border-slate-600 rounded-b-xl p-3 shadow-2xl z-50">
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-2 items-center">
                            <div className="w-20 text-[10px] font-black text-slate-500 uppercase">Hjemme</div>
                            <div className="flex-1 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                                {Array.from({ length: state.penaltyShootout.currentRound }).map((_, i) => {
                                    const result = state.penaltyShootout.homeShots[i];
                                    return (
                                        <button onMouseDown={(e) => e.stopPropagation()} key={`h-${i}`} onClick={() => { const next = result === null ? 'GOAL' : result === 'GOAL' ? 'MISS' : null; dispatch({ type: 'UPDATE_PENALTY_SHOT', payload: { team: 'HOME', index: i, result: next as any } }); dispatch({ type: 'CHECK_SUDDEN_DEATH' }); }} className={`w-8 h-8 rounded border flex items-center justify-center transition-all ${result === 'GOAL' ? 'bg-green-600 border-green-500 text-white' : result === 'MISS' ? 'bg-red-600 border-red-500 text-white' : 'bg-slate-900 border-slate-600 hover:border-slate-400'}`}>{result === 'GOAL' && <Check size={16} strokeWidth={4} />}{result === 'MISS' && <X size={16} strokeWidth={4} />}</button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="flex gap-2 items-center">
                            <div className="w-20 text-[10px] font-black text-slate-500 uppercase">Borte</div>
                            <div className="flex-1 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                                {Array.from({ length: state.penaltyShootout.currentRound }).map((_, i) => {
                                    const result = state.penaltyShootout.awayShots[i];
                                    return (
                                        <button onMouseDown={(e) => e.stopPropagation()} key={`a-${i}`} onClick={() => { const next = result === null ? 'GOAL' : result === 'GOAL' ? 'MISS' : null; dispatch({ type: 'UPDATE_PENALTY_SHOT', payload: { team: 'AWAY', index: i, result: next as any } }); dispatch({ type: 'CHECK_SUDDEN_DEATH' }); }} className={`w-8 h-8 rounded border flex items-center justify-center transition-all ${result === 'GOAL' ? 'bg-green-600 border-green-500 text-white' : result === 'MISS' ? 'bg-red-600 border-red-500 text-white' : 'bg-slate-900 border-slate-600 hover:border-slate-400'}`}>{result === 'GOAL' && <Check size={16} strokeWidth={4} />}{result === 'MISS' && <X size={16} strokeWidth={4} />}</button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- 2. SCOREBOARD WIDGET ---
export const ScoreboardWidget: React.FC<WidgetProps> = (props) => {
    const { state, dispatch } = useMatch();
    return (
        <div {...props} className={`bg-slate-800 rounded-xl p-3 border border-slate-700 flex gap-3 h-full ${props.className}`}>
            {['HOME', 'AWAY'].map(side => {
                const team = side === 'HOME' ? state.homeTeam : state.awayTeam;
                const isTimeout = state.isTimeoutActive && state.timeoutTeam === side;
                const shots = side === 'HOME' ? state.shots.home : state.shots.away;
                return (
                    <div key={side} className={`flex-1 bg-slate-900/50 rounded-xl p-2 border-t-4 flex flex-col gap-2 transition-all ${isTimeout ? 'ring-2 ring-indigo-500 bg-indigo-500/10 scale-[1.02]' : ''}`} style={{ borderColor: team.color }}>
                        {/* HEADER */}
                        <div className="flex items-center gap-3 h-12 shrink-0">
                            <div className="w-12 h-12 rounded-lg flex items-center justify-center p-1 shrink-0">
                                {team.logoUrl ? <img src={team.logoUrl} className="w-full h-full object-contain" /> : <Users size={24} className="text-slate-500" />}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <div className="text-xs font-black text-white truncate uppercase italic">{team.internalName || team.name}</div>
                                <div className="text-[10px] font-black text-cyan-400/80 uppercase truncate">Storskjerm: {team.name}</div>
                            </div>
                        </div>

                        {/* SKUDD - Compact */}
                        <div className="bg-black/40 rounded-lg p-1 border border-slate-800 flex items-center gap-2 shrink-0 h-10">
                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest w-20 text-center">Skudd</div>
                            <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'ADD_SHOT', payload: side as any })} className="w-8 h-8 flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-white rounded transition shadow"><Plus size={14} /></button>
                            <div className="flex-1 text-center text-xl font-black text-cyan-400 tabular-nums">{shots}</div>
                            <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'REMOVE_SHOT', payload: side as any })} className="w-8 h-8 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-400 rounded transition"><Minus size={14} /></button>
                        </div>

                        {/* MÅL - Flexible height but constrained */}
                        <div className="flex-1 flex items-stretch gap-2 min-h-0">
                            {side === 'AWAY' && (
                                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'TOGGLE_AWAY_GOAL_SCENE' })} className={`w-10 flex items-center justify-center rounded-lg transition border ${state.showAwayGoalScene ? 'bg-slate-700 border-slate-600 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-600'}`} title="Vis/Skjul Målfeiring">
                                    {state.showAwayGoalScene ? <Eye size={18} /> : <EyeOff size={18} />}
                                </button>
                            )}
                            <button onMouseDown={(e) => e.stopPropagation()} onClick={() => { dispatch({ type: 'ADD_GOAL_DETAILS', payload: { team: side as any } }); }} className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg font-black flex items-center justify-center gap-4 shadow-lg shadow-black/40 transition active:scale-95 group relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                <div className="bg-white/20 p-1 rounded group-hover:bg-white/30 z-10"><Plus size={18} /></div>
                                <div className="text-4xl tabular-nums drop-shadow-md z-10">{team.score}</div>
                            </button>
                            <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'ADJUST_SCORE', payload: { team: side as any, amount: -1 } })} className="w-10 bg-red-950/40 hover:bg-red-900/60 text-red-500 rounded-lg flex items-center justify-center transition border border-red-900/30">
                                <Minus size={16} />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// --- 3. SCENE SELECTOR WIDGET ---
export const SceneSelectorWidget: React.FC<WidgetProps> = (props) => {
    const { state, dispatch } = useMatch();
    const [showPreMatchEdit, setShowPreMatchEdit] = useState(false);

    return (
        <div {...props} className={`bg-slate-800 p-2 rounded-xl border border-slate-700 h-full flex flex-col ${props.className}`}>
            {/* Compact Header or just remove label if it's obvious? Keeping it tiny for context */}
            <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block shrink-0">Scene Velger</label>
            <div className="grid grid-cols-2 gap-2 flex-1 min-h-0">
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_SCENE', payload: Scene.GAME_ACTIVE })} className={`h-full rounded-lg font-black text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center ${state.activeScene === Scene.GAME_ACTIVE ? 'bg-green-600 border-2 border-green-400 text-white shadow-green-900/50' : 'bg-slate-700 border-2 border-slate-600 text-slate-300 hover:bg-slate-600'}`}>LIVE</button>
                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_SCENE', payload: Scene.PAUSE })} className={`h-full rounded-lg font-black text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center ${state.activeScene === Scene.PAUSE ? 'bg-yellow-500 border-2 border-yellow-300 text-black shadow-yellow-900/50' : 'bg-slate-700 border-2 border-slate-600 text-slate-300 hover:bg-slate-600'}`}>PAUSE</button>

                <div className="relative group/pre h-full">
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_SCENE', payload: Scene.PRE_MATCH })} className={`w-full h-full rounded-lg font-bold text-sm shadow-lg transition-all transform flex items-center justify-center ${state.activeScene === Scene.PRE_MATCH ? 'bg-orange-500 border-2 border-orange-300 text-white shadow-orange-900/50' : 'bg-slate-700 border-2 border-slate-600 text-slate-300 hover:bg-slate-600'}`}>PRE-KAMP</button>

                    {/* Settings Button - High Visibility */}
                    <button
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => { e.stopPropagation(); setShowPreMatchEdit(!showPreMatchEdit); }}
                        className="absolute top-1 right-1 w-9 h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition z-20 flex items-center justify-center shadow-md border border-indigo-400/50"
                        title="Innstillinger for Pre-Match"
                    >
                        <Settings2 size={20} />
                    </button>

                    {showPreMatchEdit && (
                        <div onMouseDown={(e) => e.stopPropagation()} className="absolute top-[110%] left-0 w-[280px] bg-slate-800 border-2 border-slate-600 p-4 rounded-xl z-[1000] shadow-2xl animate-in slide-in-from-top-2">
                            <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                                <span className="text-white text-xs font-black uppercase tracking-wider">Pre-Match Oppsett</span>
                                <button onClick={() => setShowPreMatchEdit(false)} className="text-slate-400 hover:text-white"><X size={16} /></button>
                            </div>

                            {/* Option 1: Match Start Time */}
                            <div className="mb-4">
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Kampstart (Klokkeslett)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="time"
                                        className="flex-1 bg-slate-900 border border-slate-600 rounded text-center text-white py-1.5 font-mono font-bold focus:border-indigo-500 outline-none"
                                        onChange={(e) => {
                                            if (e.target.value) {
                                                dispatch({ type: 'SET_PREMATCH_TARGET', payload: e.target.value });
                                                // Optional: Close modal on set? Maybe not.
                                            }
                                        }}
                                    />
                                </div>
                                <p className="text-[9px] text-slate-500 mt-1 italic">Nedtellingen justeres automatisk mot dette tidspunktet.</p>
                            </div>

                            {/* Option 2: Quick Duration */}
                            <div className="mb-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Nedtelling</label>
                                <div className="grid grid-cols-2 gap-2 mb-2">
                                    <button onClick={() => dispatch({ type: 'SET_PREMATCH_TIMER_ACTIVE', payload: !state.preMatchTimer.isActive })} className={`py-2 rounded text-xs font-bold transition-all transform active:scale-95 shadow-md ${state.preMatchTimer.isActive ? 'bg-red-600 border-red-500 text-white animate-pulse' : 'bg-green-600 border-green-500 text-white hover:bg-green-500'}`}>
                                        {state.preMatchTimer.isActive ? 'PAUSE NEDTELLING' : 'START NEDTELLING'}
                                    </button>
                                </div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Sett Tid (Raskt)</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button onClick={() => dispatch({ type: 'SET_PREMATCH_TIMER', payload: 60 * 60 })} className="bg-slate-700 hover:bg-slate-600 text-white py-2 rounded text-xs font-bold transition border border-slate-600">60m</button>
                                    <button onClick={() => dispatch({ type: 'SET_PREMATCH_TIMER', payload: 20 * 60 })} className="bg-slate-700 hover:bg-slate-600 text-white py-2 rounded text-xs font-bold transition border border-slate-600">20m</button>
                                    <button onClick={() => dispatch({ type: 'SET_PREMATCH_TIMER', payload: 15 * 60 })} className="bg-slate-700 hover:bg-slate-600 text-white py-2 rounded text-xs font-bold transition border border-slate-600">15m</button>
                                </div>
                            </div>

                            <button onClick={() => setShowPreMatchEdit(false)} className="w-full bg-green-600 hover:bg-green-500 text-white mt-4 rounded-lg py-2 text-xs font-bold uppercase transition shadow-lg">Lukk</button>
                        </div>
                    )}
                </div>

                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_SCENE', payload: Scene.STANDBY })} className={`h-full rounded-lg font-bold text-sm shadow-lg transition-all transform flex flex-col items-center justify-center ${state.activeScene === Scene.STANDBY ? 'bg-slate-500 border-2 border-slate-300 text-white shadow-slate-900/50' : 'bg-slate-800 border-2 border-slate-800 text-slate-500 hover:bg-slate-700'}`}><span className="text-[9px] opacity-70 leading-none">Overlay:</span>STANDBY</button>
            </div>
        </div>
    );
};

// --- 4. PENALTIES WIDGET ---
export const PenaltiesWidget: React.FC<WidgetProps> = (props) => {
    const { state, dispatch } = useMatch();
    const [penaltyTeam, setPenaltyTeam] = useState<'HOME' | 'AWAY'>('HOME');
    const [penaltyPlayerNumber, setPenaltyPlayerNumber] = useState('');
    const [penaltyDuration, setPenaltyDuration] = useState(120);

    const handleAddPenalty = () => {
        if (!penaltyPlayerNumber) return;
        dispatch({
            type: 'ADD_PENALTY',
            payload: {
                id: Math.random().toString(36).substr(2, 9),
                team: penaltyTeam,
                playerNumber: penaltyPlayerNumber,
                duration: penaltyDuration,
                originalDuration: penaltyDuration
            }
        });
        setPenaltyPlayerNumber('');
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div {...props} className={`bg-slate-800 p-3 rounded-xl border border-slate-700 h-full flex gap-4 ${props.className}`}>

            {/* LEFT SIDE: CONTROLS */}
            <div className="w-48 xl:w-56 flex flex-col gap-2 shrink-0">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-400 uppercase">Ny Utvisning</label>
                </div>

                {/* Team Selector */}
                <div className="flex rounded-lg overflow-hidden border border-slate-600 h-10 shrink-0">
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setPenaltyTeam('HOME')} className={`flex-1 font-black text-xs uppercase transition-colors flex items-center justify-center gap-2 ${penaltyTeam === 'HOME' ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>HJEMME</button>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setPenaltyTeam('AWAY')} className={`flex-1 font-black text-xs uppercase transition-colors flex items-center justify-center gap-2 ${penaltyTeam === 'AWAY' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>BORTE</button>
                </div>

                {/* Inputs */}
                <div className={`p-2 rounded-lg border border-slate-600 flex flex-col gap-2 flex-1 ${penaltyTeam === 'HOME' ? 'bg-red-900/10' : 'bg-blue-900/10'}`}>
                    <div className="flex gap-2 h-12">
                        <input
                            type="text"
                            placeholder="#"
                            className="w-16 bg-slate-900 border border-slate-600 rounded text-center font-mono text-2xl font-black text-white focus:outline-none focus:border-cyan-500"
                            value={penaltyPlayerNumber}
                            onChange={(e) => setPenaltyPlayerNumber(e.target.value)}
                            onMouseDown={(e) => e.stopPropagation()}
                        />
                        <div className="grid grid-cols-2 gap-1 flex-1">
                            {(state.matchConfig.penaltyOptions || [120, 300]).map(dur => (
                                <button onMouseDown={(e) => e.stopPropagation()} key={dur} onClick={() => setPenaltyDuration(dur)} className={`font-bold rounded border text-[10px] flex items-center justify-center transition ${penaltyDuration === dur ? 'bg-white text-black border-white' : 'bg-slate-800 border-slate-600 text-slate-300'}`}>{Math.floor(dur / 60)} min</button>
                            ))}
                        </div>
                    </div>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={handleAddPenalty} className={`w-full py-2 mt-auto rounded-lg font-black text-sm shadow-lg transition-all active:scale-[0.98] uppercase flex items-center justify-center gap-2 ${penaltyTeam === 'HOME' ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}><Plus size={16} /> LEGG TIL</button>
                </div>
            </div>

            {/* RIGHT SIDE: LISTS */}
            <div className="flex-1 grid grid-cols-2 gap-3 min-w-0">
                {/* Home Penalties */}
                <div className="bg-slate-900/30 rounded-lg p-2 border border-slate-700/50 flex flex-col overflow-hidden">
                    <div className="text-[10px] font-black uppercase text-slate-500 mb-2 pb-1 border-b border-slate-700 flex justify-between items-center">
                        <span className="text-red-500">Hjemmelag</span>
                        <span>{state.penalties.filter(p => p.team === 'HOME').length} aktive</span>
                    </div>
                    <div className="space-y-1 overflow-y-auto flex-1 custom-scrollbar pr-1">
                        {state.penalties.filter(p => p.team === 'HOME').length === 0 && <div className="text-center text-[10px] text-slate-600 italic py-4">Ingen utvisninger</div>}
                        {state.penalties.filter(p => p.team === 'HOME').map(p => (
                            <div key={p.id} className="flex items-center justify-between bg-slate-800 p-1.5 rounded border-l-2 border-red-500">
                                <span className="font-black text-white text-sm">#{p.playerNumber}</span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-yellow-400 font-bold text-xs">{formatTime(p.duration)}</span>
                                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'REMOVE_PENALTY', payload: p.id })} className="text-slate-500 hover:text-red-400"><X size={12} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Away Penalties */}
                <div className="bg-slate-900/30 rounded-lg p-2 border border-slate-700/50 flex flex-col overflow-hidden">
                    <div className="text-[10px] font-black uppercase text-slate-500 mb-2 pb-1 border-b border-slate-700 flex justify-between items-center">
                        <span className="text-blue-500">Bortelag</span>
                        <span>{state.penalties.filter(p => p.team === 'AWAY').length} aktive</span>
                    </div>
                    <div className="space-y-1 overflow-y-auto flex-1 custom-scrollbar pr-1">
                        {state.penalties.filter(p => p.team === 'AWAY').length === 0 && <div className="text-center text-[10px] text-slate-600 italic py-4">Ingen utvisninger</div>}
                        {state.penalties.filter(p => p.team === 'AWAY').map(p => (
                            <div key={p.id} className="flex items-center justify-between bg-slate-800 p-1.5 rounded border-l-2 border-blue-500">
                                <span className="font-black text-white text-sm">#{p.playerNumber}</span>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-yellow-400 font-bold text-xs">{formatTime(p.duration)}</span>
                                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'REMOVE_PENALTY', payload: p.id })} className="text-slate-500 hover:text-red-400"><X size={12} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 5. AUDIO & ROSTER PLACEHOLDERS ---
export const AudioWidget: React.FC<WidgetProps & { playSFX: (l: string) => void, stopAllSFX: () => void }> = ({ playSFX, stopAllSFX, ...props }) => {
    const sfx = [
        { label: 'Air Horn', color: 'bg-red-600' },
        { label: 'Buzzer', color: 'bg-amber-600' },
        { label: 'Cheer', color: 'bg-green-600' },
        { label: 'Intro', color: 'bg-indigo-600' },
        { label: 'Stop Lyd', color: 'bg-slate-700 border-red-500 border-b-4 text-red-500' },
    ];
    return (
        <div {...props} className={`flex flex-col gap-4 h-full ${props.className}`}>
            <div className="grid grid-cols-5 gap-2 shrink-0">
                {sfx.map((sound, i) => (
                    <button onMouseDown={(e) => e.stopPropagation()} key={i} className={`${sound.color} hover:brightness-110 active:scale-95 transition text-white py-2 rounded-lg border-b-2 border-black/30 shadow-lg flex flex-col items-center justify-center group`} onClick={() => sound.label === 'Stop Lyd' ? stopAllSFX() : playSFX(sound.label)}>
                        {sound.label === 'Stop Lyd' ? <StopCircle size={12} className="mb-0.5" /> : <Zap size={12} className="mb-0.5 opacity-50 group-hover:opacity-100" />}
                        <span className="text-[9px] font-black uppercase tracking-tighter">{sound.label}</span>
                    </button>
                ))}
            </div>
            <div className="bg-slate-800 p-2 rounded-xl border border-slate-700 flex-1">
                <AudioPanel />
            </div>
        </div>
    );
};

export const RosterWidget: React.FC<WidgetProps> = (props) => {
    const { state, dispatch } = useMatch();
    const [rosterTab, setRosterTab] = useState<'HOME' | 'AWAY'>('HOME');
    const sortedRoster = [...(rosterTab === 'HOME' ? state.homeTeam.players : state.awayTeam.players)].sort((a, b) => (parseInt(a.number) || 0) - (parseInt(b.number) || 0));
    const selectedCount = state.playerPresentation.selectedPlayerIds.length;

    return (
        <div {...props} className={`bg-slate-800 p-2 rounded-xl border border-slate-700 h-full flex flex-col ${props.className}`}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-700">
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setRosterTab('HOME')} className={`px-2 py-1 rounded-md text-[9px] font-black transition ${rosterTab === 'HOME' ? 'bg-slate-800 text-white shadow' : 'text-slate-500'}`}>HJEMME</button>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setRosterTab('AWAY')} className={`px-2 py-1 rounded-md text-[9px] font-black transition ${rosterTab === 'AWAY' ? 'bg-slate-800 text-white shadow' : 'text-slate-500'}`}>BORTE</button>
                </div>

                <div className="flex items-center gap-2 bg-slate-900/50 px-2 py-1 rounded-lg border border-slate-700 mx-2">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Hastighet</span>
                    <input
                        type="range"
                        min="1"
                        max="10"
                        step="1"
                        value={state.playerPresentation.intervalSeconds}
                        onChange={(e) => dispatch({ type: 'SET_PRESENTATION_INTERVAL', payload: parseInt(e.target.value) })}
                        onMouseDown={(e) => e.stopPropagation()}
                        className="w-20 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                    <span className="text-[10px] font-mono font-bold text-cyan-400 w-5 text-right">{state.playerPresentation.intervalSeconds}s</span>
                </div>
                <div className="flex gap-1 items-center">
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SELECT_ALL_PRESENTATION_PLAYERS', payload: { teamId: rosterTab } })} className="p-1 text-slate-400 hover:text-cyan-400 transition" title="Merk alle"><ListChecks size={14} /></button>
                    <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'CLEAR_PRESENTATION_PLAYERS' })} className="p-1 text-slate-400 hover:text-red-400 transition" title="Fjern alle"><ListX size={14} /></button>
                    {state.playerPresentation.isActive ? (
                        <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'STOP_PLAYER_PRESENTATION' })} className="bg-red-600 hover:bg-red-500 text-white px-2 py-1 rounded-lg text-[9px] font-black uppercase shadow-lg flex items-center gap-1 animate-pulse"><StopCircle size={10} /> Stop</button>
                    ) : (
                        <button onMouseDown={(e) => e.stopPropagation()} disabled={selectedCount === 0} onClick={() => dispatch({ type: 'START_PLAYER_PRESENTATION', payload: { teamId: rosterTab } })} className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase shadow-lg transition-all ${selectedCount > 0 ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}>Start ({selectedCount})</button>
                    )}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 relative rounded-lg bg-slate-950/50 p-2">
                <div className="grid grid-cols-4 lg:grid-cols-6 gap-1 content-start">
                    {sortedRoster.map(player => {
                        const isLiveOverlay = state.overlayPlayer?.player.id === player.id;
                        const isSelectedForPresentation = state.playerPresentation.selectedPlayerIds.includes(player.id);
                        return (
                            <div key={player.id} className="relative group">
                                <button onMouseDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'SET_OVERLAY_PLAYER', payload: isLiveOverlay ? null : { player, teamId: rosterTab } })} className={`w-full flex flex-col items-center justify-center p-1 rounded border transition h-14 ${isLiveOverlay ? 'border-yellow-400 bg-yellow-400/10' : isSelectedForPresentation ? 'border-cyan-500/40 bg-slate-800/80' : 'border-slate-700 bg-slate-900'}`}>
                                    <div className="text-lg font-black text-white leading-none mb-0.5">#{player.number}</div>
                                    <div className="text-[8px] font-bold text-slate-400 uppercase truncate w-full text-center px-0.5">{player.name}</div>
                                </button>
                                <button onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_PLAYER_SELECTION', payload: { playerId: player.id } }); }} className={`absolute -top-1 -right-1 w-4 h-4 rounded border flex items-center justify-center transition-all z-10 ${isSelectedForPresentation ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-slate-800 border-slate-600 text-slate-600 hover:border-slate-400'}`}>
                                    {isSelectedForPresentation ? <Check size={8} strokeWidth={4} /> : <div className="w-1 h-1 rounded-full bg-current opacity-20" />}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// --- 6. MEDIA BUTTONS WIDGET ---
export const MediaButtonsWidget: React.FC<WidgetProps> = (props) => {
    const { state, dispatch } = useMatch();
    const [mediaTeam, setMediaTeam] = useState<'HOME' | 'AWAY'>('HOME');
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [tempLabel, setTempLabel] = useState('');
    const [tempHasAudio, setTempHasAudio] = useState(false);

    // Determine active buttons based on selected team
    const activeButtons = mediaTeam === 'HOME' ? state.homeMediaButtons : state.awayMediaButtons;
    const activeTeamName = mediaTeam === 'HOME' ? state.homeTeam.shortName : state.awayTeam.shortName;
    const activeColor = mediaTeam === 'HOME' ? state.homeTeam.color : state.awayTeam.color;

    const startEditing = (index: number) => {
        const btn = activeButtons[index];
        setEditingIndex(index);
        setTempLabel(btn.label || '');
        setTempHasAudio(btn.hasAudio);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && editingIndex !== null) {
            const isVideo = file.type.startsWith('video');
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) {
                    dispatch({
                        type: 'SET_MEDIA_BUTTON_CONFIG',
                        payload: {
                            teamId: mediaTeam,
                            index: editingIndex,
                            data: {
                                url: ev.target.result as string,
                                type: isVideo ? 'VIDEO' : 'IMAGE',
                                label: tempLabel || file.name.split('.')[0].substring(0, 12),
                                hasAudio: isVideo
                            }
                        }
                    });
                    setTempLabel(prev => prev || file.name.split('.')[0].substring(0, 12));
                    setTempHasAudio(isVideo);
                }
            };
            reader.readAsDataURL(file);
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const saveConfig = () => {
        if (editingIndex !== null) {
            dispatch({
                type: 'SET_MEDIA_BUTTON_CONFIG',
                payload: {
                    teamId: mediaTeam,
                    index: editingIndex,
                    data: {
                        label: tempLabel,
                        hasAudio: tempHasAudio
                    }
                }
            });
            setEditingIndex(null);
        }
    };

    const handleDelete = () => {
        if (editingIndex !== null) {
            dispatch({ type: 'CLEAR_MEDIA_BUTTON', payload: { teamId: mediaTeam, index: editingIndex } });
            setEditingIndex(null);
        }
    };

    return (
        <div {...props} className={`bg-slate-800 p-2 rounded-xl border border-slate-700 h-full flex flex-col relative ${props.className}`}>
            <div className="flex justify-between items-center mb-1 px-1 min-h-[20px]">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Hurtig Media</label>
                <div className="flex bg-slate-900 rounded p-0.5 border border-slate-700">
                    <button
                        onClick={() => setMediaTeam('HOME')}
                        className={`text-[9px] font-bold px-2 py-0.5 rounded transition ${mediaTeam === 'HOME' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        {state.homeTeam.shortName || 'HJEMME'}
                    </button>
                    <button
                        onClick={() => setMediaTeam('AWAY')}
                        className={`text-[9px] font-bold px-2 py-0.5 rounded transition ${mediaTeam === 'AWAY' ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        {state.awayTeam.shortName || 'BORTE'}
                    </button>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*" />
            </div>

            <div className="flex-1 grid grid-cols-3 gap-2 min-h-0">
                {activeButtons.map((btn, index) => {
                    const isActive = state.activeMediaId === btn.id;
                    const hasContent = !!btn.url;

                    return (
                        <div key={btn.id} className="relative group h-full">
                            <button
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={() => {
                                    if (!hasContent) {
                                        startEditing(index);
                                    } else {
                                        isActive ? dispatch({ type: 'STOP_MEDIA_BUTTON' }) : dispatch({ type: 'PLAY_MEDIA_BUTTON', payload: btn.id });
                                    }
                                }}
                                className={`w-full h-full rounded-lg border-2 flex flex-col items-center justify-center p-1 transition-all
                                    ${!hasContent ? 'border-dashed border-slate-700 text-slate-600 bg-slate-900/50 hover:bg-slate-800 hover:border-slate-500' :
                                        isActive ? 'bg-red-600 border-red-400 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse' :
                                            'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600 hover:border-slate-500'}`}
                            >
                                {!hasContent ? (
                                    <>
                                        <Plus size={16} className="mb-0.5 opacity-50" />
                                        <span className="text-[8px] font-bold uppercase">Legg til</span>
                                    </>
                                ) : (
                                    <>
                                        {isActive ? <StopCircle size={20} className="mb-1" /> : (btn.type === 'VIDEO' ? <Film size={20} className="mb-1 text-cyan-400" /> : <Image size={20} className="mb-1 text-purple-400" />)}
                                        <span className="text-[9px] font-black uppercase leading-tight truncate w-full text-center">{btn.label}</span>
                                    </>
                                )}
                            </button>

                            {/* Edit Button for Existing Content */}
                            {hasContent && (
                                <button
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => { e.stopPropagation(); startEditing(index); }}
                                    className="absolute top-0 right-0 p-1 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition z-10"
                                    title="Innstillinger"
                                >
                                    <Settings2 size={12} />
                                </button>
                            )}

                            {/* Audio Indicator */}
                            {btn.hasAudio && btn.url && <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-green-500 shadow-sm pointer-events-none" />}
                        </div>
                    );
                })}
            </div>

            {/* EDIT OVERLAY */}
            {editingIndex !== null && (
                <div className="absolute inset-0 bg-slate-900/95 z-50 rounded-xl p-3 flex flex-col gap-3 border border-indigo-500/50 animate-in fade-in zoom-in-95 duration-200" onMouseDown={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                        <span className="text-xs font-black uppercase text-indigo-400">Konfigurer Knapp</span>
                        <button onClick={() => setEditingIndex(null)} className="text-slate-500 hover:text-white"><X size={16} /></button>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Navn</label>
                        <input
                            type="text"
                            value={tempLabel}
                            onChange={(e) => setTempLabel(e.target.value)}
                            className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:border-indigo-500 outline-none"
                            placeholder="Navn på knapp..."
                        />
                    </div>

                    <div className="flex items-center justify-between bg-slate-800 p-2 rounded border border-slate-700">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Spill med lyd?</span>
                        <input
                            type="checkbox"
                            checked={tempHasAudio}
                            onChange={(e) => setTempHasAudio(e.target.checked)}
                            className="w-4 h-4 rounded bg-slate-700 border-slate-500"
                        />
                    </div>

                    <div className="flex gap-2">
                        <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold py-2 rounded border border-slate-600 flex items-center justify-center gap-2">
                            {activeButtons[editingIndex].url ? 'Bytt Fil' : 'Velg Fil'}
                        </button>
                        {activeButtons[editingIndex].url && (
                            <button onClick={handleDelete} className="w-10 bg-red-900/40 hover:bg-red-900/60 text-red-500 border border-red-900/50 rounded flex items-center justify-center">
                                <ListX size={16} />
                            </button>
                        )}
                    </div>

                    <button onClick={saveConfig} className="mt-auto w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2 rounded text-xs uppercase shadow-lg transition">
                        Lagre
                    </button>
                </div>
            )}
        </div>
    );
};

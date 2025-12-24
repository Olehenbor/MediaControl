import React, { useState, useEffect } from 'react';
import { Calendar, Play, CheckCircle2, Plus, X, Trash2, Pen } from 'lucide-react';
import { useMatch } from '../context/MatchContext';
import { Scene, ScheduledMatch, TeamProfile } from '../types';
import { storageService } from '../services/storageService';

const MatchesView: React.FC = () => {
  const { dispatch, state } = useMatch();
  const [matches, setMatches] = useState<ScheduledMatch[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SCHEDULED' | 'COMPLETED'>('ALL');

  // Modal State
  const [showNewMatchModal, setShowNewMatchModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [newMatch, setNewMatch] = useState<{
    date: string;
    time: string;
    homeTeamId: string;
    awayTeamId: string;
    category: string;
    comment: string;
  }>({ date: '', time: '', homeTeamId: '', awayTeamId: '', category: 'A-lag', comment: '' });

  const loadData = async () => {
    const data = await storageService.getMatches();
    // Sort by date (newest first)
    data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setMatches(data);
  };

  useEffect(() => {
    loadData();
    storageService.onDataChange((type) => {
      if (type === 'MATCHES') loadData();
    });
  }, []);

  const handleCreateMatch = async () => {
    if (!newMatch.date || !newMatch.time || !newMatch.homeTeamId || !newMatch.awayTeamId) {
      alert("Vennligst fyll ut alle felter.");
      return;
    }

    const homeTeam = state.teamLibrary.find(t => t.id === newMatch.homeTeamId);
    const awayTeam = state.teamLibrary.find(t => t.id === newMatch.awayTeamId);

    if (!homeTeam || !awayTeam) {
      console.error("Teams not found", { homeTeamId: newMatch.homeTeamId, awayTeamId: newMatch.awayTeamId, library: state.teamLibrary });
      alert("Kunne ikke finne valgte lag. Prøv igjen.");
      return;
    }

    const matchDate = new Date(`${newMatch.date}T${newMatch.time}`);

    const match: ScheduledMatch = {
      id: crypto.randomUUID(),
      date: matchDate.toISOString(),
      homeTeam: homeTeam,
      awayTeam: awayTeam,
      category: newMatch.category,
      comment: newMatch.comment,
      status: 'SCHEDULED'
    };

    try {
      await storageService.saveMatch(match);
      setShowNewMatchModal(false);
      // Reset form
      setNewMatch({ ...newMatch, homeTeamId: '', awayTeamId: '', comment: '' });
    } catch (err) {
      console.error("Failed to save match", err);
      alert("Feil ved lagring av kamp.");
    }
  };

  const handleDeleteMatch = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Er du sikker på at du vil slette denne kampen?")) {
      await storageService.deleteMatch(id);
    }
  };

  const handleStartMatch = (match: ScheduledMatch) => {
    if (confirm(`Er du sikker på at du vil starte kampen: ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}?`)) {
      // 1. Set Teams
      dispatch({ type: 'APPLY_TEAM_FROM_LIBRARY', payload: { side: 'HOME', teamId: match.homeTeam.id } });
      dispatch({ type: 'APPLY_TEAM_FROM_LIBRARY', payload: { side: 'AWAY', teamId: match.awayTeam.id } });

      // 2. Start Match (Resets clock etc)
      dispatch({ type: 'START_MATCH' });

      // 3. (Optional) Could mark match as COMPLETED or IN_PROGRESS here if desired
      // For now, we just load it into the board.
    }
  };

  const filteredMatches = matches.filter(m => {
    if (filter === 'ALL') return true;
    return m.status === filter;
  });

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return {
      day: date.toLocaleDateString('no-NO', { weekday: 'short' }),
      date: date.toLocaleDateString('no-NO', { day: 'numeric', month: 'short' }),
      time: date.toLocaleTimeString('no-NO', { hour: '2-digit', minute: '2-digit' })
    };
  };

  // Generate Category Options
  const categoryOptions = [
    "Elite",
    "Bredde",
    ...Array.from({ length: 13 }, (_, i) => `JU${i + 8}`), // JU8 - JU20
    ...Array.from({ length: 13 }, (_, i) => `U${i + 8}`),   // U8 - U20
    "A-lag"
  ];

  return (
    <div className="p-8 h-full overflow-y-auto relative">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Calendar className="text-cyan-500" /> Kamper
        </h2>
        <button onClick={() => setShowNewMatchModal(true)} className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition shadow-lg shadow-cyan-900/20">
          <Plus size={20} /> Ny kamp
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setFilter('ALL')} className={`px-4 py-2 rounded-md text-sm font-bold transition ${filter === 'ALL' ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>Alle</button>
        <button onClick={() => setFilter('SCHEDULED')} className={`px-4 py-2 rounded-md text-sm font-bold transition ${filter === 'SCHEDULED' ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>Planlagt</button>
        <button onClick={() => setFilter('COMPLETED')} className={`px-4 py-2 rounded-md text-sm font-bold transition ${filter === 'COMPLETED' ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>Fullført</button>
      </div>

      <div className="space-y-4 pb-20">
        {matches.length === 0 && (
          <div className="text-center py-20 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-bold">Ingen kamper funnet</h3>
            <p className="text-sm">Trykk "Ny kamp" for å planlegge en.</p>
          </div>
        )}

        {filteredMatches.map(match => {
          const { day, date, time } = formatDate(match.date);
          return (
            <div key={match.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between group hover:border-cyan-500/50 transition-all gap-4">
              <div className="flex items-center gap-6 w-full md:w-auto">
                <div className="text-center w-16 shrink-0 border-r border-slate-700 pr-4">
                  <div className="text-xs text-slate-400 uppercase font-bold">{day}</div>
                  <div className="text-xl font-bold text-white">{date}</div>
                  <div className="text-xs text-slate-500">{time}</div>
                </div>
                <div className="flex items-center gap-4 flex-1 justify-center md:justify-start">
                  <div className="flex items-center gap-3 text-right">
                    <span className="font-bold text-white text-lg">{match.homeTeam.name}</span>
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-600 flex items-center justify-center p-1">
                      {match.homeTeam.logoUrl ? <img src={match.homeTeam.logoUrl} className="w-full h-full object-contain" /> : <span className="text-[10px] font-bold text-slate-500">{match.homeTeam.shortName}</span>}
                    </div>
                  </div>
                  <span className="text-slate-500 text-xs font-bold uppercase px-2">VS</span>
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-600 flex items-center justify-center p-1">
                      {match.awayTeam.logoUrl ? <img src={match.awayTeam.logoUrl} className="w-full h-full object-contain" /> : <span className="text-[10px] font-bold text-slate-500">{match.awayTeam.shortName}</span>}
                    </div>
                    <span className="font-bold text-white text-lg">{match.awayTeam.name}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 w-full md:w-auto border-t md:border-t-0 border-slate-700 pt-4 md:pt-0">
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-slate-900 rounded-full text-xs text-slate-400 border border-slate-800">{match.category}</span>
                  <div className="flex gap-2">
                    <button onClick={(e) => handleDeleteMatch(match.id, e)} className="p-2 text-slate-500 hover:text-red-500 hover:bg-slate-900 rounded-lg transition"><Trash2 size={18} /></button>
                    <button onClick={() => handleStartMatch(match)} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-green-900/20 active:scale-95 transition-all">
                      <Play size={18} fill="currentColor" /> Start
                    </button>
                  </div>
                </div>
                {match.comment && <div className="text-xs text-slate-500 italic max-w-xs text-right mt-1">{match.comment}</div>}
              </div>
            </div>
          );
        })}
      </div>

      {/* NEW MATCH MODAL */}
      {showNewMatchModal && (
        <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">Ny Kamp</h3>
              <button onClick={() => setShowNewMatchModal(false)}><X className="text-slate-500 hover:text-white" /></button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Dato</label>
                  <input type="date" className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                    value={newMatch.date} onChange={e => setNewMatch({ ...newMatch, date: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Tidspunkt</label>
                  <input type="time" className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                    value={newMatch.time} onChange={e => setNewMatch({ ...newMatch, time: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Kategori</label>
                <select className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                  value={newMatch.category} onChange={e => setNewMatch({ ...newMatch, category: e.target.value })}>
                  {categoryOptions.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Kommentar (Valgfritt)</label>
                <textarea
                  className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none resize-none h-20"
                  placeholder="Eks. Treningskamp, Seriekamp..."
                  value={newMatch.comment}
                  onChange={e => setNewMatch({ ...newMatch, comment: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Hjemmelag</label>
                  <select className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                    value={newMatch.homeTeamId} onChange={e => setNewMatch({ ...newMatch, homeTeamId: e.target.value })}>
                    <option value="">Velg lag...</option>
                    {state.teamLibrary.filter(t => t.type === 'HOME_CLUB').map(t => (
                      <option key={t.id} value={t.id}>{t.name} {t.internalName ? `(${t.internalName})` : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Bortelag</label>
                  <select className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                    value={newMatch.awayTeamId} onChange={e => setNewMatch({ ...newMatch, awayTeamId: e.target.value })}>
                    <option value="">Velg lag...</option>
                    {state.teamLibrary.filter(t => t.type === 'OPPONENT').map(t => (
                      <option key={t.id} value={t.id}>{t.name} {t.internalName ? `(${t.internalName})` : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-900 rounded-b-2xl flex gap-3">
              <button onClick={() => setShowNewMatchModal(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition">Avbryt</button>
              <button onClick={handleCreateMatch} className="flex-1 py-3 rounded-xl font-bold bg-cyan-600 text-white hover:bg-cyan-500 transition shadow-lg shadow-cyan-900/20">Opprett Kamp</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchesView;
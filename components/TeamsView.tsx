
import React, { useState, useRef, useEffect } from 'react';
import { Users, Search, Plus, Trash2, Edit2, Save, X, Image as ImageIcon, Loader, Bell, Timer, Clock, Upload, Camera, AlertTriangle } from 'lucide-react';
import { useMatch } from '../context/MatchContext';
import { TeamProfile, Player, MatchConfig } from '../types';
import { storageService } from '../services/storageService';

const TeamsView: React.FC = () => {
    const { state } = useMatch();
    const [activeTab, setActiveTab] = useState<'HOME_CLUB' | 'OPPONENT'>('HOME_CLUB');
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState<Partial<TeamProfile>>({});
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const [newPlayerName, setNewPlayerName] = useState('');
    const [newPlayerNum, setNewPlayerNum] = useState('');
    const [newPlayerImageUrl, setNewPlayerImageUrl] = useState('');
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const [isUploadingPlayer, setIsUploadingPlayer] = useState(false);

    const logoInputRef = useRef<HTMLInputElement>(null);
    const playerImgInputRef = useRef<HTMLInputElement>(null);

    const selectedTeam = state.teamLibrary.find(t => t.id === selectedTeamId);

    // Sync formData when selectedTeam changes (if not creating)
    useEffect(() => {
        if (selectedTeam && !isCreating) {
            setFormData({ ...selectedTeam });
        }
    }, [selectedTeam, isCreating]);

    const filteredTeams = state.teamLibrary
        .filter(t => t.type === activeTab)
        .filter(t => (t.internalName || t.name || '').toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => (a.internalName || a.name || '').localeCompare(b.internalName || b.name || ''));

    const handleCreateNew = () => {
        setFormData({
            type: activeTab,
            name: '',
            shortName: '',
            internalName: '',
            color: activeTab === 'HOME_CLUB' ? '#ef4444' : '#3b82f6',
            logoUrl: '',
            players: [],
            matchConfig: {
                periodLength: 20 * 60,
                totalPeriods: 3,
                hasOvertime: true,
                overtimeLength: 5 * 60,
                isSuddenDeath: true,
                hasBuzzerInterval: false,
                buzzerIntervalSeconds: 60,
                penaltyOptions: [120, 300],
                hasTimeout: true,
                intermissionLength: 15 * 60,
                autoGoalDuration: 15,
                autoPlayerOverlayDuration: 5
            }
        });
        setIsCreating(true);
        setIsEditing(true);
        setSelectedTeamId(null);
    };

    const handleEdit = () => {
        if (selectedTeam) {
            setFormData({ ...selectedTeam });
            setIsEditing(true);
            setIsCreating(false);
        }
    };

    const readFileAsDataURL = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploadingLogo(true);
        try {
            const url = await readFileAsDataURL(file);
            setFormData({ ...formData, logoUrl: url });
        } catch (err) { alert("Logo-opplasting feilet."); }
        finally { setIsUploadingLogo(false); }
    };

    const handlePlayerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploadingPlayer(true);
        try {
            const url = await readFileAsDataURL(file);
            setNewPlayerImageUrl(url);
        } catch (err) { alert("Spillerbilde-opplasting feilet."); }
        finally { setIsUploadingPlayer(false); }
    };

    const handleSave = async () => {
        if (isSaving || !formData.name || !formData.shortName) return;
        setIsSaving(true);
        try {
            const teamToSave: TeamProfile = {
                ...(formData as TeamProfile),
                id: selectedTeamId || crypto.randomUUID(), // Local ID generation
            };

            await storageService.saveTeam(teamToSave);

            if (isCreating) {
                setSelectedTeamId(teamToSave.id);
            }
            setIsEditing(false);
            setIsCreating(false);
        } catch (e) { alert("Feil under lagring."); console.error(e); }
        finally { setIsSaving(false); }
    };

    const handleDeleteTeam = async () => {
        if (!selectedTeamId) return;
        setIsSaving(true);
        try {
            await storageService.deleteTeam(selectedTeamId);
            setSelectedTeamId(null);
            setShowDeleteConfirm(false);
        } catch (e) { alert("Kunne ikke slette laget."); }
        finally { setIsSaving(false); }
    };

    const togglePenaltyOption = (seconds: number) => {
        if (!isEditing) return;
        const current = formData.matchConfig?.penaltyOptions || [];
        const updated = current.includes(seconds) ? current.filter(s => s !== seconds) : [...current, seconds].sort((a, b) => a - b);
        setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, penaltyOptions: updated } });
    };

    return (
        <div className="flex h-full relative">
            <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-900/50 shrink-0">
                <div className="p-4 border-b border-slate-800">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Users size={20} className="text-cyan-500" /> Lagbibliotek</h2>

                    <div className="flex bg-slate-900 rounded p-1 border border-slate-800 mb-4">
                        <button onClick={() => { setActiveTab('HOME_CLUB'); setSelectedTeamId(null); setIsEditing(false); setIsCreating(false); }} className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded transition ${activeTab === 'HOME_CLUB' ? 'bg-cyan-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>Mine Lag</button>
                        <button onClick={() => { setActiveTab('OPPONENT'); setSelectedTeamId(null); setIsEditing(false); setIsCreating(false); }} className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded transition ${activeTab === 'OPPONENT' ? 'bg-orange-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>Motstandere</button>
                    </div>

                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input type="text" placeholder="Søk i lag..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50" />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {filteredTeams.map(team => (
                        <button key={team.id} onClick={() => { setSelectedTeamId(team.id); setIsEditing(false); setIsCreating(false); }} className={`w-full text-left p-3 rounded-lg transition flex items-center gap-3 border ${selectedTeamId === team.id ? 'bg-slate-800 border-slate-600 shadow-lg shadow-black/40' : 'bg-transparent border-transparent hover:bg-slate-800/50'}`}>
                            <div className="w-10 h-10 rounded bg-slate-950 flex items-center justify-center overflow-hidden border border-slate-800 shrink-0">{team.logoUrl ? <img src={team.logoUrl} className="w-full h-full object-contain p-1" /> : <span className="text-xs font-bold text-slate-700">{team.shortName}</span>}</div>
                            <div className="flex-1 overflow-hidden">
                                <div className="font-bold text-slate-200 text-sm truncate">{team.internalName || team.name}</div>
                                <div className="text-[9px] text-slate-500 uppercase font-black">{team.shortName} {team.internalName ? `• ${team.name}` : ''}</div>
                            </div>
                        </button>
                    ))}
                    {filteredTeams.length === 0 && searchQuery && (
                        <div className="text-center py-8 text-slate-600 text-xs font-bold uppercase italic">Ingen treff</div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-800 bg-slate-900"><button onClick={handleCreateNew} className="w-full bg-cyan-600 hover:bg-cyan-50 text-white py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all"><Plus size={16} /> Nytt Lag</button></div>
            </div>

            <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden relative">
                {(selectedTeamId || isCreating) ? (
                    <div className="flex-1 overflow-y-auto p-8">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{isEditing ? (isCreating ? 'Opprett Lag' : 'Rediger Lag') : 'Lagprofil'}</h2>
                                <div className="flex gap-2">
                                    {isEditing ? (
                                        <>
                                            <button onClick={() => { setIsEditing(false); if (isCreating) { setIsCreating(false); setSelectedTeamId(null); } }} className="px-4 py-2 text-slate-400 font-bold hover:text-white transition">Avbryt</button>
                                            <button onClick={handleSave} disabled={isSaving} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-green-900/20 transition-all">
                                                {isSaving ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
                                                Lagre
                                            </button>
                                        </>
                                    ) : (
                                        <button onClick={handleEdit} className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg border border-slate-700 font-bold flex items-center gap-2 transition-all shadow-lg"><Edit2 size={18} /> Rediger</button>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl">
                                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Lagdetaljer</h3>
                                        <div className="space-y-4">
                                            <div className="flex gap-4">
                                                <div className="relative group w-24 h-24 bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                                                    {isUploadingLogo ? <Loader className="animate-spin text-cyan-500" /> : formData.logoUrl ? <img src={formData.logoUrl} className="w-full h-full object-contain p-2" /> : <ImageIcon className="text-slate-800" />}
                                                    {isEditing && (
                                                        <button onClick={() => logoInputRef.current?.click()} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <Upload size={20} className="text-white" />
                                                        </button>
                                                    )}
                                                    <input type="file" ref={logoInputRef} className="hidden" onChange={handleLogoUpload} accept="image/*" />
                                                </div>
                                                <div className="flex-1 space-y-3">
                                                    <div>
                                                        <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Internt Navn (Kun for deg)</label>
                                                        <input disabled={!isEditing} placeholder="f.eks G14 Elite" type="text" value={formData.internalName || ''} onChange={e => setFormData({ ...formData, internalName: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm focus:border-cyan-500/50 outline-none" />
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Offisielt Navn (Vises på skjerm)</label>
                                                        <input disabled={!isEditing} placeholder="Klubbnavn" type="text" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm font-bold focus:border-cyan-500/50 outline-none" />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <div className="w-20">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Kort</label>
                                                            <input disabled={!isEditing} placeholder="Kort" maxLength={3} type="text" value={formData.shortName || ''} onChange={e => setFormData({ ...formData, shortName: e.target.value.toUpperCase() })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-center font-bold outline-none" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Lagfarge</label>
                                                            <input disabled={!isEditing} type="color" value={formData.color || '#3b82f6'} onChange={e => setFormData({ ...formData, color: e.target.value })} className="h-10 w-full bg-transparent cursor-pointer" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {formData.type === 'HOME_CLUB' && (
                                        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 space-y-6 shadow-xl">
                                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Timer size={14} /> Kampinnstillinger</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Perioder</label>
                                                    <input disabled={!isEditing} type="number" value={formData.matchConfig?.totalPeriods || 3} onChange={e => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, totalPeriods: parseInt(e.target.value) || 1 } })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm outline-none" />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Spilletid (min)</label>
                                                    <input disabled={!isEditing} type="number" value={Math.floor((formData.matchConfig?.periodLength || 0) / 60)} onChange={e => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, periodLength: (parseInt(e.target.value) || 1) * 60 } })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm outline-none" />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Pause (min)</label>
                                                    <input disabled={!isEditing} type="number" value={Math.floor((formData.matchConfig?.intermissionLength || 0) / 60)} onChange={e => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, intermissionLength: (parseInt(e.target.value) || 0) * 60 } })} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white text-sm outline-none" />
                                                </div>
                                                <div className="flex flex-col justify-end">
                                                    <button disabled={!isEditing} onClick={() => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, hasTimeout: !formData.matchConfig?.hasTimeout } })} className={`flex items-center gap-2 p-2 rounded border text-[10px] font-black uppercase transition-all ${formData.matchConfig?.hasTimeout ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                                                        <Clock size={12} /> {formData.matchConfig?.hasTimeout ? 'Timeout Aktiv' : 'Ingen Timeout'}
                                                    </button>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-slate-400 block mb-2 uppercase tracking-widest">Tute-bytt (Buzzer)</label>
                                                <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-lg border border-slate-800">
                                                    <button disabled={!isEditing} onClick={() => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, hasBuzzerInterval: !formData.matchConfig?.hasBuzzerInterval } })} className={`p-2 rounded transition-all ${formData.matchConfig?.hasBuzzerInterval ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-800 text-slate-500'}`}><Bell size={18} /></button>
                                                    {formData.matchConfig?.hasBuzzerInterval && (
                                                        <div className="flex-1 flex items-center gap-2">
                                                            <input disabled={!isEditing} type="number" value={formData.matchConfig?.buzzerIntervalSeconds || 60} onChange={e => setFormData({ ...formData, matchConfig: { ...formData.matchConfig!, buzzerIntervalSeconds: parseInt(e.target.value) || 60 } })} className="w-16 bg-slate-800 border border-slate-700 rounded p-1.5 text-white text-xs text-center font-bold" />
                                                            <span className="text-[10px] text-slate-500 font-bold uppercase">sekunder</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-slate-400 block mb-2 uppercase tracking-widest">Utvisningsvalg</label>
                                                <div className="flex gap-2">
                                                    {[60, 120, 300].map(s => (
                                                        <button key={s} disabled={!isEditing} onClick={() => togglePenaltyOption(s)} className={`flex-1 py-2 rounded font-black text-[10px] border transition-all ${formData.matchConfig?.penaltyOptions?.includes(s) ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/40' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                                                            {s / 60} MIN
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {!isCreating && (
                                        <button onClick={() => setShowDeleteConfirm(true)} className="w-full flex items-center justify-center gap-2 py-4 text-red-500/50 hover:text-red-500 text-xs font-black uppercase transition-all">
                                            <Trash2 size={14} /> Slett Lagprofil
                                        </button>
                                    )}
                                </div>

                                <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 flex flex-col shadow-xl">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Spillerstall</h3>
                                    <div className="flex-1 overflow-y-auto pr-2 space-y-2 max-h-[650px] mb-4 min-h-[300px]">
                                        {formData.players?.length === 0 && (
                                            <div className="h-full flex flex-col items-center justify-center text-slate-700 italic text-xs py-20 uppercase font-black tracking-widest">Ingen spillere lagt til</div>
                                        )}
                                        {formData.players?.map(p => (
                                            <div key={p.id} className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800 group">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                                                        {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon size={14} className="text-slate-800" />}
                                                    </div>
                                                    <span className="font-mono font-black text-cyan-400 w-6">#{p.number}</span>
                                                    <span className="text-white text-sm font-bold">{p.name}</span>
                                                </div>
                                                {isEditing && <button onClick={() => setFormData({ ...formData, players: formData.players?.filter(p2 => p2.id !== p.id) })} className="text-slate-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>}
                                            </div>
                                        ))}
                                    </div>
                                    {isEditing && (
                                        <div className="mt-auto p-4 bg-slate-950 rounded-lg border border-slate-800 space-y-3 shadow-inner shadow-black">
                                            <div className="flex gap-2">
                                                <div className="relative group w-12 h-12 bg-slate-900 rounded border border-slate-800 shrink-0 flex items-center justify-center overflow-hidden">
                                                    {isUploadingPlayer ? <Loader className="animate-spin text-cyan-500" size={14} /> : newPlayerImageUrl ? <img src={newPlayerImageUrl} className="w-full h-full object-cover" /> : <Camera size={18} className="text-slate-700" />}
                                                    <button onClick={() => playerImgInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Upload size={14} className="text-white" /></button>
                                                    <input type="file" ref={playerImgInputRef} className="hidden" onChange={handlePlayerImageUpload} accept="image/*" />
                                                </div>
                                                <input placeholder="#" value={newPlayerNum} onChange={e => setNewPlayerNum(e.target.value)} className="w-12 bg-slate-900 border border-slate-800 rounded p-2 text-white text-center font-bold outline-none" />
                                                <input placeholder="Spillerens Navn" value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)} className="flex-1 bg-slate-900 border border-slate-800 rounded p-2 text-white text-sm outline-none" />
                                            </div>
                                            <button onClick={() => { if (newPlayerName && newPlayerNum) { setFormData({ ...formData, players: [...(formData.players || []), { id: Math.random().toString(), name: newPlayerName, number: newPlayerNum, imageUrl: newPlayerImageUrl }] }); setNewPlayerName(''); setNewPlayerNum(''); setNewPlayerImageUrl(''); } }} className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded font-black text-[10px] uppercase tracking-widest border border-slate-700 shadow-lg">+ Legg til i stallen</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-800 bg-slate-950">
                        <Users size={120} className="opacity-5 mb-6" />
                        <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-700">Velkommen til Lagbiblioteket</h3>
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-widest mt-2">Velg et lag i listen til venstre for å se eller redigere</p>
                    </div>
                )}
            </div>

            {/* DELETE CONFIRMATION MODAL */}
            {showDeleteConfirm && (
                <div className="absolute inset-0 z-[200] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border-2 border-red-900/30 rounded-2xl p-8 max-w-sm w-full text-center shadow-[0_0_50px_rgba(220,38,38,0.15)]">
                        <div className="w-16 h-16 bg-red-600/10 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="text-2xl font-black text-white uppercase italic mb-2">Slett Lagprofil?</h3>
                        <p className="text-slate-400 text-sm mb-8">Er du sikker på at du vil slette <strong>{selectedTeam?.internalName || selectedTeam?.name}</strong>? Denne handlingen kan ikke angres.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-bold transition-all">Avbryt</button>
                            <button onClick={handleDeleteTeam} disabled={isSaving} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-red-900/20">
                                {isSaving ? <Loader size={18} className="animate-spin mx-auto" /> : 'Slett lag'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeamsView;

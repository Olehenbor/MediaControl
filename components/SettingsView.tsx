// ... imports
import React, { useState, useRef } from 'react';
import { Settings, Monitor, Volume2, Wifi, Tv, ExternalLink, Cast, Video, Radio, Mic, PlayCircle, StopCircle, Maximize2, X, Clock, Timer, Check, Image, Film, Upload, Trash2, Plus, Loader, AlertTriangle, Layers, ScreenShare } from 'lucide-react';
import { useMatch, BACKGROUNDS } from '../context/MatchContext';
import { storageService } from '../services/storageService';
import { SponsorSlide, ElectronDisplay } from '../types';

const SettingsView: React.FC = () => {
    const { state, dispatch } = useMatch();
    const [displayMethod, setDisplayMethod] = useState<'WINDOW' | 'HDMI' | 'CAST'>('WINDOW');
    const [isStreaming, setIsStreaming] = useState(false);
    const [displays, setDisplays] = useState<ElectronDisplay[]>([]);
    const [selectedDisplayId, setSelectedDisplayId] = useState<number | undefined>(undefined);
    const [selectedVideoInput, setSelectedVideoInput] = useState('cam2');

    // Media Management State
    const [mediaUrlInput, setMediaUrlInput] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [isClearingAll, setIsClearingAll] = useState(false);
    const [slideToDelete, setSlideToDelete] = useState<string | null>(null);
    const [previewSlide, setPreviewSlide] = useState<SponsorSlide | null>(null);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const mediaFileInputRef = useRef<HTMLInputElement>(null);

    // Local state for automation sliders
    const [goalDuration, setGoalDuration] = useState(state.matchConfig.autoGoalDuration);
    const [playerDuration, setPlayerDuration] = useState(state.matchConfig.autoPlayerOverlayDuration);

    // Update State
    const [updateStatus, setUpdateStatus] = useState<'IDLE' | 'CHECKING' | 'AVAILABLE' | 'NO_UPDATE' | 'DOWNLOADING' | 'DOWNLOADED' | 'ERROR'>('IDLE');
    const [updateInfo, setUpdateInfo] = useState<any>(null);
    const [downloadProgress, setDownloadProgress] = useState(0);

    // Update Logic
    React.useEffect(() => {
        if (window.electron && window.electron.onUpdateAvailable) {
            window.electron.onUpdateAvailable((info: any) => {
                setUpdateStatus('AVAILABLE');
                setUpdateInfo(info);
            });
            window.electron.onUpdateNotAvailable(() => {
                setUpdateStatus('NO_UPDATE');
            });
            window.electron.onUpdateDownloaded(() => {
                setUpdateStatus('DOWNLOADED');
            });
            window.electron.onUpdateError((err: string) => {
                setUpdateStatus('ERROR');
                console.error("Update Error:", err);
            });
        }
    }, []);

    const checkForUpdates = async () => {
        setUpdateStatus('CHECKING');
        try {
            await window.electron?.checkForUpdates();
        } catch (e) {
            setUpdateStatus('ERROR');
        }
    };

    const downloadUpdate = async () => {
        setUpdateStatus('DOWNLOADING');
        await window.electron?.downloadUpdate();
    };

    const quitAndInstall = async () => {
        await window.electron?.quitAndInstall();
    };


    // Fetch Displays on Mount
    React.useEffect(() => {
        if (window.electron && window.electron.getDisplays) {
            window.electron.getDisplays().then(d => {
                setDisplays(d);
                // Load saved preference
                const savedId = localStorage.getItem('arena_target_display');
                if (savedId) {
                    const id = parseInt(savedId);
                    if (d.find(x => x.id === id)) setSelectedDisplayId(id);
                }
            });
        }
    }, []);

    const handleSetDisplay = (id: number) => {
        setSelectedDisplayId(id);
        localStorage.setItem('arena_target_display', id.toString());
    };

    const toggleOutput = () => {
        if (state.isOutputOpen) {
            dispatch({ type: 'TOGGLE_OUTPUT_WINDOW', payload: false });
        } else {
            dispatch({ type: 'TOGGLE_OUTPUT_WINDOW', payload: true });
        }
    };

    const handleFullscreenHere = () => {
        const baseUrl = window.location.href.split('?')[0];
        window.location.href = `${baseUrl}?view=scoreboard`;
    };

    const handleToggleStream = async () => {
        if (!isStreaming) {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
                if (stream) {
                    setIsStreaming(true);
                    stream.getVideoTracks()[0].onended = () => setIsStreaming(false);
                }
            } catch (err) { alert("Kunne ikke starte skjermdeling."); }
        } else { setIsStreaming(false); }
    };

    const saveAutomationSettings = () => {
        dispatch({ type: 'UPDATE_CONFIG', payload: { ...state.matchConfig, autoGoalDuration: goalDuration, autoPlayerOverlayDuration: playerDuration } });
    };

    const readFileAsDataURL = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        try {
            const url = await readFileAsDataURL(file);
            const type = file.type.startsWith('video') ? 'VIDEO' : 'IMAGE';

            // Save to IndexedDB via storageService
            const newSlide: SponsorSlide = {
                id: crypto.randomUUID(),
                type,
                url,
                name: file.name,
                rollId: state.activeRollId
            };
            await storageService.saveSponsor(newSlide);
        } catch (error) { alert("Feil ved opplasting."); console.error(error); }
        finally { setIsUploading(false); if (mediaFileInputRef.current) mediaFileInputRef.current.value = ''; }
    };

    const handleAddMediaUrl = async () => {
        if (!mediaUrlInput) return;
        const isVideo = mediaUrlInput.match(/\.(mp4|webm|ogg)$/i);
        try {
            const newSlide: SponsorSlide = {
                id: crypto.randomUUID(),
                type: isVideo ? 'VIDEO' : 'IMAGE',
                url: mediaUrlInput,
                name: 'Ekstern Media',
                rollId: state.activeRollId
            };
            await storageService.saveSponsor(newSlide);
            setMediaUrlInput('');
        } catch (error) { console.error("Error adding media url", error); }
    };

    const confirmRemoveSlide = async () => {
        if (!slideToDelete) return;
        try { await storageService.deleteSponsor(slideToDelete); setSlideToDelete(null); }
        catch (error) { alert("Klarte ikke å slette sliden."); }
    };

    const handleClearAllSlides = async () => {
        setIsClearingAll(true);
        try {
            await storageService.deleteSponsorsByRollId(state.activeRollId);
            setShowClearConfirm(false);
        } catch (e) { alert("Klarte ikke å tømme rullen."); }
        finally { setIsClearingAll(false); }
    };

    const activeSlides = state.sponsorSlides.filter(s => s.rollId === state.activeRollId);

    return (
        <div className="p-8 h-full overflow-y-auto w-full relative">
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <Settings className="text-slate-400" /> Innstillinger
            </h2>

            <div className="space-y-6">
                {/* SPONSOR & MEDIA MANAGER */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Image size={20} className="text-pink-500" /> Sponsorer & Bakgrunnsloop
                        </h3>
                        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700 gap-1">
                            {[1, 2, 3].map(id => (
                                <button
                                    key={id}
                                    onClick={() => dispatch({ type: 'SET_ACTIVE_ROLL', payload: id })}
                                    className={`px-4 py-1.5 rounded-md text-[10px] font-black transition ${state.activeRollId === id ? 'bg-cyan-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    RULL {id}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="bg-slate-900 p-4 rounded border border-slate-700">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-bold text-white">Bildevisningstid</label>
                                    <span className="text-xs font-mono text-yellow-400 bg-slate-800 px-2 py-1 rounded">{state.slideDuration} sek</span>
                                </div>
                                <input type="range" min="5" max="60" step="1" value={state.slideDuration} onChange={(e) => dispatch({ type: 'SET_SLIDE_DURATION', payload: Number(e.target.value) })} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
                                <p className="text-xs text-slate-500 mt-2">Gjelder kun bilder. Videoer spilles alltid ferdig.</p>
                            </div>

                            <div className="space-y-3">
                                <label className="text-sm font-bold text-slate-300 uppercase block">Legg til Media i Rull {state.activeRollId}</label>
                                <div className="flex gap-2">
                                    <button onClick={() => mediaFileInputRef.current?.click()} disabled={isUploading} className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded font-bold flex items-center justify-center gap-2 transition">{isUploading ? <Loader size={18} className="animate-spin" /> : <Upload size={18} />} Last opp fil</button>
                                    <input type="file" ref={mediaFileInputRef} onChange={handleMediaUpload} accept="image/*,video/*" className="hidden" />
                                </div>
                                <div className="flex gap-2">
                                    <input type="text" placeholder="Eller lim inn URL..." className="flex-1 bg-slate-900 border border-slate-600 rounded px-3 text-sm text-white" value={mediaUrlInput} onChange={(e) => setMediaUrlInput(e.target.value)} />
                                    <button onClick={handleAddMediaUrl} className="bg-slate-700 hover:bg-slate-600 text-white px-4 rounded font-bold"><Plus size={18} /></button>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-bold text-slate-300 uppercase block mb-2">Statisk Bakgrunn (Fallback)</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {BACKGROUNDS.map(bg => (
                                        <button key={bg.id} onClick={() => dispatch({ type: 'SET_BACKGROUND', payload: bg.id })} className={`aspect-video rounded bg-slate-900 border overflow-hidden relative group transition-all ${state.activeBackgroundId === bg.id ? 'border-yellow-400 opacity-100 ring-2 ring-yellow-400/50' : 'border-slate-700 opacity-50 hover:opacity-100'}`}><img src={bg.thumbnail} alt={bg.name} className="w-full h-full object-cover" /></button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-xl p-4 border border-slate-700 h-96 flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-sm font-bold text-white">Aktive Slides i Rull {state.activeRollId} ({activeSlides.length})</h4>
                                {activeSlides.length > 0 && (
                                    <button onClick={() => setShowClearConfirm(true)} className="text-[10px] font-black uppercase text-red-500 hover:text-red-400 flex items-center gap-1"><Trash2 size={12} /> Tøm rull</button>
                                )}
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-2 md:grid-cols-3 gap-3 content-start">
                                {activeSlides.length === 0 && (
                                    <div className="col-span-full flex flex-col items-center justify-center h-40 text-slate-500 border-2 border-dashed border-slate-800 rounded">
                                        <Image size={32} className="mb-2 opacity-50" /><span className="text-xs">Rullen er tom.</span>
                                    </div>
                                )}

                                {activeSlides.map((slide, index) => (
                                    <div key={slide.id} onClick={() => setPreviewSlide(slide)} className="relative group aspect-video bg-black rounded border border-slate-700 overflow-hidden cursor-zoom-in">
                                        {slide.type === 'VIDEO' ? (
                                            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-500"><Film size={24} /><span className="absolute bottom-1 right-1 text-[8px] bg-black/80 px-1 rounded text-white">VIDEO</span></div>
                                        ) : (
                                            <img src={slide.url} className="w-full h-full object-cover" />
                                        )}
                                        <button onClick={(e) => { e.stopPropagation(); setSlideToDelete(slide.id); }} className="absolute top-1 right-1 bg-red-600 text-white p-2 rounded-full hover:scale-110 transition shadow-lg opacity-0 group-hover:opacity-100 z-10"><Trash2 size={16} /></button>
                                        <div className="absolute top-1 left-1 bg-black/50 px-1.5 rounded text-[10px] text-white font-mono">#{index + 1}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* STORSKJERM & OUTPUT */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Tv size={20} className="text-cyan-400" /> Storskjerm-tilkobling</h3>

                    {/* Display Selector (Only if Electron) */}
                    {displays.length > 0 && (
                        <div className="mb-6 bg-slate-900 p-4 rounded-lg border border-slate-700">
                            <label className="text-xs font-bold text-slate-400 uppercase block mb-2">Velg Skjerm for output-vindu</label>
                            <div className="flex gap-2 flex-wrap">
                                {displays.map(display => (
                                    <button
                                        key={display.id}
                                        onClick={() => handleSetDisplay(display.id)}
                                        className={`px-4 py-2 rounded-lg border-2 text-xs font-bold transition flex items-center gap-2 ${selectedDisplayId === display.id ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-white'}`}
                                    >
                                        <Monitor size={14} />
                                        <span>Skjerm {display.id} {display.isPrimary ? '(Primær)' : ''}</span>
                                        <span className="text-[10px] opacity-60 font-mono ml-1">{display.bounds.width}x{display.bounds.height}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <button onClick={() => setDisplayMethod('WINDOW')} className={`p-4 rounded-lg border-2 text-left transition-all ${displayMethod === 'WINDOW' ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}`}><ExternalLink size={24} className="mb-2 text-cyan-400" /><div className="font-bold text-white text-sm">Pop-out Vindu</div></button>
                        <button onClick={() => setDisplayMethod('HDMI')} className={`p-4 rounded-lg border-2 text-left transition-all ${displayMethod === 'HDMI' ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}`}><Monitor size={24} className="mb-2 text-purple-400" /><div className="font-bold text-white text-sm">HDMI / Kabel</div></button>
                        <button onClick={() => setDisplayMethod('CAST')} className={`p-4 rounded-lg border-2 text-left transition-all ${displayMethod === 'CAST' ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}`}><Cast size={24} className="mb-2 text-orange-400" /><div className="font-bold text-white text-sm">Trådløs Cast</div></button>
                    </div>
                    <div className="flex items-center gap-4 bg-slate-900 p-4 rounded-lg border border-slate-700">
                        <div className="flex-1"><label className="text-xs font-bold text-slate-400 uppercase">Oppløsning</label><select className="w-full bg-slate-800 border border-slate-600 rounded mt-1 p-2 text-white text-sm"><option>1920 x 1080 (1080p) - Anbefalt</option><option>1280 x 720 (720p)</option></select></div>
                        <div className="flex gap-2 mt-4"><button onClick={handleFullscreenHere} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-3 rounded-lg font-bold flex items-center gap-2 border border-slate-600"><Maximize2 size={18} /> Fullskjerm</button><button onClick={toggleOutput} className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 ${state.isOutputOpen ? 'bg-red-600' : 'bg-cyan-600'}`}>{state.isOutputOpen ? <X size={18} /> : <ExternalLink size={18} />} {state.isOutputOpen ? 'Lukk' : 'Åpne'}</button></div>
                    </div>
                </div>

                {/* AUTOMASJON */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold text-white flex items-center gap-2"><Timer size={20} className="text-yellow-400" /> Automasjon</h3><button onClick={saveAutomationSettings} className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1"><Check size={14} /> Lagre</button></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-900 p-4 rounded border border-slate-700">
                            <div className="flex justify-between items-center mb-2"><label className="text-sm font-bold text-white">Målvisning</label><span className="text-xs font-mono text-yellow-400 bg-slate-800 px-2 py-1 rounded">{goalDuration}s</span></div>
                            <input type="range" min="0" max="60" value={goalDuration} onChange={(e) => setGoalDuration(Number(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
                        </div>
                        <div className="bg-slate-900 p-4 rounded border border-slate-700">
                            <div className="flex justify-between items-center mb-2"><label className="text-sm font-bold text-white">Spillervisning</label><span className="text-xs font-mono text-yellow-400 bg-slate-800 px-2 py-1 rounded">{playerDuration}s</span></div>
                            <input type="range" min="0" max="30" value={playerDuration} onChange={(e) => setPlayerDuration(Number(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
                        </div>
                    </div>
                </div>

                {/* SYSTEM & UPDATES */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Settings size={20} className="text-slate-400" /> System & Oppdateringer</h3>
                    <div className="bg-slate-900 p-4 rounded border border-slate-700 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                            <div className="text-sm font-bold text-white">Programversjon</div>
                            <div className="text-xs text-slate-500 font-mono mt-1">v{window.electron ? 'Desktop' : 'Web'} (Development)</div>
                        </div>

                        <div className="flex items-center gap-3">
                            {updateStatus === 'CHECKING' && <span className="text-yellow-500 text-xs font-bold animate-pulse">Søker etter oppdateringer...</span>}
                            {updateStatus === 'NO_UPDATE' && <span className="text-green-500 text-xs font-bold">Du har siste versjon!</span>}
                            {updateStatus === 'AVAILABLE' && <span className="text-cyan-400 text-xs font-bold">Ny versjon tilgjengelig: {updateInfo?.version}</span>}
                            {updateStatus === 'DOWNLOADING' && <span className="text-cyan-400 text-xs font-bold">Laster ned...</span>}
                            {updateStatus === 'DOWNLOADED' && <span className="text-green-400 text-xs font-bold">Klar til installasjon!</span>}
                            {updateStatus === 'ERROR' && <span className="text-red-500 text-xs font-bold">Feil ved søk.</span>}

                            {updateStatus === 'IDLE' || updateStatus === 'NO_UPDATE' || updateStatus === 'ERROR' ? (
                                <button onClick={checkForUpdates} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm font-bold text-white transition">Søk etter oppdatering</button>
                            ) : null}

                            {updateStatus === 'AVAILABLE' && (
                                <button onClick={downloadUpdate} className="bg-cyan-600 hover:bg-cyan-500 px-4 py-2 rounded text-sm font-bold text-white animate-pulse">Last ned oppdatering</button>
                            )}

                            {updateStatus === 'DOWNLOADING' && (
                                <button disabled className="bg-slate-700 px-4 py-2 rounded text-sm font-bold text-slate-400 cursor-not-allowed">Laster ned...</button>
                            )}

                            {updateStatus === 'DOWNLOADED' && (
                                <button onClick={quitAndInstall} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded text-sm font-bold text-white animate-bounce">Restart & Installer</button>
                            )}
                        </div>
                    </div>
                </div>

            </div>

            {/* MODALS */}
            {slideToDelete && (
                <div className="absolute inset-0 z-[100] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"><div className="bg-slate-800 border-2 border-red-900/50 rounded-xl p-6 max-w-md w-full shadow-2xl"><div className="flex flex-col items-center text-center gap-4"><div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center text-red-500"><AlertTriangle size={32} /></div><div><h3 className="text-xl font-bold text-white mb-2">Slett media?</h3><p className="text-slate-400 text-sm">Er du sikker på at du vil fjerne denne filen?</p></div><div className="flex gap-3 w-full mt-2"><button onClick={() => setSlideToDelete(null)} className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold">Avbryt</button><button onClick={confirmRemoveSlide} className="flex-1 bg-red-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2"><Trash2 size={18} /> Slett</button></div></div></div></div>
            )}

            {showClearConfirm && (
                <div className="absolute inset-0 z-[100] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"><div className="bg-slate-800 border-2 border-red-900/50 rounded-xl p-6 max-w-md w-full shadow-2xl"><div className="flex flex-col items-center text-center gap-4"><div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center text-red-500"><Trash2 size={32} /></div><div><h3 className="text-xl font-bold text-white mb-2">Tøm Rull {state.activeRollId}?</h3><p className="text-slate-400 text-sm">Dette vil slette ALLE {activeSlides.length} slides i denne rullen. Handlingen kan ikke angres.</p></div><div className="flex gap-3 w-full mt-2"><button onClick={() => setShowClearConfirm(false)} className="flex-1 bg-slate-700 text-white py-3 rounded-lg font-bold">Avbryt</button><button onClick={handleClearAllSlides} disabled={isClearingAll} className="flex-1 bg-red-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2">{isClearingAll ? <Loader size={18} className="animate-spin" /> : <Trash2 size={18} />} Tøm alt</button></div></div></div></div>
            )}

            {/* PREVIEW MODAL */}
            {previewSlide && (
                <div className="absolute inset-0 z-[200] bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-8 cursor-zoom-out" onClick={() => setPreviewSlide(null)}>
                    {previewSlide.type === 'VIDEO' ? (
                        <video src={previewSlide.url} controls autoPlay className="max-w-full max-h-full rounded-lg shadow-2xl" />
                    ) : (
                        <img src={previewSlide.url} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
                    )}
                </div>
            )}
        </div>
    );
};

export default SettingsView;

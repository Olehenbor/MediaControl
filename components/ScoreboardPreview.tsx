import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useMatch, BACKGROUNDS } from '../context/MatchContext';
import { Scene, Penalty, SponsorSlide, PenaltyShotResult } from '../types';
import { User, Clock, Target, Bell, Check, X } from 'lucide-react';

const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const PRE_MATCH_CUBE_BG = "https://firebasestorage.googleapis.com/v0/b/penaltyboard.firebasestorage.app/o/Bilder%2FGemini_Generated_Image_mohiwzmohiwzmohi%20%282%29.png?alt=media&token=f1780180-3187-4809-87af-f7b037ae51d0";

const PenaltyBadge: React.FC<{ penalty: Penalty; color: string; align: 'left' | 'right' }> = ({ penalty, color, align }) => (
    <div className={`flex items-center gap-2 bg-slate-900/90 border-2 text-white px-3 py-1 rounded-lg mb-2 shadow-lg animate-in slide-in-from-top-2`} style={{ borderColor: color }}>
        {align === 'left' && <span className="font-bold text-lg">#{penalty.playerNumber}</span>}
        <div className="flex flex-col items-center leading-none">
            <span className="text-[10px] uppercase font-bold text-slate-400">Str.</span>
            <span className="font-mono text-yellow-400 font-bold text-xl">{formatTime(penalty.duration)}</span>
        </div>
        {align === 'right' && <span className="font-bold text-lg">#{penalty.playerNumber}</span>}
    </div>
);

const SlideItem: React.FC<{
    slide: SponsorSlide;
    isActive: boolean;
    isPaused: boolean;
    duration: number;
    onComplete: () => void;
}> = ({ slide, isActive, isPaused, duration, onComplete }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (timeoutRef.current) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        if (!isActive) {
            if (slide.type === 'VIDEO' && videoRef.current) {
                videoRef.current.pause();
            }
            return;
        }

        if (isPaused) {
            if (slide.type === 'VIDEO' && videoRef.current) videoRef.current.pause();
            return;
        }

        if (slide.type === 'IMAGE') {
            timeoutRef.current = window.setTimeout(() => {
                onComplete();
            }, duration * 1000);
        } else if (slide.type === 'VIDEO' && videoRef.current) {
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(e => console.warn("Video autoplay failed:", e));
        }

        return () => {
            if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        };
    }, [isActive, isPaused, slide.url, duration, onComplete]);

    return (
        <div
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out bg-black ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
            {slide.type === 'VIDEO' ? (
                <video
                    ref={videoRef}
                    src={slide.url}
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                    onEnded={onComplete}
                />
            ) : (
                <div className="w-full h-full relative overflow-hidden">
                    <div
                        className="absolute inset-0 bg-cover bg-center blur-[60px] scale-125 opacity-60"
                        style={{ backgroundImage: `url("${slide.url}")` }}
                    />
                    <div className="absolute inset-0 bg-black/30" />
                    <div className="absolute inset-0 flex items-center justify-center p-8 z-10">
                        <img
                            src={slide.url}
                            alt={slide.name}
                            className="max-w-full max-h-full object-contain drop-shadow-2xl"
                        />
                    </div>
                </div>
            )}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/80 to-transparent z-20 pointer-events-none" />
        </div>
    );
};

const BackgroundMedia: React.FC<{
    slides: SponsorSlide[];
    currentSlideIndex: number;
    fallbackUrl: string;
    isPaused: boolean;
    duration: number;
    onNext: () => void;
}> = ({ slides, currentSlideIndex, fallbackUrl, isPaused, duration, onNext }) => {
    const fallbackLayer = (
        <div
            className="absolute inset-0 bg-cover bg-center z-0"
            style={{ backgroundImage: `url("${fallbackUrl}")` }}
        />
    );

    if (slides.length === 0) {
        return (
            <div className="absolute inset-0 bg-black">
                {fallbackLayer}
            </div>
        );
    }

    return (
        <div className="absolute inset-0 bg-black">
            {fallbackLayer}
            {slides.map((slide, index) => (
                <SlideItem
                    key={slide.id}
                    slide={slide}
                    isActive={index === currentSlideIndex}
                    isPaused={isPaused}
                    duration={duration}
                    onComplete={onNext}
                />
            ))}
        </div>
    );
};



const PenaltyShootoutOverlay: React.FC<{ shootout: any; homeColor: string; awayColor: string }> = ({ shootout, homeColor, awayColor }) => {
    if (!shootout.isActive) return null;

    return (
        <div className="absolute top-[40%] left-0 w-full flex flex-col items-center justify-center z-50 animate-in fade-in slide-in-from-bottom-10 duration-500">
            <div className="bg-slate-900/90 backdrop-blur-xl border-4 border-slate-700 p-8 rounded-3xl shadow-2xl flex flex-col gap-6 transform scale-125">
                <h3 className="text-3xl font-black text-white uppercase italic text-center tracking-widest mb-2 border-b-2 border-slate-700 pb-2">Straffer</h3>

                <div className="flex flex-col gap-4">
                    {/* Home Row */}
                    <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ backgroundColor: homeColor }}></div>
                        <div className="flex gap-2">
                            {Array.from({ length: shootout.currentRound }).map((_, i) => {
                                const res = shootout.homeShots[i];
                                return (
                                    <div key={`h-${i}`} className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all ${res === 'GOAL' ? 'bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]' :
                                        res === 'MISS' ? 'bg-red-600 border-red-500 text-white opacity-60' :
                                            'bg-slate-800 border-slate-600'
                                        }`}>
                                        {res === 'GOAL' && <Check size={32} strokeWidth={4} />}
                                        {res === 'MISS' && <X size={32} strokeWidth={4} />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Away Row */}
                    <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ backgroundColor: awayColor }}></div>
                        <div className="flex gap-2">
                            {Array.from({ length: shootout.currentRound }).map((_, i) => {
                                const res = shootout.awayShots[i];
                                return (
                                    <div key={`a-${i}`} className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all ${res === 'GOAL' ? 'bg-green-600 border-green-400 text-white shadow-[0_0_15px_rgba(34,197,94,0.6)]' :
                                        res === 'MISS' ? 'bg-red-600 border-red-500 text-white opacity-60' :
                                            'bg-slate-800 border-slate-600'
                                        }`}>
                                        {res === 'GOAL' && <Check size={32} strokeWidth={4} />}
                                        {res === 'MISS' && <X size={32} strokeWidth={4} />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ScoreboardPreview: React.FC = () => {
    const { state, dispatch } = useMatch();
    const { activeScene, homeTeam, awayTeam, timeRemaining, timeoutTimeRemaining, period, penalties, isOvertime, goalEvents, preMatchTimer, shots, activeBackgroundId, overlayPlayer, sponsorSlides, activeRollId, currentSlideIndex, slideDuration, matchConfig, isTimeoutActive, timeoutTeam } = state;

    const [showBuzzerOverlay, setShowBuzzerOverlay] = useState(false);
    const buzzerTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Auto-dismiss Goal Scene
    useEffect(() => {
        if ((activeScene === Scene.GOAL_HOME || activeScene === Scene.GOAL_AWAY) && matchConfig.autoGoalDuration > 0) {
            const timer = setTimeout(() => {
                dispatch({ type: 'SET_SCENE', payload: Scene.GAME_ACTIVE });
            }, matchConfig.autoGoalDuration * 1000);
            return () => clearTimeout(timer);
        }
    }, [activeScene, matchConfig.autoGoalDuration, dispatch]);

    // Auto-dismiss Player Overlay
    useEffect(() => {
        if (overlayPlayer && matchConfig.autoPlayerOverlayDuration > 0) {
            const timer = setTimeout(() => {
                dispatch({ type: 'SET_OVERLAY_PLAYER', payload: null });
            }, matchConfig.autoPlayerOverlayDuration * 1000);
            return () => clearTimeout(timer);
        }
    }, [overlayPlayer, matchConfig.autoPlayerOverlayDuration, dispatch]);

    useEffect(() => {
        if (state.isClockRunning && matchConfig.hasBuzzerInterval && activeScene === Scene.GAME_ACTIVE) {
            const elapsed = matchConfig.periodLength - timeRemaining;
            if (elapsed > 0 && elapsed % matchConfig.buzzerIntervalSeconds === 0) {
                setShowBuzzerOverlay(true);

                if (buzzerTimeoutRef.current) clearTimeout(buzzerTimeoutRef.current);
                buzzerTimeoutRef.current = setTimeout(() => {
                    setShowBuzzerOverlay(false);
                    buzzerTimeoutRef.current = null;
                }, 3000);
            }
        }
    }, [timeRemaining, state.isClockRunning, matchConfig.hasBuzzerInterval, matchConfig.buzzerIntervalSeconds, matchConfig.periodLength, activeScene]);

    useEffect(() => {
        return () => {
            if (buzzerTimeoutRef.current) clearTimeout(buzzerTimeoutRef.current);
        };
    }, []);

    const homePenalties = penalties.filter(p => p.team === 'HOME');
    const awayPenalties = penalties.filter(p => p.team === 'AWAY');

    const staticBg = BACKGROUNDS.find(b => b.id === activeBackgroundId) || BACKGROUNDS[0];
    const isGoal = activeScene === Scene.GOAL_HOME || (activeScene === Scene.GOAL_AWAY && state.showAwayGoalScene);

    const handleNextSlide = useCallback(() => {
        dispatch({ type: 'CYCLE_SLIDE' });
    }, [dispatch]);

    const goalTeam = activeScene === Scene.GOAL_HOME ? homeTeam : (activeScene === Scene.GOAL_AWAY ? awayTeam : null);
    const lastGoal = goalEvents.length > 0 ? goalEvents[goalEvents.length - 1] : null;
    const goalScorer = (goalTeam && lastGoal && lastGoal.team === goalTeam.id)
        ? goalTeam.players.find(p => p.id === lastGoal.scorerId)
        : null;

    const activeTimeoutTeam = timeoutTeam === 'HOME' ? homeTeam : (timeoutTeam === 'AWAY' ? awayTeam : null);

    // Filtrer slides for aktiv rull
    const activeSlides = sponsorSlides.filter(s => s.rollId === activeRollId);

    return (
        <div className="w-full h-full bg-black relative overflow-hidden group font-display select-none">

            <BackgroundMedia
                slides={activeSlides}
                currentSlideIndex={currentSlideIndex}
                fallbackUrl={staticBg.url}
                isPaused={!!state.activeMediaId} // Auto-pause when Quick Media is active
                duration={slideDuration}
                onNext={handleNextSlide}
            />

            <PenaltyShootoutOverlay
                shootout={state.penaltyShootout}
                homeColor={homeTeam.color}
                awayColor={awayTeam.color}
            />

            {isGoal && <div className="absolute inset-0 bg-black/60 transition-colors duration-500 backdrop-blur-sm z-30" />}

            {/* Buzzer Interval Overlay */}
            {showBuzzerOverlay && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center animate-in fade-in zoom-in duration-300">
                    <div className="bg-red-600/90 backdrop-blur-xl border-8 border-white p-20 rounded-[4rem] shadow-[0_0_100px_rgba(220,38,38,0.8)] text-center animate-pulse">
                        <Bell size={160} className="text-white mx-auto mb-8 drop-shadow-lg" />
                        <h2 className="text-[12rem] font-black italic uppercase text-white leading-none tracking-tighter drop-shadow-2xl">BYTTE!</h2>
                    </div>
                </div>
            )}

            {/* STANDBY CONTENT */}
            {activeScene === Scene.STANDBY && (
                <div className="absolute inset-0 pointer-events-none" />
            )}

            {/* PRE-MATCH CONTENT */}
            {activeScene === Scene.PRE_MATCH && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-start py-8 animate-in fade-in duration-500">
                    <div className="absolute inset-0 z-0">
                        <img src={PRE_MATCH_CUBE_BG} className="w-full h-full object-cover" alt="Pre Match Background" />
                        <div className="absolute inset-0 bg-black/40"></div>
                    </div>
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/80 to-transparent z-10" />
                    <div className="mt-4 flex flex-col items-center z-20 relative shrink-0">
                        {preMatchTimer.timeRemaining > 0 ? (
                            <div className="flex flex-col items-center scale-90">
                                <span className="text-xl font-bold uppercase tracking-[0.5em] text-yellow-500 mb-2 bg-black/60 px-6 py-1 rounded-full border border-yellow-500/30 backdrop-blur-md">Kampstart Om</span>
                                <div className="text-[6rem] leading-none font-bold tabular-nums drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)] text-white" style={{ textShadow: '0 0 30px rgba(0,0,0,0.8)' }}>
                                    {formatTime(preMatchTimer.timeRemaining)}
                                </div>
                            </div>
                        ) : (
                            <h1 className="text-8xl font-black uppercase tracking-tighter text-white z-10 animate-pulse drop-shadow-2xl mt-8">
                                KAMPEN STARTER
                            </h1>
                        )}
                    </div>
                    <div className="flex-1 flex items-center justify-between w-full px-16 z-20 relative">
                        <div className="flex flex-col items-center justify-center gap-6 w-1/3 transform hover:scale-105 transition duration-500">
                            <img src={homeTeam.logoUrl} className="w-[28rem] h-[28rem] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-in fade-in slide-in-from-left-10 duration-1000" />
                            <h2 className="text-7xl font-black text-center leading-tight drop-shadow-[0_5px_10px_rgba(0,0,0,1)] uppercase italic tracking-tight mt-4" style={{ textShadow: `0 0 40px ${homeTeam.color}` }}>
                                {homeTeam.name}
                            </h2>
                        </div>
                        <div className="flex flex-col items-center justify-center w-1/6">
                            <div className="text-8xl font-bold text-yellow-500 italic drop-shadow-2xl opacity-90" style={{ textShadow: '0 0 30px rgba(234,179,8,0.5)' }}>VS</div>
                        </div>
                        <div className="flex flex-col items-center justify-center gap-6 w-1/3 transform hover:scale-105 transition duration-500">
                            <img src={awayTeam.logoUrl} className="w-[28rem] h-[28rem] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-in fade-in slide-in-from-right-10 duration-1000" />
                            <h2 className="text-7xl font-black text-center leading-tight drop-shadow-[0_5px_10px_rgba(0,0,0,1)] uppercase italic tracking-tight mt-4" style={{ textShadow: `0 0 40px ${awayTeam.color}` }}>
                                {awayTeam.name}
                            </h2>
                        </div>
                    </div>
                </div>
            )}

            {/* GAME CONTENT */}
            {!['STANDBY', 'PRE_MATCH'].includes(activeScene) && (
                <div className="contents">
                    {/* Goal Scene Overlay */}
                    {isGoal && goalTeam && (
                        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden">
                            <div className="absolute inset-0 flex items-center justify-center opacity-20 animate-pulse z-0 pointer-events-none scale-150 blur-[4px]">
                                <img src={goalTeam.logoUrl} className="w-[800px] h-[800px] object-contain" style={{ filter: `drop-shadow(0 0 100px ${goalTeam.color})` }} />
                            </div>

                            <div className="absolute top-[38%] left-0 w-full flex flex-col items-center z-20">
                                <img src={goalTeam.logoUrl} className="w-32 h-32 object-contain drop-shadow-2xl mb-4 animate-in zoom-in duration-500" />
                                <h1 className="text-[12rem] font-black italic uppercase tracking-tighter text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.7)] animate-bounce"
                                    style={{ textShadow: `0 0 60px ${goalTeam.color}, 0 0 120px ${goalTeam.color}` }}>
                                    MÅL!
                                </h1>
                            </div>

                            {goalScorer ? (
                                <div className="absolute inset-0 z-30 flex flex-col items-center justify-end h-full w-full animate-in slide-in-from-bottom-20 duration-700 pointer-events-none">
                                    <div className="relative flex flex-col items-center justify-end h-[60%] w-full">
                                        {goalScorer.imageUrl ? (
                                            <img src={goalScorer.imageUrl} className="h-full w-auto object-contain drop-shadow-[0_0_50px_rgba(0,0,0,0.8)]" alt={goalScorer.name} />
                                        ) : (
                                            <div className="h-full w-auto aspect-[3/4] flex items-center justify-center text-slate-400 opacity-30">
                                                <User size={300} />
                                            </div>
                                        )}
                                        <div className="absolute bottom-8 flex flex-col items-center text-center px-8 py-4 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10">
                                            <h2 className="text-6xl font-bold text-white uppercase tracking-tight mb-2">{goalScorer.name}</h2>
                                            <div className="text-2xl text-slate-400 font-bold tracking-widest uppercase">
                                                {goalTeam.name}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    )}

                    {/* HEADER */}
                    <div className="absolute top-0 left-0 w-full h-40 flex z-[70]">
                        <div className="flex-1 relative overflow-hidden flex items-center">
                            <div className="absolute inset-0" style={{ background: `linear-gradient(to right, ${homeTeam.color}, rgba(15, 23, 42, 0.9))` }}></div>
                            <div className="relative z-10 w-full h-full flex items-center justify-start pl-8 gap-6">
                                <img src={homeTeam.logoUrl} className="w-32 h-32 object-contain drop-shadow-lg" />
                                <div className="flex flex-col justify-center gap-1">
                                    <h2 className="text-6xl font-black text-white uppercase tracking-tight drop-shadow-md leading-none">{homeTeam.name}</h2>
                                    <div className="flex items-center gap-6 opacity-90">
                                        <span className="text-2xl text-white font-bold tracking-widest uppercase">{homeTeam.shortName}</span>
                                        <div className="flex flex-col items-center justify-center bg-black/60 px-5 py-1.5 rounded-xl border border-white/20 shadow-lg backdrop-blur-md">
                                            <span className="text-[10px] uppercase font-black text-cyan-400 leading-none mb-0.5 tracking-wider flex items-center gap-1"><Target size={12} /> Skudd</span>
                                            <span className="text-4xl font-mono font-black text-white leading-none">{shots.home}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="w-[500px] bg-slate-950 relative flex flex-col shrink-0 border-x-4 border-slate-800 shadow-2xl overflow-hidden">
                            <div className="h-8 bg-black w-full flex items-center justify-center gap-3 border-b border-slate-800 relative z-10">
                                <span className={`text-lg font-bold tracking-widest flex items-center gap-2 ${isOvertime ? 'text-orange-500' : 'text-slate-400'}`}>
                                    {activeScene === Scene.PAUSE ? (
                                        <span className="text-yellow-500 animate-pulse">PAUSE</span>
                                    ) : isTimeoutActive ? (
                                        <span className="text-indigo-400 animate-pulse flex items-center gap-2 uppercase">
                                            <Clock size={14} /> {activeTimeoutTeam?.name}
                                        </span>
                                    ) : (
                                        <>
                                            <Clock size={14} />
                                            {isOvertime ? 'OVERTID' : matchConfig.totalPeriods === 1 ? 'KAMP' : `PERIODE ${period}`}
                                        </>
                                    )}
                                </span>
                            </div>
                            {/* Pulsing indicator behind score/clock when timeout is active */}
                            {isTimeoutActive && activeTimeoutTeam && (
                                <div className="absolute inset-0 opacity-20 animate-pulse z-0" style={{ backgroundColor: activeTimeoutTeam.color }}></div>
                            )}
                            <div className="flex-1 flex items-center justify-center relative z-10">
                                <div className="flex-1 text-center flex items-center justify-center h-full"><span className="text-9xl font-black text-white leading-none">{homeTeam.score}</span></div>
                                <div className={`w-48 h-20 rounded-lg flex items-center justify-center border shadow-inner mx-2 transition-colors ${showBuzzerOverlay ? 'bg-red-600 border-white' : isTimeoutActive ? 'bg-indigo-600 border-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-slate-900 border-slate-700'}`}>
                                    <span className={`text-6xl font-mono font-bold tracking-wider ${showBuzzerOverlay || isTimeoutActive ? 'text-white' : timeRemaining === 0 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`}>
                                        {isTimeoutActive ? (timeoutTimeRemaining > 0 ? timeoutTimeRemaining : '00:00') : formatTime(timeRemaining)}
                                    </span>
                                </div>
                                <div className="flex-1 text-center flex items-center justify-center h-full"><span className="text-9xl font-black text-white leading-none">{awayTeam.score}</span></div>
                            </div>
                        </div>

                        <div className="flex-1 relative overflow-hidden flex items-center">
                            <div className="absolute inset-0" style={{ background: `linear-gradient(to left, ${awayTeam.color}, rgba(15, 23, 42, 0.9))` }}></div>
                            <div className="relative z-10 w-full h-full flex items-center justify-end pr-8 gap-6">
                                <div className="flex flex-col justify-center items-end gap-1">
                                    <h2 className="text-6xl font-black text-white uppercase tracking-tight drop-shadow-md leading-none">{awayTeam.name}</h2>
                                    <div className="flex items-center gap-6 opacity-90">
                                        <div className="flex flex-col items-center justify-center bg-black/60 px-5 py-1.5 rounded-xl border border-white/20 shadow-lg backdrop-blur-md">
                                            <span className="text-[10px] uppercase font-black text-cyan-400 leading-none mb-0.5 tracking-wider flex items-center gap-1"><Target size={12} /> Skudd</span>
                                            <span className="text-4xl font-mono font-black text-white leading-none">{shots.away}</span>
                                        </div>
                                        <span className="text-2xl text-white font-bold tracking-widest uppercase">{awayTeam.shortName}</span>
                                    </div>
                                </div>
                                <img src={awayTeam.logoUrl} className="w-32 h-32 object-contain drop-shadow-lg" />
                            </div>
                        </div>
                    </div>

                    <div className="absolute top-28 left-0 w-full flex justify-between px-4 z-40 pointer-events-none mt-2">
                        <div className="flex flex-col items-start w-1/3 pl-4">
                            {homePenalties.map(p => (<PenaltyBadge key={p.id} penalty={p} color={homeTeam.color} align="left" />))}
                        </div>
                        <div className="flex flex-col items-end w-1/3 pr-4">
                            {awayPenalties.map(p => (<PenaltyBadge key={p.id} penalty={p} color={awayTeam.color} align="right" />))}
                        </div>
                    </div>
                </div>
            )}

            <div className="absolute bottom-4 right-4 bg-black/80 text-white text-[10px] px-2 py-1 rounded border border-white/10 font-mono z-50">
                SCENE: {activeScene} {matchConfig.hasBuzzerInterval && `| TUT: ${matchConfig.buzzerIntervalSeconds}s`}
            </div>

            {/* GLOBAL PLAYER OVERLAY (Visible in all scenes if active) */}
            {overlayPlayer && !isGoal && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center animate-in fade-in duration-300">
                    <div className="flex flex-col items-center scale-110">
                        <div className="relative mb-6">
                            <div className="absolute inset-0 rounded-full blur-[100px] opacity-60 scale-150" style={{ backgroundColor: overlayPlayer.teamId === 'HOME' ? homeTeam.color : awayTeam.color }}></div>
                            <div className="w-[500px] h-[500px] relative z-10 rounded-3xl overflow-hidden border-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-slate-800" style={{ borderColor: overlayPlayer.teamId === 'HOME' ? homeTeam.color : awayTeam.color }}>
                                {overlayPlayer.player.imageUrl ? (
                                    <img src={overlayPlayer.player.imageUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-500 bg-slate-900"><User size={256} /></div>
                                )}
                                <div className="absolute top-0 right-0 p-6">
                                    <div className="text-8xl font-black text-white drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)]" style={{ textShadow: '4px 4px 0px black' }}>
                                        #{overlayPlayer.player.number}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-8 flex flex-col items-center text-center px-8 py-4 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10">
                            <h2 className="text-6xl font-bold text-white uppercase tracking-tight mb-2">{overlayPlayer.player.name}</h2>
                            <div className="text-2xl text-slate-400 font-bold tracking-widest uppercase">
                                {overlayPlayer.teamId === 'HOME' ? homeTeam.name : awayTeam.name}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* QUICK MEDIA OVERLAY */}
            {state.activeMediaId && (() => {
                const mediaBtn = [...state.homeMediaButtons, ...state.awayMediaButtons].find(b => b.id === state.activeMediaId);
                if (!mediaBtn) return null;
                return (
                    <div className="absolute inset-0 z-[90] bg-black flex items-center justify-center">
                        {mediaBtn.type === 'VIDEO' ? (
                            <video
                                src={mediaBtn.url}
                                autoPlay
                                loop={false}
                                muted={!mediaBtn.hasAudio}
                                className="w-full h-full object-contain"
                                onEnded={() => dispatch({ type: 'STOP_MEDIA_BUTTON' })}
                            />
                        ) : (
                            <img src={mediaBtn.url} className="w-full h-full object-contain" />
                        )}
                        {/* Close Button specific for media if needed, but ControlPanel handles stop */}
                    </div>
                );
            })()}

            {/* CLOCK - Always visible with highest z-index */}
            <RealTimeClock />
        </div>
    );
};

const RealTimeClock: React.FC = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[70]">
            <div className="bg-black/60 backdrop-blur-md px-6 py-2 rounded-xl border-2 border-white/10 shadow-2xl">
                <h2 className="text-4xl font-black text-white uppercase tracking-widest font-mono">
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h2>
            </div>
        </div>
    );
};

export default ScoreboardPreview;

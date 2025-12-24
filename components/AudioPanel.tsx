
import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, SkipForward, SkipBack, Music, ListMusic, History, LayoutGrid, Search, LogIn, ExternalLink, User, MoreHorizontal, ListCheck, Settings } from 'lucide-react';
import { useSpotifyAuth } from '../hooks/useSpotifyAuth';
import { SpotifyPlayer, SpotifyPlaylist, SpotifyTrack } from '../types';

const AudioPanel: React.FC = () => {
  const { token, clientId, saveClientId, login, logout, isPremium } = useSpotifyAuth();

  const [player, setPlayer] = useState<SpotifyPlayer | null>(null);
  const [isPaused, setIsPaused] = useState(true);
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(null);
  const [volume, setVolume] = useState(50);
  const [activeTab, setActiveTab] = useState<'PLAYLISTS' | 'QUEUE' | 'BROWSE'>('PLAYLISTS');
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [showConfig, setShowConfig] = useState(false);
  const [tempClientId, setTempClientId] = useState(clientId);

  // Initialize Web Playback SDK
  useEffect(() => {
    if (!token) return;

    const script = document.createElement("script");
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.async = true;

    document.body.appendChild(script);

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'Arena Control Web Player',
        getOAuthToken: cb => { cb(token); },
        volume: volume / 100
      });

      player.addListener('ready', ({ device_id }) => {
        console.log('Ready with Device ID', device_id);
        // We could optionally auto-transfer playback here, but explicit is better
      });

      player.addListener('not_ready', ({ device_id }) => {
        console.log('Device ID has gone offline', device_id);
      });

      player.addListener('player_state_changed', (state) => {
        if (!state) return;
        setCurrentTrack(state.track_window.current_track);
        setIsPaused(state.paused);
      });

      player.connect();
      setPlayer(player);
    };

    return () => {
      if (player) player.disconnect();
    };
  }, [token]);

  // Fetch Playlists
  useEffect(() => {
    if (!token) return;

    fetch('https://api.spotify.com/v1/me/playlists?limit=50', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.items) setPlaylists(data.items);
      })
      .catch(console.error);
  }, [token]);

  // Volume Control
  useEffect(() => {
    if (player) {
      player.setVolume(volume / 100);
    }
  }, [volume, player]);

  const togglePlay = () => {
    if (player) player.togglePlay();
  };

  const nextTrack = () => {
    if (player) player.nextTrack();
  };

  const prevTrack = () => {
    if (player) player.previousTrack();
  };

  // Play a specific playlist context
  const playContext = (uri: string) => {
    if (!token) return;
    fetch(`https://api.spotify.com/v1/me/player/play`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ context_uri: uri })
    }).catch(console.error);
  };

  if (!token) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 flex-1 flex flex-col items-center justify-center text-center space-y-6 relative">
        <button onClick={() => setShowConfig(!showConfig)} className="absolute top-4 right-4 text-slate-500 hover:text-white"><Settings size={16} /></button>

        <div className="w-20 h-20 bg-[#1DB954] rounded-full flex items-center justify-center shadow-lg shadow-[#1DB954]/20">
          <Music size={40} className="text-black" />
        </div>

        {showConfig ? (
          <div className="w-full max-w-xs animate-in fade-in slide-in-from-bottom-2">
            <label className="text-xs text-slate-400 font-bold uppercase block mb-2 text-left">Spotify Client ID</label>
            <input
              type="text"
              value={tempClientId}
              onChange={e => setTempClientId(e.target.value)}
              placeholder="Enter Client ID from Developer Dashboard"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-xs mb-4 focus:border-[#1DB954] outline-none"
            />
            <button
              onClick={() => { saveClientId(tempClientId); setShowConfig(false); }}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg font-bold text-xs"
            >
              Lagre ID
            </button>
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Spotify Integrasjon</h3>
              <p className="text-slate-400 text-sm max-w-[280px]">Logg inn med din Spotify-bruker for å få tilgang til dine spillelister. Krever Spotify Premium.</p>
            </div>
            <button
              onClick={login}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black px-8 py-3 rounded-full font-black text-sm uppercase tracking-widest flex items-center gap-3 transition-transform active:scale-95"
            >
              <LogIn size={18} /> Koble til Spotify
            </button>
            {!clientId && <div className="text-red-400 text-[10px] font-bold">Mangler Client ID (Trykk på tannhjul)</div>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 flex-1 flex flex-col overflow-hidden shadow-2xl relative">
      {/* Header & Tabs */}
      <div className="bg-slate-900/80 p-3 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#1DB954] rounded-full flex items-center justify-center">
            <Music size={16} className="text-black" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black uppercase tracking-widest text-white">Spotify {isPremium ? 'Premium' : 'Free'}</span>
            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Web Player</span>
          </div>
        </div>
        <div className="flex gap-1 bg-black/40 p-1 rounded-lg">
          <button onClick={logout} className="p-1.5 rounded-md text-slate-500 hover:text-red-400" title="Logg ut"><User size={16} /></button>
        </div>
      </div>

      {/* Playlists */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="grid grid-cols-2 gap-3">
          {playlists.map(pl => (
            <button key={pl.id} onClick={() => playContext(pl.uri)} className="flex flex-col gap-2 p-3 bg-slate-900/50 hover:bg-slate-700 border border-slate-800 rounded-xl transition-all group text-left relative overflow-hidden">
              {pl.images?.[0] ? (
                <img src={pl.images[0].url} className="aspect-square w-full rounded-lg object-cover shadow-lg opacity-80 group-hover:opacity-100 transition" />
              ) : (
                <div className="aspect-square w-full rounded-lg bg-slate-800 flex items-center justify-center shadow-lg"><Music size={24} className="text-slate-600" /></div>
              )}
              <div className="overflow-hidden relative z-10">
                <div className="text-xs font-black text-white truncate uppercase">{pl.name}</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase">{pl.tracks?.total || 0} tracks</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Mini Player */}
      <div className="bg-slate-900 p-4 border-t border-slate-700 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-slate-800 rounded-lg shadow-xl overflow-hidden relative group">
            {currentTrack?.album.images[0] && (
              <img src={currentTrack.album.images[0].url} className="w-full h-full object-cover" />
            )}
            {!isPaused && <div className="absolute inset-0 bg-green-500/20 animate-pulse"></div>}
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-black text-white truncate uppercase italic leading-none mb-1">{currentTrack?.name || 'Ingen musikk avspilles'}</div>
            <div className="text-[10px] font-bold text-[#1DB954] truncate uppercase tracking-widest">{currentTrack?.artists[0].name || 'Spotify Ready'}</div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={prevTrack} className="text-slate-400 hover:text-white transition"><SkipBack size={20} /></button>
              <button onClick={togglePlay} className="w-10 h-10 bg-white hover:scale-105 active:scale-95 text-black rounded-full flex items-center justify-center transition shadow-lg shadow-white/10">
                {isPaused ? <Play size={20} className="ml-1" fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
              </button>
              <button onClick={nextTrack} className="text-slate-400 hover:text-white transition"><SkipForward size={20} /></button>
            </div>

            <div className="flex items-center gap-2 w-32">
              <Volume2 size={14} className="text-slate-500" />
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#1DB954]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPanel;

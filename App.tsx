
import React, { useState } from 'react';
import { MatchProvider } from './context/MatchContext';
import ScoreboardPreview from './components/ScoreboardPreview';
import ControlPanel from './components/ControlPanel';
import Sidebar from './components/Sidebar';
import MatchesView from './components/MatchesView';
import TeamsView from './components/TeamsView';
import SettingsView from './components/SettingsView';
import OutputWindow from './components/OutputWindow'; // New Import
import { GameMode } from './types';
import { Layers, Activity } from 'lucide-react';

import { useSpotifyAuth } from './hooks/useSpotifyAuth';

const SpotifyCallbackHandler: React.FC = () => {
  useSpotifyAuth();
  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen bg-[#191414] text-white">
      <div className="w-16 h-16 border-4 border-[#1DB954] border-t-transparent rounded-full animate-spin mb-4"></div>
      <h1 className="text-xl font-bold">Kobler til Spotify...</h1>
      <p className="text-sm text-slate-400">Vinduet lukkes automatisk.</p>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('CONTROL');
  const [showUpdateReminder, setShowUpdateReminder] = useState<string | null>(null);

  React.useEffect(() => {
    if (window.electron && window.electron.onUpdateReminder) {
      window.electron.onUpdateReminder((version: string) => {
        setShowUpdateReminder(version);
      });
    }
  }, []);


  // Check if this is the Spotify Callback Popup
  const isSpotifyCallback = typeof window !== 'undefined' && window.location.hash.includes('access_token');
  if (isSpotifyCallback) {
    return <SpotifyCallbackHandler />;
  }

  // Check URL params to see if we should render only the scoreboard (Slave mode)
  const isScoreboardView = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'scoreboard';

  if (isScoreboardView) {
    return (
      <MatchProvider isSlave={true}>
        <div className="w-screen h-screen bg-black overflow-hidden">
          <ScoreboardPreview />
        </div>
      </MatchProvider>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'MATCHES':
        return <MatchesView />;
      case 'TEAMS':
        return <TeamsView />;
      case 'SETTINGS':
        return <SettingsView />;
      case 'CONTROL':
      default:
        // Control View Layout with smaller Preview
        return (
          <div className="flex flex-col h-full w-full">
            {/* View Header */}
            <div className="h-24 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 shrink-0">
              <div className="flex flex-col justify-center">
                <h2 className="font-bold text-3xl text-white tracking-tight">Kampkontroll</h2>
                <div className="text-sm font-medium text-slate-400 mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                  Hjemmelag vs Bortelag
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Status</span>
                  <span className="text-xs font-bold text-green-500 uppercase">Live & Operativ</span>
                </div>
              </div>
            </div>

            {/* Split Content: Controls (Left) & Preview (Right) */}
            <div className="flex-1 flex overflow-hidden">
              {/* Controls Area - Takes up more space now */}
              <div className="flex-1 h-full overflow-hidden border-r border-slate-800 bg-slate-900 relative">
                <ControlPanel />
              </div>

              {/* Preview Area - Fixed width (Larger now: 500px) */}
              <div className="w-[500px] bg-black flex flex-col border-l border-slate-800 shrink-0">
                <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center gap-2 shrink-0">
                  <Layers size={14} className="text-cyan-500" />
                  <span className="text-xs font-bold text-slate-400 tracking-wider">OUTPUT PREVIEW (1080p)</span>
                </div>

                {/* Preview Container - Top Aligned */}
                <div className="p-4 bg-slate-900/50 shrink-0">
                  {/* 16:9 Aspect Ratio Container for Preview */}
                  <div className="w-full aspect-video bg-black border-2 border-slate-800 shadow-2xl rounded-lg overflow-hidden relative group ring-1 ring-white/5">
                    {/* 
                           SCALING CONTAINER:
                           The Preview component is designed for 1920x1080.
                           The container width is 500px - 32px (padding) = 468px.
                           Scale = 468 / 1920 = 0.24375
                        */}
                    <div
                      style={{
                        width: 1920,
                        height: 1080,
                        transform: 'scale(0.24375)',
                        transformOrigin: 'top left'
                      }}
                      className="bg-black"
                    >
                      <ScoreboardPreview />
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-white/10 m-2"></div>
                  </div>
                </div>

                {/* Secondary/Filler Content Area (Below Preview) */}
                <div className="flex-1 bg-slate-950 p-4 border-t border-slate-800/50 overflow-y-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <Activity size={14} className="text-slate-500" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stream Health</span>
                  </div>
                  {/* Placeholder for graphs/stats */}
                  <div className="bg-slate-900/50 rounded border border-dashed border-slate-800 h-32 flex items-center justify-center mb-4">
                    <span className="text-xs text-slate-600">No active stream connection</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-900 shrink-0">
                  <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">Live Status</div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-white">Sending Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <MatchProvider isSlave={false}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 relative">


        {/* The Output Window Manager (Invisible, handles popup lifecycle) */}
        <OutputWindow />

        {/* New Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-950">
          {renderContent()}

          {/* Update Reminder Toast */}
          {showUpdateReminder && (
            <div className="absolute bottom-8 right-8 bg-slate-900 border-2 border-cyan-500 rounded-xl p-4 shadow-2xl z-50 animate-in slide-in-from-bottom-5 fade-in duration-500 max-w-sm">
              <div className="flex items-start gap-4">
                <div className="bg-cyan-500/20 p-2 rounded-lg text-cyan-400">
                  <Activity size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg">Oppdatering Tilgjengelig</h4>
                  <p className="text-slate-400 text-sm mt-1">Versjon {showUpdateReminder} er klar. Gå til innstillinger for å installere.</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => setActiveTab('SETTINGS')} className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 rounded text-xs font-bold transition">Gå til Innstillinger</button>
                    <button onClick={() => setShowUpdateReminder(null)} className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-3 py-1.5 rounded text-xs font-bold transition">Senere</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

      </div>
    </MatchProvider>
  );
};

export default App;

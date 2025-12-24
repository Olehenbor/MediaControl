import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, X, AlertCircle, CheckCircle } from 'lucide-react';

const UpdateNotification: React.FC = () => {
    const [updateAvailable, setUpdateAvailable] = useState<any>(null);
    const [updateDownloaded, setUpdateDownloaded] = useState<any>(null);
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!window.electron) return;

        window.electron.onUpdateAvailable((info) => {
            console.log('Update available:', info);
            setUpdateAvailable(info);
        });

        window.electron.onUpdateDownloaded((info) => {
            console.log('Update downloaded:', info);
            setUpdateDownloaded(info);
            setDownloading(false);
        });

        window.electron.onUpdateError((err) => {
            console.error('Update error:', err);
            setError('Feil ved oppdatering: ' + err);
            setDownloading(false);
        });
    }, []);

    const handleDownload = () => {
        if (window.electron) {
            setDownloading(true);
            window.electron.downloadUpdate();
        }
    };

    const handleInstall = () => {
        if (window.electron) {
            window.electron.quitAndInstall();
        }
    };

    const close = () => {
        setUpdateAvailable(null);
        setUpdateDownloaded(null);
        setError(null);
    };

    if (error) {
        return (
            <div className="fixed bottom-4 right-4 bg-red-900 border border-red-700 text-white p-4 rounded-xl shadow-2xl z-[200] max-w-sm animate-in slide-in-from-bottom-2 fade-in">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 shrink-0" />
                    <div className="flex-1">
                        <h4 className="font-bold text-sm uppercase mb-1">Oppdateringsfeil</h4>
                        <p className="text-xs opacity-80 mb-2">{error}</p>
                        <button onClick={close} className="text-xs font-bold underline">Lukk</button>
                    </div>
                </div>
            </div>
        );
    }

    if (updateDownloaded) {
        return (
            <div className="fixed bottom-4 right-4 bg-green-900 border border-green-700 text-white p-4 rounded-xl shadow-2xl z-[200] max-w-sm animate-in slide-in-from-bottom-2 fade-in">
                <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 shrink-0" />
                    <div className="flex-1">
                        <h4 className="font-bold text-sm uppercase mb-1">Oppdatering Klar</h4>
                        <p className="text-xs opacity-80 mb-3">Versjon {updateDownloaded.version} er lastet ned og klar til installasjon.</p>
                        <div className="flex gap-2">
                            <button
                                onClick={handleInstall}
                                className="bg-white text-green-900 px-3 py-1.5 rounded-lg text-xs font-black uppercase hover:bg-green-100 transition shadow-lg flex items-center gap-2"
                            >
                                <RefreshCw size={14} /> Start på nytt
                            </button>
                            <button onClick={close} className="px-3 py-1.5 text-xs font-bold hover:bg-green-800 rounded-lg transition">Senere</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (updateAvailable) {
        return (
            <div className="fixed bottom-4 right-4 bg-indigo-900 border border-indigo-700 text-white p-4 rounded-xl shadow-2xl z-[200] max-w-sm animate-in slide-in-from-bottom-2 fade-in">
                <div className="flex items-start gap-3">
                    <div className="relative">
                        <div className="w-3 h-3 bg-red-500 rounded-full absolute -top-1 -right-1 animate-pulse border-2 border-indigo-900"></div>
                        <Download className="w-6 h-6 shrink-0" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-sm uppercase mb-1">Ny Versjon: v{updateAvailable.version}</h4>
                        <p className="text-xs opacity-80 mb-3">En ny oppdatering er tilgjengelig.</p>

                        {downloading ? (
                            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                                <RefreshCw size={14} className="animate-spin" /> Laster ned...
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleDownload}
                                    className="bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-black uppercase hover:bg-indigo-400 transition shadow-lg flex items-center gap-2"
                                >
                                    <Download size={14} /> Last ned
                                </button>
                                <button onClick={close} className="px-3 py-1.5 text-xs font-bold hover:bg-indigo-800 rounded-lg transition">Senere</button>
                            </div>
                        )}
                    </div>
                    <button onClick={close} className="text-indigo-400 hover:text-white"><X size={16} /></button>
                </div>
            </div>
        );
    }

    return null;
};

export default UpdateNotification;

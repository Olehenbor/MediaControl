import { useState, useEffect } from 'react';

const CLIENT_ID_KEY = 'spotify_client_id';
const TOKEN_KEY = 'spotify_access_token';
const EXPIRY_KEY = 'spotify_token_expiry';
const DEFAULT_CLIENT_ID = '6f29ff574c8841be90b7097b4df8ac8e';

export const useSpotifyAuth = () => {
    const [token, setToken] = useState<string | null>(null);
    const [clientId, setClientId] = useState<string>(() => localStorage.getItem(CLIENT_ID_KEY) || DEFAULT_CLIENT_ID);
    const [isPremium, setIsPremium] = useState<boolean | null>(null);

    useEffect(() => {
        // 1. Popup Callback Handling (If we are the popup)
        const hash = window.location.hash;
        if (hash && hash.includes('access_token')) {
            const params = new URLSearchParams(hash.substring(1));
            const _token = params.get('access_token');
            const _expiresIn = params.get('expires_in');

            if (_token && _expiresIn) {
                if (window.opener) {
                    // Send to main window
                    const message = { type: 'SPOTIFY_TOKEN', accessToken: _token, expiresIn: _expiresIn };
                    window.opener.postMessage(message, '*');
                    window.close();
                    return;
                } else {
                    // Fallback for same-window redirect
                    const expiryTime = new Date().getTime() + parseInt(_expiresIn) * 1000;
                    localStorage.setItem(TOKEN_KEY, _token);
                    localStorage.setItem(EXPIRY_KEY, expiryTime.toString());
                    setToken(_token);
                    window.history.pushState("", document.title, window.location.pathname);
                }
            }
        }

        // 2. Main Window Listener for Popup
        const handleMessage = (event: MessageEvent) => {
            const allowedOrigins = [window.location.origin, 'http://127.0.0.1:3005', 'http://localhost:3005'];
            if (!allowedOrigins.includes(event.origin)) return;

            if (event.data?.type === 'SPOTIFY_TOKEN') {
                const { accessToken, expiresIn } = event.data;
                const expiryTime = new Date().getTime() + parseInt(expiresIn) * 1000;
                localStorage.setItem(TOKEN_KEY, accessToken);
                localStorage.setItem(EXPIRY_KEY, expiryTime.toString());
                setToken(accessToken);
            }
        };
        window.addEventListener('message', handleMessage);

        // 3. Check LocalStorage
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const expiry = localStorage.getItem(EXPIRY_KEY);

        if (storedToken && expiry) {
            if (new Date().getTime() < parseInt(expiry)) {
                setToken(storedToken);
            } else {
                logout();
            }
        }

        return () => window.removeEventListener('message', handleMessage);
    }, []);

    // 3. Verify Token & Get User Profile
    useEffect(() => {
        if (!token) return;

        fetch('https://api.spotify.com/v1/me', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                if (res.status === 401) {
                    // Token invalid
                    logout();
                    return null;
                }
                return res.json();
            })
            .then(data => {
                if (data) {
                    setIsPremium(data.product === 'premium');
                }
            })
            .catch(err => {
                console.error("Failed to fetch Spotify profile", err);
                logout();
            });

    }, [token]);

    const saveClientId = (id: string) => {
        setClientId(id);
        localStorage.setItem(CLIENT_ID_KEY, id);
    };

    const login = () => {
        if (!clientId) {
            alert("Vennligst legg inn Client ID først.");
            return;
        }

        // Force 127.0.0.1 to match Spotify Dashboard whitelist
        const redirectUri = 'http://127.0.0.1:3005';
        const scopes = [
            'streaming',
            'user-read-email',
            'user-read-private',
            'user-read-playback-state',
            'user-modify-playback-state',
            'playlist-read-private',
            'playlist-read-collaborative'
        ];

        const url = `https://accounts.spotify.com/authorize?client_id=${clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes.join(' '))}&show_dialog=true`;

        // Open in Popup
        const width = 450;
        const height = 730;
        const left = (window.screen.width / 2) - (width / 2);
        const top = (window.screen.height / 2) - (height / 2);

        window.open(url, 'Spotify Login', `width=${width},height=${height},top=${top},left=${left}`);
    };

    const logout = () => {
        setToken(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(EXPIRY_KEY);
    };

    return { token, clientId, saveClientId, login, logout, isPremium };
};

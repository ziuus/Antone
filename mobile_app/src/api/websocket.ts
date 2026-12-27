import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { realtimeURL } from './client';

export function useAgentSocket() {
    const { token } = useAuth();
    const [lastMessage, setLastMessage] = useState<unknown>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        setIsConnected(false);
        setLastMessage(null);
        if (!token) return;

        let ws: WebSocket;
        try {
            ws = new WebSocket(realtimeURL(token));
        } catch {
            // Polling is not implied: the dashboard can still refresh over HTTP.
            return;
        }

        ws.onopen = () => setIsConnected(true);
        ws.onmessage = (event) => {
            try {
                setLastMessage(JSON.parse(event.data));
            } catch {
                // Ignore malformed events; the current list remains usable.
            }
        };
        ws.onerror = ws.onclose = () => setIsConnected(false);

        return () => {
            ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
            ws.close();
        };
    }, [token]);

    return { lastMessage, isConnected };
}

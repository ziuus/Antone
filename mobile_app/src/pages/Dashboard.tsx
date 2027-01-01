import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { useAgentSocket } from '../api/websocket';
import AgentCard from '../components/AgentCard';
import { RefreshCw, MessageSquare } from 'lucide-react';

interface Agent {
    id: string;
    name: string;
    status: string;
    last_active: string;
    current_task: string | null;
}

export default function Dashboard() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const request = useRef(0);
    const { lastMessage, isConnected } = useAgentSocket();

    const loadAll = useCallback(async () => {
        const sequence = ++request.current;
        setStatus('loading');
        try {
            const res = await api.get('/agents', { params: { all: true } });
            const next = res.data?.data?.agents;
            if (!Array.isArray(next)) throw new Error('Agent list was missing');
            if (sequence !== request.current) return;
            setAgents(next);
            setStatus('ready');
        } catch {
            if (sequence === request.current) setStatus('error');
        }
    }, []);

    useEffect(() => {
        void loadAll();
        return () => { request.current++; };
    }, [loadAll]);
    useEffect(() => { if (lastMessage) void loadAll(); }, [lastMessage, loadAll]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingBottom: '2rem' }}>
            {/* Header */}
            <div style={{ padding: '0.25rem 0 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.03em' }}>Chats</h2>
                <button onClick={loadAll} disabled={status === 'loading'} aria-label="Refresh chats" className="btn btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%' }}>
                    <RefreshCw size={20} className={status === 'loading' ? 'animate-spin' : ''} style={{ opacity: 0.7 }} />
                </button>
            </div>

            <p role="status" style={{ color: 'var(--text-2)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                {isConnected ? 'Live updates connected' : 'Live updates unavailable. Use Refresh to check for changes.'}
            </p>
            {status === 'error' && (
                <p role="alert" style={{ color: 'var(--text-1)', marginBottom: '0.75rem' }}>
                    Couldn’t load chats. Check the bridge and refresh.
                </p>
            )}

            {/* Chat List */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {agents.map((agent, i) => (
                    <div key={agent.id} style={{ animation: `fadeIn 0.3s ${i * 0.05}s both` }}>
                        <AgentCard
                            id={agent.id}
                            name={agent.name}
                            status={agent.status}
                            lastActive={agent.last_active}
                            currentTask={agent.current_task}
                        />
                    </div>
                ))}

                {status === 'ready' && agents.length === 0 && (
                    <div style={{
                        textAlign: 'center', padding: '6rem 1rem',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
                        opacity: 0.5
                    }}>
                        <div style={{
                            width: 72, height: 72, borderRadius: '50%',
                            background: 'var(--surface-2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <MessageSquare size={32} />
                        </div>
                        <div>
                            <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>No chats yet</p>
                            <p style={{ fontSize: '0.9rem' }}>Start an agent to begin chatting</p>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </div>
    );
}

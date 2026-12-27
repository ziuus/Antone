import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { bridgeURL } from '../api/client';

interface AuthContextType {
    token: string | null;
    pairingKey: string | null;
    isAuthenticated: boolean;
    login: (key: string) => Promise<void>;
    logout: () => void;
    error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(localStorage.getItem('antone_token'));
    const [pairingKey, setPairingKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const login = async (key: string) => {
        try {
            setError(null);
            const response = await axios.post(bridgeURL('/auth/pair'), { pairing_key: key });
            const newToken = response.data.data.token;

            localStorage.setItem('antone_token', newToken);
            setToken(newToken);
            setPairingKey(key);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Pairing failed');
            throw err;
        }
    };

    const logout = () => {
        localStorage.removeItem('antone_token');
        setToken(null);
        setPairingKey(null);
    };

    return (
        <AuthContext.Provider value={{ token, pairingKey, isAuthenticated: !!token, login, logout, error }}>
            {children}
        </AuthContext.Provider>
    );
}

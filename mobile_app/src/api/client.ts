import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('antone_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export function bridgeURL(path: string): string {
    return api.getUri({ url: path });
}

export function realtimeURL(token: string): string {
    const url = new URL(bridgeURL('/ws/realtime'), window.location.href);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Bridge must use HTTP or HTTPS.');
    }
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.searchParams.set('token', token);
    return url.href;
}

export default api;

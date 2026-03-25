import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthUser } from '../types';

interface AuthContextType {
    user: AuthUser | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('to_token');
        const storedUser = localStorage.getItem('to_user');
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const contentType = res.headers.get('content-type');
            const isJson = contentType && contentType.includes('application/json');

            if (!res.ok) {
                if (isJson) {
                    const err = await res.json();
                    throw new Error(err.error || 'Login failed');
                } else {
                    throw new Error(`Server error (${res.status}): Please ensure the backend is running.`);
                }
            }

            if (!isJson) {
                throw new Error('Invalid response from server (Expected JSON)');
            }

            const data = await res.json();
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem('to_token', data.token);
            localStorage.setItem('to_user', JSON.stringify(data.user));
        } catch (err: any) {
            if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
                throw new Error('Connection refused: Backend server might be down.');
            }
            throw err;
        }
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('to_token');
        localStorage.removeItem('to_user');
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

// Helper: authenticated fetch
export async function apiFetch(path: string, options: RequestInit = {}) {
    const token = localStorage.getItem('to_token');
    return fetch(path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });
}

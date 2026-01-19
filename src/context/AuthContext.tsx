import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { api, setAuthToken } from '../lib/api';
import { storage } from '../lib/storage';

interface User {
    id: string;
    username: string;
    name: string;
    role: string;
    hospitalId: string;
}

interface AuthContextData {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStoredData();
    }, []);

    const loadStoredData = async () => {
        try {
            const storedToken = await storage.getToken();
            const storedUser = await storage.getUser();

            if (storedToken && storedUser) {
                setAuthToken(storedToken);
                setToken(storedToken);
                setUser(storedUser);
            }
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (username: string, password: string) => {
        const response = await api.post('/auth/login', { username, password });
        const { accessToken, user: userData } = response.data;

        setAuthToken(accessToken);
        await storage.setToken(accessToken);
        await storage.setUser(userData);

        setToken(accessToken);
        setUser(userData);
    };

    const logout = async () => {
        setAuthToken(null);
        await storage.clear();
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount, useSignMessage, useDisconnect } from 'wagmi';
import toast from 'react-hot-toast';

import api from '@/lib/api';

interface AuthContextType {
    token: string | null;
    user: any | null;
    isAuthenticated: boolean;
    login: () => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { address, isConnected } = useAccount();
    const { signMessageAsync } = useSignMessage();
    const { disconnect } = useDisconnect();

    useEffect(() => {
        // Hydrate from localStorage on load
        const storedToken = localStorage.getItem('nftnest_token');
        const storedUser = localStorage.getItem('nftnest_user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('nftnest_token');
        localStorage.removeItem('nftnest_user');
        sessionStorage.setItem('nftnest_logged_out', 'true');
        disconnect();
        toast.success("Logged out successfully");
    };

    const login = async (): Promise<boolean> => {
        if (!isConnected || !address) {
            toast.error("Please connect your wallet first");
            return false;
        }

        try {
            setIsLoading(true);

            // 1. Get Nonce
            const nonceRes = await api.get(`/auth/nonce/${address}`);
            const { nonce } = nonceRes.data;

            // 2. Sign Message
            const message = `Signing into NFTNest with nonce: ${nonce}`;
            const signature = await signMessageAsync({ message });

            // 3. Verify Signature
            const verifyRes = await api.post('/auth/verify', { walletAddress: address, signature });
            
            const data = verifyRes.data;

            // 4. Save to State and LocalStorage
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem('nftnest_token', data.token);
            localStorage.setItem('nftnest_user', JSON.stringify(data.user));

            toast.success("Login Successful!");
            return true;
        } catch (error: any) {
            console.error("Login flow error:", error);
            const message = error.response?.data?.message || error.message || "Login failed";
            toast.error(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    // Auto-login when wallet is connected
    useEffect(() => {
        const autoLogin = async () => {
            if (isConnected && address && !token && !isLoading) {
                // Check if we previously logged out this session
                const wasLoggedOut = sessionStorage.getItem('nftnest_logged_out');
                if (wasLoggedOut === 'true') return;

                console.log("Auto-triggering login for address:", address);
                await login();
            }
        };
        autoLogin();
    }, [isConnected, address, token]);

    // Logout if wallet is disconnected but token exists
    useEffect(() => {
        if (!isConnected && token) {
            setToken(null);
            setUser(null);
            localStorage.removeItem('nftnest_token');
            localStorage.removeItem('nftnest_user');
        }
        
        // Reset the "logged out" flag if disconnected so they can auto-login again later
        if (!isConnected) {
            sessionStorage.removeItem('nftnest_logged_out');
        }
    }, [isConnected, token]);

    return (
        <AuthContext.Provider value={{ token, user, isAuthenticated: !!token, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

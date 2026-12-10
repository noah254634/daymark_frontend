import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../services/authApi.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const currentUser = await authApi.getMe();
                setUser(currentUser);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (credentials) => {
        const result = await authApi.login(credentials);
        setUser(result.user);
        return result;
    };

    const register = async (userData) => {
        const result = await authApi.register(userData);
        setUser(result.user);
        return result;
    };

    const logout = async () => {
        try {
            await authApi.logout();
        } finally {
            setUser(null);
        }
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        isJournalist: ["SUPER_ADMIN", "ADMIN", "EDITOR", "JOURNALIST"].includes(user?.role),
        isEditor: ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(user?.role),
        isAdmin: ["SUPER_ADMIN", "ADMIN"].includes(user?.role),
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

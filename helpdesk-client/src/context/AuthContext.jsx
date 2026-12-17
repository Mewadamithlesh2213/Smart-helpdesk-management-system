import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import authService from "../services/authService";

import {
    isTokenValid,
    clearAuthData,
} from "../utils/tokenUtils";

function getStoredUser() {
    try {
        const token = localStorage.getItem("token");

        if (!isTokenValid(token)) {
            return null;
        }

        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getStoredUser);

    const login = async (credentials) => {
        const response = await authService.login(credentials);

        if (!isTokenValid(response.token)) {
            throw new Error("Invalid authentication token");
        }

        const userData = {
            userId: response.userId,
            fullName: response.fullName,
            email: response.email,
            roles: response.roles || [],
        };

        localStorage.setItem("token", response.token);

        localStorage.setItem(
            "user",
            JSON.stringify(userData)
        );

        setUser(userData);

        return userData;
    };

    const register = async (data) => {
        return await authService.register(data);
    };

    const logout = () => {
        clearAuthData();
        setUser(null);
    };

    useEffect(() => {
        const checkSession = () => {
            const token = localStorage.getItem("token");

            if (!isTokenValid(token)) {
                clearAuthData();
                setUser(null);
            }
        };

        checkSession();

        const interval = setInterval(
            checkSession,
            10000
        );

        return () => clearInterval(interval);
    }, []);

    const hasRole = (role) => {
        return user?.roles?.includes(role) || false;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                hasRole,
                isAuthenticated: !!user,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
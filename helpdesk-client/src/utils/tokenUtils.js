import { jwtDecode } from "jwt-decode";

export const isTokenValid = (token) => {
    if (!token) return false;

    try {
        const decoded = jwtDecode(token);

        return decoded.exp * 1000 > Date.now();
    } catch {
        return false;
    }
};

export const clearAuthData = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};
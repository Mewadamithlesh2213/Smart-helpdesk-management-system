import axiosInstance from "../api/axiosInstance";

const authService = {
    login: async (data) => {
        const response = await axiosInstance.post(
            "/Auth/login",
            data
        );

        return response.data;
    },

    register: async (data) => {
        const response = await axiosInstance.post(
            "/Auth/register",
            data
        );

        return response.data;
    },

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    },
};

export default authService;
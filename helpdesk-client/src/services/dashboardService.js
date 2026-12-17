import axios from "axios";

const dashboardService = {
    async getStatistics() {
        const token = localStorage.getItem("token");

        const baseURL =
            import.meta.env.VITE_API_BASE_URL ||
            "https://localhost:7121/api";

        const endpoint =
            import.meta.env.VITE_DASHBOARD_ENDPOINT ||
            "/dashboard";

        const response = await axios.get(
            `${baseURL.replace(/\/$/, "")}${endpoint}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                timeout: 15000,
            }
        );

        return response.data;
    },
};

export default dashboardService;
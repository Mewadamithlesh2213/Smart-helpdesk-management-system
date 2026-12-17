import axios from "axios";

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_BASE_URL ||
        "https://localhost:7121/api",

    timeout: 15000,

    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export function getApiError(error) {
    const data = error.response?.data;

    if (data?.errors) {
        return Object.values(data.errors).flat().join(" ");
    }

    return (
        data?.detail ||
        data?.message ||
        data?.title ||
        (typeof data === "string" ? data : null) ||
        error.message ||
        "Something went wrong."
    );
}

const ticketService = {

    async getFilteredTickets(filters = {}, signal) {
        const params = {
            pageNumber: filters.pageNumber || 1,
            pageSize: filters.pageSize || 10,
        };

        if (filters.search?.trim()) {
            params.search = filters.search.trim();
        }

        if (filters.status) {
            params.status = Number(filters.status);
        }

        if (filters.priority) {
            params.priority = Number(filters.priority);
        }

        if (filters.categoryId) {
            params.categoryId = Number(filters.categoryId);
        }

        const response = await api.get("/tickets/filter", {
            params,
            signal,
        });

        return response.data;
    },

    async getTicketById(id) {
        const response = await api.get(`/tickets/${id}`);

        return response.data;
    },

    async createTicket(ticket) {
        const response = await api.post("/tickets", ticket);

        return response.data;
    },

    async updateTicket(id, ticket) {
        const response = await api.put(
            `/tickets/${id}`,
            ticket
        );

        return response.data;
    },

    // Assign ticket to support agent

    async assignTicket(ticketId, agentId) {
        const response = await api.patch(
            `/tickets/${ticketId}/assign`,
            {
                assignedToId: agentId,
            }
        );

        return response.data;
    },

    // Update ticket status

    async updateTicketStatus(ticketId, status) {
        const response = await api.patch(
            `/tickets/${ticketId}/status`,
            {
                status: Number(status),
            }
        );

        return response.data;
    },
};

export { api };
export default ticketService;
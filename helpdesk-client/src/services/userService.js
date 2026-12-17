import { api } from "./ticketService";

const userService = {

    async getUsers() {
        const response = await api.get("/users");

        return response.data;
    },

    async getSupportAgents() {
        const response = await api.get(
            "/users/support-agents"
        );

        return response.data;
    },

    async changeRole(userId, role) {
        const response = await api.put(
            `/users/${userId}/role`,
            {
                role: role,
            }
        );

        return response.data;
    },

    async changeStatus(userId, isActive) {
        const response = await api.patch(
            `/users/${userId}/status`,
            {
                isActive: isActive,
            }
        );

        return response.data;
    },
};

export function getUserId(user) {
    return user?.id || user?.userId;
}

export function getUserRoles(user) {
    if (Array.isArray(user?.roles)) {
        return user.roles;
    }

    return user?.role ? [user.role] : [];
}

export function getUserList(data) {
    const list = Array.isArray(data)
        ? data
        : data?.items || data?.users;

    if (!Array.isArray(list)) {
        throw new Error(
            "Unexpected user API response."
        );
    }

    return list;
}

export default userService;
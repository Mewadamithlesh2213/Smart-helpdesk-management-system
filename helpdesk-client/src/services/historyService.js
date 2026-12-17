import { api } from "./ticketService";

const historyService = {

    async getHistory(ticketId) {

        const response = await api.get(
            `/tickets/${ticketId}/history`
        );

        return response.data;
    },

};

export default historyService;
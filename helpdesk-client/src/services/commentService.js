
import { api } from "./ticketService";

const commentService = {

    async getComments(ticketId) {

        const response = await api.get(
            `/tickets/${ticketId}/comments`
        );

        return response.data;
    },

    async addComment(ticketId, commentText) {

        const response = await api.post(
            `/tickets/${ticketId}/comments`,
            {
                comment: commentText,
            }
        );

        return response.data;
    },

};

export default commentService;

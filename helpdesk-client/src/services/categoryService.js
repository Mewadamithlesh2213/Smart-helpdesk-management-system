import { api } from "./ticketService";

const categoryService = {
    async getCategories() {
        const response = await api.get("/categories");

        return response.data;
    },
};

export default categoryService;
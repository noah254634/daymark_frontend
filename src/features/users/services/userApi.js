import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const userApi = {
    getUsers: (params = {}) => apiClient.get(ENDPOINTS.USERS.BASE, { params }),
    createUser: (data) => apiClient.post(ENDPOINTS.USERS.BASE, data),
    updateUser: (id, data) => apiClient.patch(ENDPOINTS.USERS.BY_ID(id), data),
    deleteUser: (id) => apiClient.delete(ENDPOINTS.USERS.BY_ID(id))
};

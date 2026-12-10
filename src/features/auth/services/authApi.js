import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const authApi = {
    login: (credentials) => apiClient.post(ENDPOINTS.AUTH.LOGIN, credentials),
    register: (userData) => apiClient.post(ENDPOINTS.AUTH.REGISTER, userData),
    logout: () => apiClient.post(ENDPOINTS.AUTH.LOGOUT),
    getMe: () => apiClient.get(ENDPOINTS.AUTH.ME),
    updateProfile: (data) => apiClient.patch(ENDPOINTS.AUTH.PROFILE, data),
    changePassword: (data) => apiClient.post(ENDPOINTS.AUTH.CHANGE_PASSWORD, data)
};

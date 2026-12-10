import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const dashboardApi = {
    getSummary: () => apiClient.get(ENDPOINTS.DASHBOARD.SUMMARY)
};

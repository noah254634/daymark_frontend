import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Enables sending and receiving httpOnly session cookies
    headers: {
        "Content-Type": "application/json"
    }
});

// Response interceptor to unwrap data and handle global errors
apiClient.interceptors.response.use(
    (response) => {
        // Return inner data payload if present
        return response.data?.data !== undefined ? response.data.data : response.data;
    },
    (error) => {
        const message = error.response?.data?.message || error.message || "An unexpected error occurred";
        return Promise.reject(new Error(message));
    }
);

export default apiClient;

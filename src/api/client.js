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
        if (response.data?.data === undefined) return response.data;

        const result = response.data.data;
        if (Array.isArray(result) && response.data.meta) {
            Object.defineProperty(result, "meta", {
                value: response.data.meta,
                enumerable: false
            });
        } else if (result && typeof result === "object" && response.data.meta) {
            return { ...result, meta: response.data.meta };
        }

        return result;
    },
    (error) => {
        const message = error.response?.data?.message || error.message || "An unexpected error occurred";
        const apiError = new Error(message);
        apiError.status = error.response?.status;
        return Promise.reject(apiError);
    }
);

export default apiClient;

import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const newsletterApi = {
    getSubscribers: (params = {}) => apiClient.get(ENDPOINTS.NEWSLETTERS.BASE, { params }),
    subscribe: (email, source = "WEBSITE") =>
        apiClient.post(ENDPOINTS.NEWSLETTERS.SUBSCRIBE, { email, source }),
    unsubscribe: (email) =>
        apiClient.post(ENDPOINTS.NEWSLETTERS.UNSUBSCRIBE, { email }),
    updateSubscriberStatus: (id, status) =>
        apiClient.patch(ENDPOINTS.NEWSLETTERS.BY_ID(id), { status }),
    deleteSubscriber: (id) => apiClient.delete(ENDPOINTS.NEWSLETTERS.BY_ID(id))
};

export const subscribeToNewsletter = ({ email, source = "WEBSITE" }) =>
    newsletterApi.subscribe(email, source);

export const unsubscribeFromNewsletter = (email) =>
    newsletterApi.unsubscribe(email);

import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const newsletterApi = {
    subscribe: (email, source = "WEBSITE") =>
        apiClient.post(ENDPOINTS.NEWSLETTERS.SUBSCRIBE, { email, source }),
    unsubscribe: (email) =>
        apiClient.post(ENDPOINTS.NEWSLETTERS.UNSUBSCRIBE, { email })
};

export const subscribeToNewsletter = ({ email, source = "WEBSITE" }) =>
    newsletterApi.subscribe(email, source);

export const unsubscribeFromNewsletter = (email) =>
    newsletterApi.unsubscribe(email);

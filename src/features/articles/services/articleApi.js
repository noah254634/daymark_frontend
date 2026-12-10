import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const articleApi = {
    getArticles: (params = {}) => apiClient.get(ENDPOINTS.ARTICLES.BASE, { params }),
    getManagedArticles: (params = {}) => apiClient.get(ENDPOINTS.ARTICLES.MANAGE, { params }),
    getBreakingNews: (limit = 5) => apiClient.get(ENDPOINTS.ARTICLES.BREAKING, { params: { limit } }),
    getFeaturedArticles: (limit = 6) => apiClient.get(ENDPOINTS.ARTICLES.FEATURED, { params: { limit } }),
    getArticleByIdOrSlug: (idOrSlug) => apiClient.get(ENDPOINTS.ARTICLES.BY_ID_OR_SLUG(idOrSlug)),
    getManagedArticleByIdOrSlug: (idOrSlug) =>
        apiClient.get(ENDPOINTS.ARTICLES.MANAGED_BY_ID_OR_SLUG(idOrSlug)),
    recordVisit: (id, data) => apiClient.post(ENDPOINTS.ARTICLES.TRACK(id), data),
    createArticle: (data) => apiClient.post(ENDPOINTS.ARTICLES.BASE, data),
    updateArticle: (id, data) => apiClient.put(ENDPOINTS.ARTICLES.BY_ID_OR_SLUG(id), data),
    updateStatus: (id, status) => apiClient.patch(ENDPOINTS.ARTICLES.UPDATE_STATUS(id), { status }),
    archiveArticle: (id) => apiClient.patch(ENDPOINTS.ARTICLES.UPDATE_STATUS(id), { status: "ARCHIVED" })
};

export const getArticles = (params) => articleApi.getArticles(params);
export const getBreakingNews = (limit) => articleApi.getBreakingNews(limit);
export const getFeaturedArticles = (limit) => articleApi.getFeaturedArticles(limit);
export const getArticleByIdOrSlug = (idOrSlug) => articleApi.getArticleByIdOrSlug(idOrSlug);
export const getManagedArticleByIdOrSlug = (idOrSlug) =>
    articleApi.getManagedArticleByIdOrSlug(idOrSlug);
export const createArticle = (data) => articleApi.createArticle(data);
export const updateArticle = (id, data) => articleApi.updateArticle(id, data);
export const updateStatus = (id, status) => articleApi.updateStatus(id, status);
export const archiveArticle = (id) => articleApi.archiveArticle(id);

import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const categoryApi = {
  getCategories: (params = {}) => apiClient.get(ENDPOINTS.CATEGORIES.BASE, { params }),
  getCategoryByIdOrSlug: (idOrSlug) => apiClient.get(ENDPOINTS.CATEGORIES.BY_ID_OR_SLUG(idOrSlug)),
  getCategoryArticles: (idOrSlug, params = {}) =>
    apiClient.get(ENDPOINTS.CATEGORIES.ARTICLES(idOrSlug), { params }),
};

// Named exports used by pages
export const getCategories = (params) => categoryApi.getCategories(params);
export const getCategoryByIdOrSlug = (idOrSlug) => categoryApi.getCategoryByIdOrSlug(idOrSlug);
export const getCategoryArticles = (idOrSlug, params) => categoryApi.getCategoryArticles(idOrSlug, params);

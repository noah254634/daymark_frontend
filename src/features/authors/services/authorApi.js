import apiClient from '../../../api/client';
import { ENDPOINTS } from '../../../api/endpoints';

export const getAuthors = (params) => apiClient.get(ENDPOINTS.AUTHORS.BASE, { params });
export const getAuthorByIdOrSlug = (idOrSlug) => apiClient.get(ENDPOINTS.AUTHORS.BY_ID_OR_SLUG(idOrSlug));
export const getAuthorArticles = (idOrSlug, params) =>
  apiClient.get(ENDPOINTS.AUTHORS.ARTICLES(idOrSlug), { params });
export const createAuthor = (data) => apiClient.post(ENDPOINTS.AUTHORS.BASE, data);
export const updateAuthor = (id, data) => apiClient.put(ENDPOINTS.AUTHORS.BY_ID_OR_SLUG(id), data);
export const deleteAuthor = (id) => apiClient.delete(ENDPOINTS.AUTHORS.BY_ID_OR_SLUG(id));

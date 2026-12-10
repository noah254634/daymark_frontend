import apiClient from "../../../api/client.js";
import { ENDPOINTS } from "../../../api/endpoints.js";

export const commentApi = {
  // Public: comments for an article
  getArticleComments: (articleId, params = {}) =>
    apiClient.get(ENDPOINTS.COMMENTS.BASE, { params: { article: articleId, ...params } }),

  // Admin: all comments with filter
  getAllComments: (params = {}) => apiClient.get(ENDPOINTS.COMMENTS.MODERATION, { params }),

  getCommentById: (id) => apiClient.get(ENDPOINTS.COMMENTS.BY_ID(id)),
  createComment: (data) => apiClient.post(ENDPOINTS.COMMENTS.BASE, data),
  updateComment: (id, body) => apiClient.put(ENDPOINTS.COMMENTS.BY_ID(id), { body }),
  updateCommentStatus: (id, status) => apiClient.patch(ENDPOINTS.COMMENTS.STATUS(id), { status }),
  deleteComment: (id) => apiClient.delete(ENDPOINTS.COMMENTS.BY_ID(id)),
};

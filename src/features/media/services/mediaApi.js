import axios from 'axios';
import apiClient from '../../../api/client.js';
import { ENDPOINTS } from '../../../api/endpoints.js';

const readImageDimensions = (file) =>
  new Promise((resolve) => {
    if (!file?.type?.startsWith('image/')) {
      resolve({});
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        ...(img.naturalWidth ? { width: img.naturalWidth } : {}),
        ...(img.naturalHeight ? { height: img.naturalHeight } : {}),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({});
    };
    img.src = objectUrl;
  });

export const mediaApi = {
  // Request presigned upload URL
  requestUploadUrl: (payload) => apiClient.post(ENDPOINTS.MEDIA.UPLOAD_URL, payload),

  // Upload directly to Cloudflare R2 bucket using the presigned URL
  uploadDirectToR2: (uploadUrl, file, mimeType, onProgress) =>
    axios.put(uploadUrl, file, {
      headers: { 'Content-Type': mimeType },
      onUploadProgress: onProgress
        ? (evt) => {
          if (evt.total) {
            onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        }
        : undefined,
    }),

  // Confirm upload to activate media document in MongoDB
  confirmUpload: (id, metadata = {}) => apiClient.post(ENDPOINTS.MEDIA.CONFIRM(id), metadata),

  // List media
  listMedia: (params = {}) => apiClient.get(ENDPOINTS.MEDIA.BASE, { params }),

  // Get single
  getMediaById: (id) => apiClient.get(ENDPOINTS.MEDIA.BY_ID(id)),

  // Update metadata
  updateMedia: (id, data) => apiClient.patch(ENDPOINTS.MEDIA.BY_ID(id), data),

  // Delete from R2 + DB
  deleteMedia: (id) => apiClient.delete(ENDPOINTS.MEDIA.BY_ID(id)),

  /**
   * Full upload workflow: request presigned URL → PUT to R2 → confirm
   * @param {File} file
   * @param {function(number): void} [onProgress] - receives 0–100
   */
  uploadFile: async (file, onProgress) => {
    const dimensions = await readImageDimensions(file);

    // 1. Request presigned URL from backend
    const session = await mediaApi.requestUploadUrl({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      ...dimensions,
    });

    const { upload, media } = session;

    // 2. PUT directly from client browser to Cloudflare R2
    await mediaApi.uploadDirectToR2(upload.uploadUrl, file, file.type, onProgress);

    // 3. Confirm upload → activates Media document
    return await mediaApi.confirmUpload(media._id, dimensions);
  },
};

// Named exports for convenience
export const getMediaList = (params) => mediaApi.listMedia(params);
export const deleteMedia = (id) => mediaApi.deleteMedia(id);
export const uploadFile = (file, onProgress) => mediaApi.uploadFile(file, onProgress);

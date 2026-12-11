export const ENDPOINTS = {
    // Auth
    AUTH: {
        LOGIN: "/auth/login",
        REGISTER: "/auth/register",
        LOGOUT: "/auth/logout",
        ME: "/auth/me",
        PROFILE: "/auth/profile",
        CHANGE_PASSWORD: "/auth/change-password"
    },

    // Admin dashboard
    DASHBOARD: {
        SUMMARY: "/dashboard/summary"
    },

    // Staff management
    USERS: {
        BASE: "/users",
        BY_ID: (id) => `/users/${id}`
    },

    // Articles
    ARTICLES: {
        BASE: "/articles",
        MANAGE: "/articles/manage",
        MANAGED_BY_ID_OR_SLUG: (idOrSlug) => `/articles/manage/${idOrSlug}`,
        TRACK: (id) => `/articles/${id}/track`,
        BREAKING: "/articles/feed/breaking",
        FEATURED: "/articles/feed/featured",
        BY_ID_OR_SLUG: (idOrSlug) => `/articles/${idOrSlug}`,
        UPDATE_STATUS: (id) => `/articles/${id}/status`
    },

    // Authors
    AUTHORS: {
        BASE: "/authors",
        BY_ID_OR_SLUG: (idOrSlug) => `/authors/${idOrSlug}`,
        ARTICLES: (idOrSlug) => `/authors/${idOrSlug}/articles`
    },

    // Categories
    CATEGORIES: {
        BASE: "/categories",
        BY_ID_OR_SLUG: (idOrSlug) => `/categories/${idOrSlug}`,
        ARTICLES: (idOrSlug) => `/categories/${idOrSlug}/articles`
    },

    // Tags
    TAGS: {
        BASE: "/tags",
        BY_ID_OR_SLUG: (idOrSlug) => `/tags/${idOrSlug}`,
        ARTICLES: (idOrSlug) => `/tags/${idOrSlug}/articles`
    },

    // Media (Cloudflare R2)
    MEDIA: {
        BASE: "/media",
        UPLOAD_URL: "/media/upload-url",
        CONFIRM: (id) => `/media/${id}/confirm`,
        BY_ID: (id) => `/media/${id}`
    },

    // Comments
    COMMENTS: {
        BASE: "/comments",
        MODERATION: "/comments/moderation",
        BY_ID: (id) => `/comments/${id}`,
        STATUS: (id) => `/comments/${id}/status`
    },

    // Newsletter
    NEWSLETTERS: {
        SUBSCRIBE: "/newsletters/subscribe",
        UNSUBSCRIBE: "/newsletters/unsubscribe",
        BASE: "/newsletters",
        BY_ID: (id) => `/newsletters/${id}`
    }
};

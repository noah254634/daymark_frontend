import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  server: {
    allowedHosts: [
      "insightful-marica-unsenescent.ngrok-free.dev"
    ],
    proxy: {
      "/api": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      },
      "/robots.txt": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      },
      "/sitemap.xml": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      },
      "/news-sitemap.xml": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      },
      "/rss.xml": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      },
      "/rss.xml": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        secure: false
      }
    }
  },
  plugins: [
    tailwindcss(),
    react()
  ],
});

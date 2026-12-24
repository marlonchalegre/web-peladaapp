import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifestFilename: "manifest.json",
      injectRegister: false,
      devOptions: {
        enabled: true,
      },
      includeAssets: [
        "logo.png",
        "logo.svg",
        "apple-icon-180.png",
        "manifest-icon-192.maskable.png",
        "manifest-icon-512.maskable.png",
      ],
      manifest: {
        name: "Minha Pelada",
        short_name: "Minha Pelada",
        description:
          "Lista de presença, sorteio de times, placar ao vivo e mensalidades da sua pelada",
        theme_color: "#146b3a",
        background_color: "#f6f4ee",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        id: "/",
        lang: "pt-BR",
        categories: ["sports", "productivity"],
        launch_handler: {
          client_mode: "navigate-existing",
        },
        shortcuts: [
          {
            name: "Início",
            short_name: "Início",
            description: "Ir para a página inicial",
            url: "/",
            icons: [
              { src: "/manifest-icon-192.maskable.png", sizes: "192x192" },
            ],
          },
          {
            name: "Meu Perfil",
            short_name: "Perfil",
            description: "Ver meu perfil",
            url: "/profile",
            icons: [
              { src: "/manifest-icon-192.maskable.png", sizes: "192x192" },
            ],
          },
        ],
        icons: [
          {
            src: "/manifest-icon-192.maskable.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/manifest-icon-512.maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/manifest-icon-192.maskable.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/manifest-icon-512.maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        screenshots: [
          {
            src: "/screenshots/partida.png",
            sizes: "780x1688",
            type: "image/png",
            form_factor: "narrow",
            label: "Placar e registro de gols no celular",
          },
          {
            src: "/screenshots/temporada.png",
            sizes: "1280x800",
            type: "image/png",
            form_factor: "wide",
            label: "Estatísticas da temporada no computador",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json}"],
        globIgnores: [
          "**/version.json",
          "**/locales/**/*.json",
          "**/apple-splash-*.png",
          "**/screenshots/**",
          "**/share.png",
        ],
        navigateFallback: "index.html",
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            urlPattern: /\/locales\/.*\.json/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "translations-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "gstatic-fonts-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <== 365 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: "0.0.0.0",
    port: Number(process.env.PORT) || 8080,
    // Allow overriding backend URL; defaults to localhost for non-Docker dev
    // In Docker, we pass VITE_BACKEND_URL=http://backend:8000 via compose
    watch: {
      usePolling: true,
      interval: 300,
    },
    hmr: {
      clientPort: 8080,
    },
    proxy: {
      "/api": {
        target: process.env.VITE_BACKEND_URL || "http://localhost:8000",
        changeOrigin: true,
      },
      "/auth": {
        target: process.env.VITE_BACKEND_URL || "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: mode !== "production",
  },
}));

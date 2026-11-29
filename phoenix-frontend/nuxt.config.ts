import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  devtools: { enabled: false },

  css: ["@/assets/css/tailwind.css", "@/assets/css/forge.css"],

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  modules: ["@nuxt/icon"],

  runtimeConfig: {
    // Server-only. DigitalOcean should set NUXT_DJANGO_API_BASE at runtime.
    djangoApiBase: "http://127.0.0.1:8000/api",
    googlePlacesApiKey: "",
    googlePlacesPlaceId: "ChIJ8_c21s8Ke0gRA_p2G3v4g3g",
    cartCsrfSecret: "",
    // One explicit origin for this deployment. Confirm the canonical
    // production hostname before setting NUXT_CART_ORIGIN to its HTTPS origin.
    cartOrigin: "",
    // Separate from the guest, CSRF, contact and Django secrets.
    cartAppCredential: "",
    // Empty outside Nuxt development. "digitalocean" is an explicit
    // trusted-ingress assumption, not a live setting in this repository.
    cartTrustedIngress: "",
    // Server-only shared secret for Django POST /contact/. Never expose publicly.
    contactProxySecret: "",

    public: {
      siteUrl: "http://localhost:3000",
      checkoutEnabled: false,
      orderSubmissionEnabled: false,
      stripePublishableKey: "",
    },
  },

  nitro: {
    // Demo repo only: Vercel sets VERCEL=1 during its builds. Everywhere else
    // (DigitalOcean Docker, local) this stays the original node-server preset.
    preset: process.env.VERCEL ? "vercel" : "node-server",
    compressPublicAssets: true,
    errorHandler: "~/server/utils/cartCacheError.ts",
  },

  routeRules: {
    "/api/cart/**": {
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
    "/api/contact": {
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
    "/api/orders": {
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
    "/api/orders/**": {
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
    "/checkout": { prerender: false },
    "/orders": {
      prerender: false,
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
    "/order-confirmation": {
      prerender: false,
      headers: {
        "cache-control": "private, no-store, no-cache, must-revalidate",
      },
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: "en-GB" },
      titleTemplate: (titleChunk) =>
        titleChunk ? `${titleChunk} | Phoenix Vanz` : "Phoenix Vanz",
      meta: [
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1",
        },
        { name: "theme-color", content: "#0c0e10" },
        {
          name: "description",
          content:
            "Bespoke campervan roof racks, ladders, carriers and fabrication, designed and fitted by Phoenix Vanz in Lancashire.",
        },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico" },
        {
          rel: "preload",
          href: "/fonts/chakra-petch-700-latin.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "",
        },
        {
          rel: "preload",
          href: "/fonts/hanken-grotesk-var-latin.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "",
        },
      ],
    },
  },

  compatibilityDate: "2025-07-15",
});

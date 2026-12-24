import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  app: {
    head: {
      link: [
        { rel: 'preload', href: '/fonts/unbounded.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/onest.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
      ],
    },
  },

  modules: ['@nuxtjs/i18n'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    server: {
      // Any machine on the tailnet may open the development server.
      allowedHosts: ['.ts.net'],
    },
  },

  routeRules: {
    // Only the browser holds the admin's session, so the server cannot tell who is signed in.
    '/admin/**': { ssr: false },
  },

  runtimeConfig: {
    // The address of the backend inside the release (NUXT_BACKEND_URL); empty in development.
    backendUrl: '',
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost/api',
      mediaBaseUrl: process.env.NUXT_PUBLIC_MEDIA_BASE_URL || 'http://localhost/storage/media',
    },
  },

  i18n: {
    // Dutch unless the browser or an earlier choice says English.
    defaultLocale: 'nl',
    strategy: 'no_prefix',
    locales: [
      { code: 'nl', language: 'nl-NL', name: 'Nederlands', file: 'nl.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_locale',
      redirectOn: 'root',
      fallbackLocale: 'nl',
    },
  },
})

// Website Techhomes (GĐ1). Kiến trúc: docs/specs/02-de-xuat.html, server: docs/specs/05-cau-hinh-vps.html
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/web.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Montserrat:wght@600;700&display=swap' },
      ],
    },
  },
  runtimeConfig: {
    databaseUrl: '',          // NUXT_DATABASE_URL hoặc DATABASE_URL
    telegramBot: '',          // NUXT_TELEGRAM_BOT
    telegramChat: '',         // NUXT_TELEGRAM_CHAT
    public: { siteUrl: 'http://localhost:3000' },
  },
  nitro: {
    routeRules: {
      '/img/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    },
  },
})

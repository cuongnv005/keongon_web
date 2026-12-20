import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'https://api.techdeal.io.vn/api',
      shopeeWorkerUrl: process.env.NUXT_PUBLIC_SHOPEE_WORKER_URL || 'https://shopee.mdchannelvn.workers.dev',
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '559334545172-uarhhls0lrd7rbgoa9538dm16p76kiv6.apps.googleusercontent.com',
      gtagId: process.env.NUXT_PUBLIC_GTAG_ID || 'G-P1N1BLKDEG',
      appName: 'KÈO NGON',
      appDesc: 'Săn Deal Shopee Siêu Rẻ — Có Bill Thực Tế & Soi Giá Minh Bạch',
      domain: 'keongon.techdeal.io.vn'
    }
  },

  modules: [
    '@pinia/nuxt'
  ],

  nitro: {
    preset:
      (process.env.NITRO_PRESET as any) ||
      (process.env.CF_PAGES === '1' ? 'cloudflare-pages' : undefined)
  },

  vite: {
    plugins: [
      tailwindcss()
    ]
  },

  css: ['~/assets/main.css'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'vi'
      },
      title: 'KÈO NGON — Săn Deal Shopee Giá Thực Tế',
      titleTemplate: '%s | KÈO NGON by TechDeal',
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
      meta: [
        { name: 'description', content: 'KÈO NGON — Chuyên trang săn deal Shopee giá sau áp mã cực rẻ, có bill chứng minh thực tế và công cụ soi giá lịch sử 30 ngày.' },
        { name: 'keywords', content: 'kèo ngon, săn deal shopee, soi giá shopee, mã giảm giá, voucher shopee, techdeal, flash sale' },
        { name: 'theme-color', content: '#f97316' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'KÈO NGON by TechDeal' },
        { property: 'og:title', content: 'KÈO NGON — Săn Deal Shopee Giá Thực Tế' },
        { property: 'og:description', content: 'Chuyên trang săn deal Shopee giá sau áp mã cực rẻ, có bill chứng minh thực tế và công cụ soi giá lịch sử.' },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap' }
      ]
    }
  }
});

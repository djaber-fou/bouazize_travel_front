// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app:{
    head:{
      link:[
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap' },
      ],
      script: [
        {
          innerHTML: "(function(){try{var h=window.location.hostname.toLowerCase();if(h==='bouazize-travel.com'||h==='www.bouazize-travel.com'){window.location.replace('https://www.bouazize-tourisme-et-voyages.dz'+window.location.pathname+window.location.search+window.location.hash);}}catch(e){}})();"
        }
      ]
    }
  },
  compatibilityDate: '2024-11-01',
  experimental: {
    appManifest: false,
  },
  nitro: {
    ...(process.env.VERCEL === '1'
      ? {
          vercel: {
            config: {
              routes: [
                {
                  src: '^/(.*)$',
                  status: 301,
                  missing: [
                    { type: 'host', value: 'bouazize-tourisme-et-voyages.dz' },
                    { type: 'host', value: 'www.bouazize-tourisme-et-voyages.dz' },
                  ],
                  headers: {
                    Location: 'https://www.bouazize-tourisme-et-voyages.dz/$1',
                  },
                },
              ],
            },
          },
        }
      : {}),
    routeRules: {
      '/**': {
        headers: {
          'Content-Security-Policy': "default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; font-src 'self' https: data:; img-src 'self' https: http: data: blob: https://images.unsplash.com http://localhost:8000 http://127.0.0.1:8000; connect-src 'self' https: http: ws: wss:; frame-src 'self' https:; object-src 'none';",
        },
      },
    },
  },
  devtools: { enabled: process.env.NODE_ENV !== 'production' },
  sourcemap: false,
  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/ui',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@vueuse/nuxt',
    'nuxt-time',
    'nuxt-swiper',
  ],
  css: ['~/assets/css/main.css'],
  pages:true,
  icon: {
    customCollections: [
      {
        prefix: 'custom',
        dir: './assets/icons'
      },
    ],
  },
  ssr: process.env.NUXT_SSR === 'false' ? false : true,
  ui: {
    // prefix: 'Nuxt',
    colorMode: true,
  },
  colorMode: {
    preference: 'light',
    fallback: 'light',
  },
  hooks: {
    'pages:extend'(pages) {
      const hashes: Record<string, string> = {
        '/admin/global_state': '/gfljgan5465ds',
        '/admin/troveseek': '/t7r8v9s0k',
        '/admin/users': '/x8dj29msk',
        '/admin/providers': '/p9q8w7e6r',
        '/admin/countries': '/c1m2n3b4v',
        '/admin/visa/offers': '/v0o9i8u7y',
        '/admin/visa/orders': '/v1p2l3m4k',
        '/admin/omra/offers': '/o0m9r8a7o',
        '/admin/omra/orders': '/o1m2r3a4o',
        '/admin/voyage_organise/offers': '/v0o9y8a7o',
        '/admin/voyage_organise/orders': '/v1o2y3a4o',
        '/admin/banner': '/b2n3m4k5l',
        '/admin/ccp': '/c2c3p4p5',
        '/admin/ccp/settings': '/s3t4t5i6n',
        '/admin/hotels': '/h0t1e2l3s',
      };

      function updatePagePath(page: any) {
        if (page.path && hashes[page.path]) {
          page.path = hashes[page.path];
        }
        if (page.children) {
          page.children.forEach(updatePagePath);
        }
      }

      pages.forEach(updatePagePath);
    }
  }
});
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxt/ui', 'pinia-plugin-persistedstate/nuxt'],
  srcDir: 'app/',
})

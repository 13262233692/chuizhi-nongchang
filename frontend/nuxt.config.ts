export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      apiBaseUrl: 'http://localhost:8080/api',
      wsUrl: 'http://localhost:8080/ws'
    }
  },
  ssr: true,
  app: {
    head: {
      title: '垂直农场 - 传感器监控系统',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '植物叶片微传感器实时监控系统' }
      ]
    }
  }
})

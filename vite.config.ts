/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { server } from 'typescript'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_BUILD_TIME__: JSON.stringify(new Date().toISOString())
  },
  plugins: [
    vue(),
    legacy()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    // Les proves de regles s'executen amb l'emulador (`npm run test:rules`).
    exclude: ['**/node_modules/**', 'tests/*.rules.test.mjs', 'cypress/**']
  },
  server: {
    allowedHosts: [
      ''
    ]
  }
})

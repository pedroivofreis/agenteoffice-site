import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const root = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      input: {
        main: root('./index.html'),
        telemetry: root('./src/telemetry.js'),
      },
      output: {
        entryFileNames: (chunk) => (chunk.name === 'telemetry' ? 'telemetry.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
})

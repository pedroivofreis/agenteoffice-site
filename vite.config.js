import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { faqJsonLd } from './src/lib/faq.js'

const root = (path) => fileURLToPath(new URL(path, import.meta.url))

// O HTML publicado chega sem o texto da página; assim robô que não roda JavaScript lê as perguntas.
const faqSchema = {
  name: 'faq-schema',
  transformIndexHtml: () => [
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: faqJsonLd(), injectTo: 'head' },
  ],
}

export default defineConfig({
  plugins: [vue(), faqSchema],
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

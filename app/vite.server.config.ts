import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    ssr: resolve(__dirname, 'src/server/index.ts'),
    outDir: resolve(__dirname, 'out/server'),
    emptyOutDir: true,
    target: 'node20',
    rollupOptions: {
      external: ['better-sqlite3', 'js-yaml'],
      output: {
        format: 'es',
        entryFileNames: 'index.mjs'
      }
    }
  }
})

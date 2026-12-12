import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: './',
  build:
    mode === 'portable'
      ? {
          assetsInlineLimit: Infinity,
          rollupOptions: { output: { inlineDynamicImports: true } },
        }
      : {
          rollupOptions: { output: { manualChunks: { three: ['three'] } } },
        },
}))

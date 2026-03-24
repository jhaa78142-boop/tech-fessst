import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router'],
          'motion-vendor': ['motion'],
          'ui-vendor': ['lucide-react', 'sonner'],
        },
      },
    },
    assetsInlineLimit: 4096,
    sourcemap: false,
    // Target modern browsers — smaller, faster bundles
    target: 'es2020',
    // Reduce chunk size warnings threshold
    chunkSizeWarningLimit: 600,
    minify: 'esbuild',
  },
})

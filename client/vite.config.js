import offline from './offline.js';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(),offline()],
  preview:{proxy:{'/api':'http://localhost:5001'}},
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            return 'vendor-utils';
          }
          if (id.includes('easyGermanPlaylist')) return 'data-easy-german';
          if (id.includes('nicosWegPlaylist')) {
            return 'data-nicos-weg';
          }
          if (
            id.includes('germanAlphabetData') ||
            id.includes('germanNounDictionary') ||
            id.includes('germanPhoneticData') ||
            id.includes('germanGrammarConstants')
          ) {
            return 'data-german-linguistics';
          }
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { parseFrontmatter, publicFeed } from './scripts/public-feed.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    // The eager markdown glob must not embed unpublished articles in client bundles.
    name: 'published-articles',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?');
      const match = file.match(/\/src\/content\/([^/]+)\.md$/);
      if (!match || !new URLSearchParams(query).has('raw')) return null;
      const meta = parseFrontmatter(readFileSync(file, 'utf8'));
      return publicFeed([[match[1], meta]])[match[1]] ? null : 'export default null;';
    },
  }, {
    name: 'travel-title',
    transformIndexHtml(html) {
      return mode === 'travel' ? html.replace('Gubbu | AI Assistant by Westley Labs', 'Westley Labs Travel | Destinations, flights and hotels') : html;
    },
  }],
  cacheDir: mode === 'travel' ? 'node_modules/.vite-travel' : 'node_modules/.vite',
  publicDir: 'public',
  server: {
    proxy: {
      '/api-proxy': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy/, '')
      },
      '/go': {
        target: 'https://gubbu-api.westleylabs.com',
        changeOrigin: true,
        secure: true
      }
    }
  },
  build: {
    outDir: mode === 'travel' ? 'dist-travel' : 'dist',
    rollupOptions: {
      input: mode === 'travel' ? 'index.html' : { main: 'index.html', photos: 'photos.html', auth: 'auth.html' },
      // Let Rollup keep React, the scheduler and their shared helpers in dependency order.
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
}))

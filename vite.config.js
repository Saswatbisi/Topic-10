// Vite configuration demonstrating bundling, code-splitting, and source maps

import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({
      filename: 'dist-bundle/stats.html',
      open: false
    })
  ],
  build: {
    outDir: 'dist-bundle',
    sourcemap: true,
    minify: 'terser',
    rollupOptions: {
      output: {
        // Enforce code-splitting into distinct chunks
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        }
      }
    }
  }
});

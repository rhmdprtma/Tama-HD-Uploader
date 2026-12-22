import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths work on GitHub Pages project URLs and Vercel.
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    sourcemap: false
  }
});

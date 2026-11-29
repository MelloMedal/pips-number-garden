import { defineConfig } from 'vite';

export default defineConfig({
  // main.js uses top-level await, which needs a modern build target.
  build: { target: 'esnext' },
  esbuild: { target: 'esnext' },
});

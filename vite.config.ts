import { resolve } from 'node:path';
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function preloadCoreFontsPlugin(): Plugin {
  const preloadTargets = [
    'cinzel-latin-400-normal',
    'cinzel-latin-600-normal',
    'source-serif-4-latin-wght-normal',
  ];

  return {
    name: 'ariavis-preload-core-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) {
          return html;
        }
        const tags: HtmlTagDescriptor[] = [];
        for (const fileName of Object.keys(ctx.bundle)) {
          if (
            fileName.endsWith('.woff2') &&
            preloadTargets.some((target) => fileName.includes(target))
          ) {
            tags.push({
              tag: 'link',
              attrs: {
                rel: 'preload',
                as: 'font',
                type: 'font/woff2',
                href: `/${fileName}`,
                crossorigin: 'anonymous',
              },
              injectTo: 'head',
            });
          }
        }
        return { html, tags };
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadCoreFontsPlugin()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/three/')) {
            return 'three-core';
          }
          if (normalized.includes('/node_modules/@react-three/')) {
            return 'r3f-vendor';
          }
          return undefined;
        },
      },
    },
  },
});

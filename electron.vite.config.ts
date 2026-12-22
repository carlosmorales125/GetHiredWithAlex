import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';
import { licenses } from './scripts/lib/licenses.mjs';

const root = resolve('.');

const shared = { '@shared': resolve('src/shared') };

export default defineConfig({
  main: {
    resolve: { alias: shared },
    plugins: [licenses({ root })],
    build: {
      rollupOptions: {
        input: { index: resolve('src/main/index.ts'), worker: resolve('src/worker/index.ts') },
      },
    },
  },
  preload: {
    resolve: { alias: shared },
    plugins: [licenses({ root })],
    build: {
      // Sandboxed preload scripts must be a single CommonJS file.
      externalizeDeps: false,
      rollupOptions: {
        // The floating pill has its own preload, with only its two channels.
        input: { index: resolve('src/preload/index.ts'), pill: resolve('src/preload/pill.ts') },
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: 'src/renderer',
    resolve: { alias: { ...shared, '@': resolve('src/renderer/src') } },
    // Last of the three builds: it writes `licenses.json` for About Alex.
    plugins: [react(), tailwindcss(), licenses({ root, write: true })],
    build: {
      // Inlined assets would need `data:` in the CSP.
      assetsInlineLimit: 0,
      // The main window, and the floating pill that shows Voice mode is on.
      rollupOptions: {
        input: {
          index: resolve('src/renderer/index.html'),
          pill: resolve('src/renderer/pill.html'),
        },
      },
    },
  },
});

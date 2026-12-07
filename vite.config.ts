import { resolve } from 'node:path';
import { defineConfig } from 'vite';
// @ts-expect-error: a plain .mjs copy of the browser-game-kit receiver, with no type file
import { roundReceiver } from './tools/round_receiver.mjs';

const root = import.meta.dirname;

// TOR-T01: the spike pages (TOR-T01-Q8). Each is its own page; the phone's round files land in docs/sessions/.
export default defineConfig({
  base: './', // relative paths, so the build also runs from a subfolder (the itch.io zip)
  plugins: [roundReceiver({ dir: resolve(root, 'docs/sessions') })],
  server: { host: true },
  preview: { host: true },
  assetsInclude: ['**/*.glb'],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      input: {
        chooser: resolve(root, 'spikes/index.html'),
        three: resolve(root, 'spikes/three/index.html'),
        babylon: resolve(root, 'spikes/babylon/index.html'),
      },
    },
  },
});

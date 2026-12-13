import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
// @ts-expect-error: a plain .mjs copy of the browser-game-kit receiver, with no type file
import { roundReceiver } from './tools/round_receiver.mjs';
import { lanCaRoute } from './tools/lan_ca.ts';
import { logTls } from './tools/tls_log.ts';

const root = import.meta.dirname;

// TOR-T01: the spike pages (TOR-T01-Q8), on the dev server only since TOR-T28-Q2; TOR-T04: the game's page at the root.
// The phone's round files land in docs/sessions/.
// TOR-T12-Q75, Q76: `vite preview --mode https` serves the build over https with the certificate in .cert/
// (git-ignored, made by tools/lan_cert.sh and signed by a local authority the phone is told to trust), since iOS 27
// runs a plain-http page's scripts without the JIT.
export default defineConfig(({ mode }) => ({
  base: './', // relative paths, so the build also runs from a subfolder (the itch.io zip)
  plugins: [
    roundReceiver({ dir: resolve(root, 'docs/sessions') }),
    // TOR-T12 chat 23: in https mode every connection is logged, a failed one with what it was (tools/tls_log.ts).
    // TOR-T12-Q76: both previews hand the phone the local authority's certificate at /lan-ca.cer (tools/lan_ca.ts).
    {
      name: 'tor-phone-https',
      configurePreviewServer(server) {
        server.middlewares.use(lanCaRoute(resolve(root, '.cert/ca.cer')));
        if (mode === 'https') logTls(server.httpServer as import('node:tls').Server);
      },
    },
  ],
  server: {
    host: true,
    // Vite 8's own list, plus the git-ignored files the Wi-Fi must not read while the dev server runs
    // (TOR-T01 fresh read: it served never-words.txt).
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
        'never-words.txt', '**/art/references/screens/**'],
    },
  },
  preview: {
    host: true,
    https: mode === 'https'
      ? { key: readFileSync(resolve(root, '.cert/lan.key')), cert: readFileSync(resolve(root, '.cert/lan.crt')) }
      : undefined,
  },
  assetsInclude: ['**/*.glb'],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    // The game page only (TOR-T28-Q2): the spike pages (spikes/, TOR-T01) open on the dev server and stay out of the
    // release, which would otherwise carry Babylon's script and an unpacked Synty patch (farm_patch.glb).
    rolldownOptions: {
      input: {
        game: resolve(root, 'index.html'), // TOR-T04: the grey box
      },
    },
  },
}));

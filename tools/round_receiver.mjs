// The round-file receiver: the phone's page POSTs its files (taps, events, frames, results) to /__report on the
// PC's dev or preview server, and they land in a folder of the project, so a phone round needs no reading out.
// From the plugin in Sushi Belt's vite.config.ts, made a file a game's Vite config imports (SU-T28).
// Needs from the game: a page that sends round files as contract.md, "Round files", describes.
//
// In vite.config.ts (or .js):
//   import { roundReceiver } from '<kit>/scripts/round_receiver.mjs';   // or a copy in the project's tools/
//   export default defineConfig({ plugins: [roundReceiver({ dir: 'docs/sessions' })] });
// Dev and preview servers only; nothing goes into the build. Every response is sent with no-store, so each phone
// load is a cold load. Outside Vite: `handler(dir)` and `noStore` are plain Node middlewares (req, res, next),
// and `node round_receiver.mjs <dir> [--port <n>] [--serve <folder>]` serves a folder with the receiver on.
//
// Files, by the body's `kind` (names cleaned to letters, digits, dot and hyphen):
//   events -> <dir>/events/<loadedAt>_<round>_<browser>.json   one file per page load, overwritten by each send
//   frames -> <dir>/frames/<loadedAt>_<round>_<browser>.jsonl  one per page load: a head line, then each send's
//                                                             `lines` appended, one JSON object a line
//   taps   -> <dir>/taps/<time>_<round>_<level>_p<play>_<browser>.json
//   other  -> <dir>/<kind>/<time>_<round>_<browser>.json     (a kind with no name: `results`)
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMIT = 2_000_000;
const MAX_FILE = 50_000_000; // an appended frames file stops growing here (TOR-T01 fresh read: any Wi-Fi device can POST)
const clean = (s) => String(s ?? 'x').replace(/[^a-zA-Z0-9.-]/g, '_').slice(0, 40);
const stampOf = (iso) => clean(String(iso).replace(/[:.]/g, '-').slice(0, 19));

/** Where one body goes and how: { file, append, text }. */
export function place(dir, data, now = new Date()) {
  const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const kind = clean(data.kind ?? 'results');
  // A kind is a plain folder name: `..` (which `clean` keeps) would write one folder up (TOR-T01 fresh read).
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(kind)) throw new Error(`bad kind: ${kind}`);
  if (kind === 'frames') {
    const file = resolve(dir, 'frames', `${stampOf(data.loadedAt)}_${clean(data.round)}_${clean(data.browser)}.jsonl`);
    const head = existsSync(file) ? ''
      : JSON.stringify({ head: true, ...data.head, round: data.round, browser: data.browser, loadedAt: data.loadedAt }) + '\n';
    return { file, append: true, text: head + (data.lines ?? []).map((l) => JSON.stringify(l) + '\n').join('') };
  }
  const name = kind === 'taps'
    ? `${stamp}_${clean(data.round)}_${clean(data.level)}_p${clean(data.play)}_${clean(data.browser)}.json`
    : kind === 'events'
      ? `${stampOf(data.loadedAt)}_${clean(data.round)}_${clean(data.browser)}.json`
      : `${stamp}_${clean(data.round)}_${clean(data.browser)}.json`;
  return { file: resolve(dir, kind, name), append: false, text: JSON.stringify(data, null, 2) };
}

/** The receiver as a middleware: POST /__report with a JSON body. */
export function handler(dir) {
  return (req, res, next) => {
    if (req.method !== 'POST' || !req.url?.startsWith('/__report')) return next();
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > LIMIT) { res.statusCode = 413; res.end('too large'); req.destroy(); }
    });
    req.on('end', () => {
      try {
        const where = place(dir, JSON.parse(body));
        if (!where.file.startsWith(resolve(dir) + sep)) throw new Error('outside the receiver folder');
        if (where.append && existsSync(where.file) && statSync(where.file).size + where.text.length > MAX_FILE) {
          res.statusCode = 413; res.end('file full'); return;
        }
        mkdirSync(resolve(where.file, '..'), { recursive: true });
        (where.append ? appendFileSync : writeFileSync)(where.file, where.text);
        res.setHeader('content-type', 'text/plain');
        res.end(where.file.split(/[\\/]/).pop());
      } catch (e) {
        res.statusCode = 400;
        res.end(String(e));
      }
    });
  };
}

/** Every response no-store, so each load is a cold load. */
export function noStore(_req, res, next) {
  const set = res.setHeader.bind(res);
  res.setHeader = (name, value) =>
    (name.toLowerCase() === 'cache-control' || name.toLowerCase() === 'etag' ? res : set(name, value));
  set('Cache-Control', 'no-store');
  next();
}

/** The Vite plugin. dir: where the files land, relative to the Vite root's folder of the process. */
export function roundReceiver({ dir = 'docs/sessions' } = {}) {
  const target = resolve(dir);
  const use = (server) => { server.middlewares.use(noStore); server.middlewares.use(handler(target)); };
  return { name: 'kit-round-receiver', configureServer: use, configurePreviewServer: use };
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wasm': 'application/wasm' };

/** A plain server: the receiver, then the files of a folder. Gives the server (already listening). */
export function serve({ dir, folder, port = 0, host = '127.0.0.1' }) {
  const receive = handler(resolve(dir));
  const server = createServer((req, res) => noStore(req, res, () => receive(req, res, () => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([\\/]|\.\.)+/, '');
    let file = folder && join(resolve(folder), path);
    if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!file || !existsSync(file)) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    res.end(readFileSync(file));
  })));
  return new Promise((r) => server.listen(port, host, () => r(server)));
}

// Run as a script, also through a link such as ~/.claude/skills, whose path differs from the module's real one.
const real = (p) => { try { return realpathSync(p); } catch { return p; } };
if (process.argv[1] && real(fileURLToPath(import.meta.url)) === real(process.argv[1])) {
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const dir = args.find((a, i) => !a.startsWith('--') && !['--port', '--serve', '--host'].includes(args[i - 1]));
  if (!dir) {
    console.error('usage: node round_receiver.mjs <dir> [--port <n>] [--serve <folder>] [--host <address>]');
    process.exit(1);
  }
  const server = await serve({ dir, folder: flag('--serve'), port: Number(flag('--port') ?? 0), host: flag('--host') ?? '127.0.0.1' });
  console.log(`receiving at http://${server.address().address}:${server.address().port}/__report into ${resolve(dir)}`);
}

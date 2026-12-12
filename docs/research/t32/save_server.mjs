// Scratch: takes PNGs posted from the dev page (POST /save?name=x.png, body a data URL) into ./shots; stops after 20 min.
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), 'shots');
const srv = createServer((req, res) => {
  res.setHeader('access-control-allow-origin', 'http://localhost:5180');
  res.setHeader('access-control-allow-headers', 'content-type');
  if (req.method === 'OPTIONS') { res.end(); return; }
  const name = basename(new URL(req.url, 'http://x').searchParams.get('name') ?? 'x.png').replace(/[^\w.-]/g, '_');
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => { writeFileSync(join(dir, name), Buffer.from(body.replace(/^data:[^,]+,/, ''), 'base64')); res.end('ok'); });
});
srv.listen(5199, '127.0.0.1', () => console.log('save server on 5199'));
setTimeout(() => { console.log('time limit 20 min: stopping'); process.exit(0); }, 20 * 60 * 1000);

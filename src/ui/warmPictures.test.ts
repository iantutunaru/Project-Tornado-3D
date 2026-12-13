// The UI's pictures fetched early (warmPictures.ts, TOR-T28-Q5): the style sheets' url()s read whole, so no picture a
// screen draws is left to load when it opens. The page's own fetch is the play check's row. Run: npm test.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { cssUrls } from './warmPictures.ts';

test('cssUrls reads every form of url() and leaves out what is not a picture file', () => {
  const css = `.a { background: url(./kit/a.webp) center / contain; }
    .b { background: url("./kit/b.webp") left top, url( './kit/c.webp' ) right top, url(./kit/a.webp); }
    .c { border-image: url(./kit/d.png?v=2) 62 fill / 22px stretch; }
    @font-face { src: url(./fonts/x.woff) format('woff'); }
    .d { background-image: url(data:image/png;base64,iVBOR); } .e { background-image: url(blob:http://x/1); }`;
  assert.deepEqual(cssUrls(css), ['./kit/a.webp', './kit/b.webp', './kit/c.webp', './kit/d.png?v=2']);
});

test('every picture the game\'s style sheets name is read, and each is a file in the repo', () => {
  for (const sheet of ['./style.css', './meta.css', '../race/race.css']) {
    const at = new URL(sheet, import.meta.url);
    const text = readFileSync(at, 'utf8');
    const named = new Set(text.match(/[\w./-]+\.webp/g));
    assert.ok(named.size > 0, `${sheet} names no picture`);
    const read = cssUrls(text);
    assert.deepEqual(new Set(read), named, `${sheet}: the pictures read differ from those named`);
    for (const u of read) assert.ok(existsSync(new URL(u, at)), `${sheet}: ${u} is not a file`);
  }
});

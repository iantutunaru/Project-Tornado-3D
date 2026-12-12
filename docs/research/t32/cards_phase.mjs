// TOR-T32 chat 6 scratch: card pictures' cost at a level's load, per card (from the `card` marks) and, when the page's
// kindPictures.ts carries the scratch timing, per phase (setup+frame, render, readback, colour loop, rim+draw); the mark's
// total less the last phase is toDataURL. Usage: node cards_phase.mjs <port> <level> [secs] [extra-query]
import { run, sleep } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';
run({ limit: 300 }, async ({ open, args }) => {
  const [port, level, secs = '6', extra = ''] = args;
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&level=${level}&round=t32-c6card${extra}`);
  await page.waitForGame({ timeoutMs: 60000 });
  await sleep(Number(secs) * 1000);
  const ev = await page.evaluate('__game.events()');
  const ph = await page.evaluate('globalThis.__ph ?? []');
  const playable = ev.find((e) => e.name === 'playable')?.data?.ms ?? null;
  const cards = ev.filter((e) => e.name === 'mark' && /^card /.test(e.data?.what ?? '')).map((e) => Number(/, (\d+) ms/.exec(e.data.what)[1]));
  const pics = ev.filter((e) => e.name === 'mark' && /^picture /.test(e.data?.what ?? '')).map((e) => Number(/, (\d+) ms/.exec(e.data.what)[1]));
  console.log(JSON.stringify({ level, playable, cards, cardSum: cards.reduce((a, b) => a + b, 0), pics,
    ph: ph.map((p) => p.map((v, i) => Math.round(v - (p[i - 1] ?? 0)))) }));
});

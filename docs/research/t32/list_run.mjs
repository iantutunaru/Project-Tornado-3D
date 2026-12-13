// TOR-T32 chat 8: runs a round 3 list headless (no round=, so no files are sent) and logs each row: when it loaded,
// the played_stop event, stand_done, errors; ends when the page pauses with the list's last row, or at --limit.
// From the project root, on a preview server: node docs/research/t32/list_run.mjs <base url> <rows 3|3c> [--rows-max N] --limit <s>
import { run, sleep } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';

run({ limit: 3000, needsArgs: 2, usage: 'node list_run.mjs <base> <3|3c> [--rows-max N]' }, async ({ open, args }) => {
  const [base, rows] = args;
  const mi = args.indexOf('--rows-max');
  const rowsMax = mi >= 0 ? Number(args[mi + 1]) : Infinity;
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const errors = [];
  page.on('Runtime.exceptionThrown', (p) => errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text));
  page.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push(p.args.map((a) => a.value ?? a.description).join(' ')); });
  await page.send('Runtime.enable');
  const t0 = Date.now();
  await page.goto(`${base}/?rows=${rows}&seq=0&test&fresh&noclock`);
  let lastSearch = '';
  let rowStart = Date.now();
  let lastEvents = [];
  const out = [];
  const done = (search, events) => {
    const stop = events.find((e) => e.type === 'played_stop' || e.e === 'played_stop' || e.name === 'played_stop');
    const sd = events.some((e) => JSON.stringify(e).includes('stand_done'));
    out.push({ search, secs: +((Date.now() - rowStart) / 1000).toFixed(1), stop: stop ?? null, standDone: sd, errors: errors.splice(0) });
    console.log(JSON.stringify(out.at(-1)));
  };
  while (true) {
    await sleep(1000);
    let s;
    try {
      s = await page.evaluate(`(() => ({ search: location.search, paused: !!(window.__game && window.__game.state && window.__game.state().paused),
        events: window.__game && window.__game.events ? JSON.parse(JSON.stringify(window.__game.events().filter((e) => /played_stop|stand_done/.test(JSON.stringify(e))))) : [] }))()`);
    } catch { continue; } // between pages
    if (s.search !== lastSearch) {
      if (lastSearch) done(lastSearch, lastEvents);
      lastSearch = s.search; rowStart = Date.now(); lastEvents = [];
      if (out.length >= rowsMax) break;
    }
    if (s.events.length) lastEvents = s.events;
    if (s.paused && lastEvents.some((e) => JSON.stringify(e).includes('stand_done'))) { done(lastSearch, lastEvents); console.log('END paused, all rows done'); break; }
  }
  console.log(`TOTAL ${((Date.now() - t0) / 1000).toFixed(0)} s, rows ${out.length}`);
  return 0;
});

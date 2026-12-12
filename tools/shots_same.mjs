// Whether two folders of staged shots (tools/stage_shots.mjs) show the same picture (TOR-T35): for each PNG name in
// both, the pixels that differ by more than 8 of 255 on any channel (the browser-game-kit skill's shot_diff.mjs rule),
// counted outside a box left out, against a bound as a share of the pixels counted. The box is the saucer and its beam,
// which animate while the game is paused and come from code, not from the bundle a pack changes (TOR-T35 chat 1: two
// shots of one build differ there by up to 0.25% of the frame). Needs the browser-game-kit skill on this PC.
//
// Usage: node tools/shots_same.mjs <before folder> <after folder> [--skip x0,y0,x1,y1] [--max-share 0.005]
//   default box 280,540,500,800 (the saucer at the centre of a 780 by 1386 shot, the largest step), share 0.5%.
// Exit 0 and "SAME ..." when every shot is within the bound; exit 1 with one line per shot over it or in one folder only.
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { readPng } = await import(pathToFileURL(join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/png.mjs')).href);

/** Pixels over 8 outside the box, and how many were counted. */
export function differing(a, b, skip) {
  if (a.width !== b.width || a.height !== b.height) throw new Error(`sizes differ: ${a.width}x${a.height} and ${b.width}x${b.height}`);
  let over = 0;
  let counted = 0;
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      if (x >= skip[0] && x < skip[2] && y >= skip[1] && y < skip[3]) continue;
      const i = (y * a.width + x) * 3;
      counted++;
      if (Math.max(Math.abs(a.rgb[i] - b.rgb[i]), Math.abs(a.rgb[i + 1] - b.rgb[i + 1]), Math.abs(a.rgb[i + 2] - b.rgb[i + 2])) > 8) over++;
    }
  }
  return { over, counted };
}

function main(argv) {
  const opt = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
  const [before, after] = argv.filter((a, i) => !a.startsWith('--') && !['--skip', '--max-share'].includes(argv[i - 1]));
  if (!before || !after) { console.log('usage: node tools/shots_same.mjs <before folder> <after folder> [--skip x0,y0,x1,y1] [--max-share 0.005]'); return 1; }
  const skip = opt('--skip', '280,540,500,800').split(',').map(Number);
  const share = Number(opt('--max-share', '0.005'));
  const shots = (dir) => readdirSync(dir).filter((f) => /\.png$/.test(f) && !f.startsWith('diff_'));
  const names = shots(before).filter((f) => shots(after).includes(f));
  const alone = [...shots(before), ...shots(after)].filter((f) => !names.includes(f));
  if (!names.length) { console.log(`no PNG in both ${before} and ${after}`); return 1; }
  let bad = 0;
  // A shot in one folder only is a view that did not stage: a miss, never left out quietly.
  for (const f of new Set(alone)) { bad++; console.log(`ALONE ${f}: in one folder only`); }
  for (const f of names) {
    const { over, counted } = differing(readPng(join(before, f)), readPng(join(after, f)), skip);
    const ok = over <= share * counted;
    if (!ok) bad++;
    console.log(`${ok ? 'same' : 'OVER'} ${f}: ${over} of ${counted} px differ by more than 8 (${(100 * over / counted).toFixed(2)}%, bound ${(100 * share).toFixed(2)}%)`);
  }
  console.log(bad ? `DIFFERENT: ${bad} misses over ${names.length} shots compared` : `SAME: ${names.length} shots within ${(100 * share).toFixed(2)}% outside (${skip.join(', ')})`);
  return bad ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));

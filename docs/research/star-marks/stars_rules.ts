// TOR-T37 research: candidate star rules on the measured win times (win_times.ts).
// For each level and each clock (row clock + 2 s per time upgrade, 0 to 5), each rule's 3- and 2-star marks (seconds
// played), how long the star row shows 3, 2 and 1 stars, and the share of the bots' wins inside that clock at 3/2/1.
// Run: node stars_rules.ts <projectRoot> <set: exp|none> <wt files...>
const [root, set, ...files] = process.argv.slice(2);
const u = (p: string) => `file:///${root}/${p}`;
const { LEVELS } = await import(u('src/sim/levels.ts'));
const { STAR_TIMES } = await import(u('src/meta/starTimes.ts'));
const { expectedUpgrades } = await import(u('src/meta/economy.ts'));
const { quantile } = await import(u('tools/bands.ts'));
const { readFileSync } = await import('node:fs');
const data: any = Object.assign({}, ...files.map((f) => JSON.parse(readFileSync(f, 'utf8'))));

type Marks = { three: number; two: number };
const RULES: Record<string, (c: number, e: number, s: Marks, mid: number[]) => Marks> = {
  today: (_c, _e, s) => s,
  A_left: (c, e, s) => ({ three: s.three + c - e, two: s.two + c - e }),
  C_fixed: (c, _e, s) => ({ three: Math.min(s.three, c - 3), two: Math.min(s.two, c - 2) }),
  C_prop: (c, e, s) => ({ three: Math.min(s.three, (s.three * c) / e), two: Math.min(s.two, (s.two * c) / e) }),
  C_share: (c, e, s, mid) => {
    if (c >= e) return s;
    // The same share of the middle bot's wins as on the expected clock gets 3 (and 2 or more) stars.
    const winsE = mid.filter((t) => t >= 0 && t <= e).sort((a, b) => a - b);
    const winsC = mid.filter((t) => t >= 0 && t <= c).sort((a, b) => a - b);
    const sh3 = winsE.filter((t) => t <= s.three).length / winsE.length;
    const sh2 = winsE.filter((t) => t <= s.two).length / winsE.length;
    if (!winsC.length) return { three: Math.min(s.three, c), two: Math.min(s.two, c) };
    return { three: Math.min(s.three, quantile(winsC, sh3)), two: Math.min(s.two, quantile(winsC, sh2)) };
  },
  // The share rule, but the 2-star and 1-star spans each keep at least 10% of the player's clock.
  C_shareF: (c, e, s, mid) => {
    const m = RULES.C_share(c, e, s, mid);
    if (c >= e) return m;
    const two = Math.min(m.two, c * 0.9);
    return { three: Math.min(m.three, two - c * 0.1), two };
  },
};

const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : NaN);
function shares(times: number[], c: number, m: Marks) {
  const w = times.filter((t) => t >= 0 && t <= c);
  const s3 = w.filter((t) => t <= m.three).length;
  const s2 = w.filter((t) => t > m.three && t <= m.two).length;
  return { win: pct(w.length, times.length), s3: pct(s3, w.length), s2: pct(s2, w.length), s1: pct(w.length - s3 - s2, w.length) };
}

const f1 = (x: number) => x.toFixed(1).padStart(5);
const agg: Record<string, { n: number; s3: number; s2: number; s1: number; l3: number; l2: number; l1: number; ln: number; w3: number; w2: number; w1: number; minW: number; dead: number }> = {};
agg['DESIGN'] = { n: 0, s3: 0, s2: 0, s1: 0, l3: 0, l2: 0, l1: 0, ln: 0, w3: 0, w2: 0, w1: 0, minW: 99, dead: 0 };
for (const r of Object.keys(RULES)) agg[r] = { n: 0, s3: 0, s2: 0, s1: 0, l3: 0, l2: 0, l1: 0, ln: 0, w3: 0, w2: 0, w1: 0, minW: 99, dead: 0 };

console.log(`set=${set}; per cell: marks 3*/2* (s played) | row shows 3/2/1 stars for (s of clock) | mid bot's wins at 3/2/1 % (its win %)`);
for (const row of LEVELS) {
  const d = data[row.id]?.[set];
  if (!d) continue;
  const e = row.clock + 2 * expectedUpgrades(row.id).time;
  const s: Marks = STAR_TIMES[row.id - 1];
  const fitP90 = quantile([...d.mid].map((t: number) => (t < 0 ? Infinity : t)).sort((a: number, b: number) => a - b), 0.9);
  console.log(`\nlevel ${row.id}: row clock ${row.clock}, expected clock ${e}, table 3*/2* ${s.three}/${s.two}, this set's mid p90 ${fitP90.toFixed(2)}`);
  for (let t = 0; t <= 5; t++) {
    const c = row.clock + 2 * t;
    if (c > e) continue; // the C rules change nothing above the expected clock
    const line: string[] = [];
    for (const [name, rule] of Object.entries(RULES)) {
      const m = rule(c, e, s, d.mid);
      const m3 = Math.max(0, Math.min(m.three, c)), m2 = Math.max(m3, Math.min(m.two, c));
      const sh = shares(d.mid, c, { three: m3, two: m2 });
      line.push(`${name.padEnd(7)} ${f1(m3)}/${f1(m2)} | ${f1(m3)} ${f1(m2 - m3)} ${f1(c - m2)} | ${sh.s3}/${sh.s2}/${sh.s1} (${sh.win})`);
      const key = c === e && name === 'today' ? 'DESIGN' : name;
      if ((c < e || key === 'DESIGN') && Number.isFinite(sh.s3)) {
        const a = agg[key];
        const lo = shares(d.low, c, { three: m3, two: m2 });
        if (Number.isFinite(lo.s3)) { a.ln++; a.l3 += lo.s3; a.l2 += lo.s2; a.l1 += lo.s1; }
        a.n++; a.s3 += sh.s3; a.s2 += sh.s2; a.s1 += sh.s1; a.w3 += m3 / c; a.w2 += (m2 - m3) / c; a.w1 += (c - m2) / c;
        a.minW = Math.min(a.minW, m2 - m3, c - m2);
        if (sh.s1 === 0 || sh.s3 === 100) a.dead++;
      }
    }
    console.log(`  time ${t} (clock ${c}${c === e ? ', expected' : ''}):\n    ${line.join('\n    ')}`);
  }
}
console.log(`\nCells with a clock shorter than expected (${agg.today.n}); DESIGN = the table on the expected clock (${agg.DESIGN.n} levels); mean over cells:`);
console.log('rule     | low bot wins at 3/2/1 % | mid wins at 3/2/1 % | row share of the clock at 3/2/1 % | shortest 2- or 1-star span, s | cells where every win is 3* or none is 1*');
for (const [name, a] of Object.entries(agg)) {
  console.log(`${name.padEnd(8)} | ${(a.l3 / a.ln).toFixed(0)}/${(a.l2 / a.ln).toFixed(0)}/${(a.l1 / a.ln).toFixed(0)} | ${(a.s3 / a.n).toFixed(0)}/${(a.s2 / a.n).toFixed(0)}/${(a.s1 / a.n).toFixed(0)} | ${((100 * a.w3) / a.n).toFixed(0)}/${((100 * a.w2) / a.n).toFixed(0)}/${((100 * a.w1) / a.n).toFixed(0)} | ${a.minW.toFixed(1)} | ${a.dead}`);
}

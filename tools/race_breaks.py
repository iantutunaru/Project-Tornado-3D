# TOR-T05's fail cases (Done when 1 and 2): each race rule broken on a copy of src/race/ in a temp folder; the named
# test must fail there. Exit 1 when a broken rule passes its tests (a hole in the tests) or its text is not found.
# Usage: python tools/race_breaks.py   (from the repo's root)
import os, shutil, subprocess, sys, tempfile

repo = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()
src = os.path.join(repo, 'src', 'race')
base = tempfile.mkdtemp(prefix='race-breaks-')

M = [
 # (name, file, old, new, test file, substring of the test that must fail)
 ('opens on the next level', 'race.ts', 'openRace(s.race + 1, level + 1, now, arm)', 'openRace(s.race + 1, level, now, arm)', 'race.test.ts', 'the race opens on the first level win'),
 ('opening win counted', 'race.ts', 'endsAt: now + RACE.windowMs, startLevel: lvl, player: 0,', 'endsAt: now + RACE.windowMs, startLevel: lvl, player: 1,', 'race.test.ts', 'the race opens on the first level win'),
 ('turns only on wins', 'race.ts', 'if (player < RACE.winsToFinish) {', 'if (won && player < RACE.winsToFinish) {', 'race.test.ts', 'every finished level'),
 ('seed not advanced', 'race.ts', '      r.seed = d.next;\n', '', 'race.test.ts', 'every finished level'),
 ('win does not step', 'race.ts', 'const player = s.player + (won ? 1 : 0);', 'const player = s.player + (won ? 0 : 0);', 'race.test.ts', 'a won level steps the player forward'),
 ('rival on the player\'s level', 'race.ts', 'chance(table, s.arm, r.level)', 'chance(table, s.arm, level)', 'race.test.ts', 'each rival climbs its own ladder'),
 ('5 does not end', 'race.ts', 'rivals.some((r) => r.wins >= RACE.winsToFinish)', 'rivals.some((r) => r.wins > RACE.winsToFinish)', 'race.test.ts', 'the first to 5 ends the race'),
 ('ties to rivals', 'race.ts', 'filter((r) => r.wins > s.player)', 'filter((r) => r.wins >= s.player)', 'race.test.ts', 'ties go to the player'),
 ('rivals turn after the player\'s 5th', 'race.ts', 'if (player < RACE.winsToFinish) {', 'if (true) {', 'race.test.ts', 'ties go to the player'),
 ('late level counts', 'race.ts', '  if (now >= s.endsAt) {\n    const t = timeUp(s, now, prizes);\n    if (t.state.status !== \'waiting\') return t;\n    const w = levelEnded(t.state, level, won, now, table, prizes, arm);\n    return { state: w.state, events: [...t.events, ...w.events] };\n  }\n  const player', '  const player', 'race.test.ts', 'the window\'s end ends the race'),
 ('expire a tick late', 'race.ts', "if (s.status !== 'running' || now < s.endsAt) return { state: s, events: [] };", "if (s.status !== 'running' || now <= s.endsAt) return { state: s, events: [] };", 'race.test.ts', 'the window\'s end ends the race'),
 ('4th paid', 'race.ts', 'p <= 3 ?', 'p <= 4 ?', 'race.test.ts', 'the results give the place'),
 ('prize not handed over', 'race.ts', 'const prize = s.paid ? 0 : (s.result?.prize ?? 0);', 'const prize = 0;', 'race.test.ts', 'one tap pays the prize once'),
 ('running race collected', 'race.ts', "if (s.status !== 'ended') return { state: s, prize: 0, events: [] };", '', 'race.test.ts', 'one tap pays the prize once'),
 ('next race at the tap', 'race.ts', 'return { state: waitingState(s.arm, s.race), prize, events };', 'return { state: openRace(s.race + 1, 1, 0, s.arm), prize, events };', 'race.test.ts', 'one tap pays the prize once'),
 ('race number restarts', 'race.ts', 'openRace(s.race + 1, level + 1, now, arm)', 'openRace(1, level + 1, now, arm)', 'race.test.ts', 'one tap pays the prize once'),
 ('no-play race paid', 'race.ts', '  if (s.finished === 0) return lapse(s);\n', '', 'race.test.ts', 'finished no level lapses'),
 ('lapse eats the level', 'race.ts', "if (t.state.status !== 'waiting') return t;", 'return t;', 'race.test.ts', 'finished no level lapses'),
 ('B at A\'s pace', 'race.ts', 'pace: { A: 0, B: 0.5 }', 'pace: { A: 0, B: 0 }', 'race.test.ts', 'the arm sets the pace'),
 ('visit arm used', 'race.ts', 'chance(table, s.arm, r.level)', 'chance(table, arm, r.level)', 'race.test.ts', 'the arm sets the pace'),
 ('last row not repeated', 'race.ts', 'Math.min(Math.max(1, Math.floor(level)), n) - 1', 'Math.max(1, Math.floor(level)) - 1', 'race.test.ts', 'the arm sets the pace'),
 ('save not loaded', 'race.ts', 'this.s = parseState(host.store.load()) ?? waitingState(host.arm);', 'this.s = waitingState(host.arm);', 'race.test.ts', 'the state survives a save and a load'),
 ('broken save taken', 'race.ts', "    if (![s.race, s.openedAt, s.endsAt, s.startLevel, s.player, s.finished].every(isNum) || !Array.isArray(s.rivals)) return null;\n", '', 'race.test.ts', 'the state survives a save and a load'),
 ('tick does nothing', 'race.ts', "  tick(): void {\n", "  tick(): void {\n    return;\n", 'race.test.ts', 'shows its results on the next visit'),
 ('host prizes dropped', 'race.ts', 'this.notRunning() ? [] : this.host.prizes()', '[]', 'race.test.ts', 'pays its place\'s prize'),
 ('events not logged', 'race.ts', '    for (const e of events) this.host.log(e.name, e.data);\n', '', 'race.test.ts', 'every race event goes to the host'),
 ('wrong arm on events', 'race.ts', "return { name: 'race_start', data: { race: s.race, raceArm: s.arm,", "return { name: 'race_start', data: { race: s.race, raceArm: 'A',", 'race.test.ts', 'every race event goes to the host'),
 ('a Three.js import', 'race.ts', "import { draw, mixSeed } from './rng.ts';", "import { draw, mixSeed } from './rng.ts';\nimport * as THREE from 'three';", 'race_imports.test.ts', 'the race imports nothing outside'),
 ('an import from src/sim/', 'race.ts', "import { draw, mixSeed } from './rng.ts';", "import { draw, mixSeed } from './rng.ts';\nimport { Sim } from '../sim/sim.ts';", 'race_imports.test.ts', 'the race imports nothing outside'),
]

bad = 0
for i, (name, f, old, new, tf, want) in enumerate(M):
    d = os.path.join(base, f'm{i:02d}', 'race')
    shutil.copytree(src, d)
    p = os.path.join(d, f)
    s = open(p, encoding='utf-8', newline='').read()
    if s.count(old) != 1:
        print(f'SETUP  {name}: the text to break is found {s.count(old)} times'); bad += 1; continue
    open(p, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
    r = subprocess.run(['node', '--test', os.path.join(d, tf)], capture_output=True, text=True, encoding='utf-8')
    failed = [l for l in r.stdout.splitlines() if l.lstrip().startswith('✖')]
    hit = any(want in l for l in failed)
    print(f"{'FAILS ' if hit else 'MISSED'} {name}: {len(failed)} failing lines; wanted '{want}'")
    if not hit:
        bad += 1
        print(r.stdout[-1500:])
shutil.rmtree(base, ignore_errors=True)
print('every broken rule failed its test' if not bad else f'{bad} broken rules not caught')
sys.exit(1 if bad else 0)

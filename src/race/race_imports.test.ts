// The race imports nothing outside src/race/ (criterion 19; rules.md section 7; TOR-T05 Done when 2): not the 3D
// code, not Three.js, not the sim, so a second game can host it. Test files may also use Node's own modules.
// The check proves itself on every run: a scratch folder with a Three.js import and an import from src/sim/ must fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PATTERNS = [
  /\b(?:import|export)\s+(?:type\s+)?[^'";]*?\bfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\s*['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.(ts|js|mjs)$/.test(e.name) ? [join(dir, e.name)] : []);
}

/** Every import in the folder that reaches outside it, as "file: specifier". */
export function foreignImports(root: string): string[] {
  const bad: string[] = [];
  for (const f of files(root)) {
    const src = readFileSync(f, 'utf8');
    const isTest = f.endsWith('.test.ts');
    for (const re of PATTERNS) {
      for (const m of src.matchAll(re)) {
        const spec = m[1];
        if (isTest && spec.startsWith('node:')) continue;
        const inside = spec.startsWith('.') && (resolve(dirname(f), spec) + sep).startsWith(resolve(root) + sep);
        if (!inside) bad.push(`${relative(root, f)}: ${spec}`);
      }
    }
  }
  return bad;
}

test('the race imports nothing outside src/race/', () => {
  assert.deepEqual(foreignImports(HERE), []);
});

test('the check catches a Three.js import, an import from src/sim/ and a type import, and passes a clean folder', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'race-imports-'));
  try {
    const root = join(tmp, 'race');
    mkdirSync(join(root, 'screens'), { recursive: true });
    // The fixtures are built with q so this file's own scan does not read them as imports.
    const q = "'";
    writeFileSync(join(root, 'ok.ts'), `import { draw } from ${q}./rng.ts${q};\nexport * from ${q}./screens/strip.ts${q};\n`);
    writeFileSync(join(root, 'screens', 'strip.ts'), `import { x } from ${q}../ok.ts${q};\n`);
    assert.deepEqual(foreignImports(root), [], 'a clean folder passes');
    writeFileSync(join(root, 'three.ts'), `import * as THREE from ${q}three${q};\n`);
    writeFileSync(join(root, 'sim.ts'), `import {\n  Sim,\n} from ${q}../sim/sim.ts${q};\n`);
    writeFileSync(join(root, 'kinds.ts'), `import type { Kind } from ${q}../sim/kinds.ts${q};\nconst m = await import(${q}../view/scene.ts${q});\n`);
    writeFileSync(join(root, 'node.ts'), `import { readFileSync } from ${q}node:fs${q};\n`);
    assert.deepEqual(foreignImports(root).sort(), [
      'kinds.ts: ../sim/kinds.ts', 'kinds.ts: ../view/scene.ts', 'node.ts: node:fs', 'sim.ts: ../sim/sim.ts', 'three.ts: three',
    ]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

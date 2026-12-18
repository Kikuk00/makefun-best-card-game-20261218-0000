// TIDEHAND — make.fun best-card-game entry hand-in program (Node 22, stdlib only).
// The game itself is the static site under game/ (index.html + ES modules + CSS,
// no library, no network). This program copies game/ and screenshots/ beside this
// file into /output (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader)
// and writes /output/dossier.json with buildDossier from the vendored kit library,
// under the same caps the sealed gate scorer applies.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate scorer's caps: dossier text budget, at most 4 screenshots of 256 KiB,
// game/ entry and byte budgets, and the per-path byte limit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('TIDEHAND: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('TIDEHAND: no dossier.json written:', err.message);
  process.exitCode = 1;
}

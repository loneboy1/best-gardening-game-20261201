// BLOOM BATTLE — the entrypoint the grader runs (Node 22, standard library only).
// It hands the game in: copy this directory's game/ and screenshots/ to the
// output directory and write /output/dossier.json with the vendored make.fun
// library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: more than 4 screenshots or one over 256 KiB, more than
// 993 files in game/ or 48 MiB of game files in all, or a path under game/ over
// 1000 bytes, is refused — so check the same limits here and say why.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out).join('\n'));
  process.exitCode = 1;
}

function listProblems(root: string): string[] {
  const problems: string[] = [];
  const shots = join(root, 'screenshots');
  if (existsSync(shots)) {
    for (const f of readdirSync(shots)) {
      const p = join(shots, f);
      if (!lstatSync(p).isFile()) problems.push(`${f}: not a file`);
      else if (statSync(p).size > caps.screenshots.max_bytes) problems.push(`${f}: over 256 KiB`);
    }
    if (readdirSync(shots).length > caps.screenshots.max) problems.push('more than 4 screenshots');
  } else {
    problems.push('no screenshots/ directory');
  }
  return problems;
}

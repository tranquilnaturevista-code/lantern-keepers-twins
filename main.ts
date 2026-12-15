// The Lantern Keeper's Twins — hand-in program.
//
// The game is the static site in game/ beside this file: three
// hand-painted pictures (harbour, market lane, clocktower garden),
// each painted procedurally on canvas together with a twin that
// differs in 8, 9 and 10 places. Click either panel where they
// differ; golden rings mark the finds, wrong clicks cost time, and
// the keeper's lantern hints when you are stuck. No library, no
// build step, no network request — it plays offline in a browser.
//
// This program (Node 22, standard library only) hands that site in:
// it copies game/ and screenshots/ into the output directory and
// writes dossier.json there with buildDossier from the vendored
// make.fun library in vendor/, exactly as shipped. The copy is a
// plain recursive file copy and the dossier builder is
// deterministic, so two runs produce byte-identical output.
//
//   node serve.ts        play locally at http://localhost:8125
//   node main.ts         hand in (writes /output)
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//                        hand in locally, to read any refusal first
//
// Screenshots: 3 or 4 PNG/JPEG files in screenshots/; the first by
// name is the cover. Ours are real renders of the game's own ?shot=
// scenes (see shots.json and game/src/main.js).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

// Paths are anchored to this file, not the caller's working
// directory, so the grader can invoke main.ts from anywhere.
const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses exactly what
// the grader would: dossier text 160 KiB, at most 4 screenshots of
// 256 KiB, game/ at most 993 entries and 48 MiB, paths <= 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const source = join(repoDir, name);
  if (existsSync(source)) {
    cpSync(source, join(outputDir, name), { recursive: true });
  }
}

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(
  `main.ts: dossier.json written (${Buffer.byteLength(dossier)} bytes) `
  + `with game/ and screenshots/ in ${outputDir}`,
);

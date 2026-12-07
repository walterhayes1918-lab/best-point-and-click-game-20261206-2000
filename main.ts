// main.ts — entry program for "The Clockmaker's Attic".
// Node 22, no dependencies, node built-ins only.
// Copies game/ and screenshots/ into the output dir and writes dossier.json
// from buildDossier (vendor/makefun-game.ts).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const repoRoot = new URL('.', import.meta.url).pathname;

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function copyTree(src, dest) {
  const entries = readdirSync(src);
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    const st = statSync(srcPath);
    if (st.isDirectory()) {
      mkdirSync(destPath, { recursive: true });
      copyTree(srcPath, destPath);
    } else {
      cpSync(srcPath, destPath);
      console.log(`copied ${srcPath} -> ${destPath} (${st.size} bytes)`);
    }
  }
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir)) fail(`game/ directory is missing at ${gameDir}`);
if (!existsSync(shotsDir)) fail(`screenshots/ directory is missing at ${shotsDir}`);

// Safety: never let the output dir live inside the repo — copying game/ into
// itself would recurse and the clear step could delete source files.
const resolvedOut = resolve(outDir);
const resolvedRoot = resolve(repoRoot);
if (resolvedOut === resolvedRoot || resolvedOut.startsWith(resolvedRoot + '/')) {
  fail(`output dir ${resolvedOut} is inside the repo root ${resolvedRoot}; pick a dir outside the repo`);
}

// Clear ONLY the entries inside the output dir; never remove the dir itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

copyTree(gameDir, join(outDir, 'game'));
copyTree(shotsDir, join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json: ${dossier.length} bytes`);

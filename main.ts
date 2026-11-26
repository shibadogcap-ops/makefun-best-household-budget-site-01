// Hand-in entrypoint for the Kakeibo Ledger kit.
//
// What this file does, in plain terms:
//   1. Works out where it lives on disk (from import.meta.url).
//   2. Finds the output folder — MAKEFUN_OUTPUT_DIR if set, else /output.
//   3. Copies the site (app/) and the screenshots/ next to this file into it.
//   4. Asks the vendored makefun library to describe the result and writes
//      dossier.json, which is what the judge reads.
//
// Only Node's standard library is used, and vendor/makefun-frontend.ts is
// left untouched so the dossier stays byte-identical to the scorer's own.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Absolute path of the directory this script sits in.
const scriptDir = dirname(fileURLToPath(import.meta.url));

// Where the finished hand-in goes. /output inside the grader; anywhere we
// like when testing locally via MAKEFUN_OUTPUT_DIR.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Recursively copy a directory tree, creating the target as needed. */
function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dst, entry);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

/** Copy a directory if it exists at all; quietly skip it otherwise. */
function copyDirIfPresent(src: string, dst: string): void {
  if (existsSync(src)) copyTree(src, dst);
}

function main(): void {
  mkdirSync(outDir, { recursive: true });

  copyTree(join(scriptDir, 'app'), join(outDir, 'app'));
  copyDirIfPresent(join(scriptDir, 'screenshots'), join(outDir, 'screenshots'));

  // Caps mirror the scorer's gate: 4 screenshots of at most 256 KiB each,
  // and at most 993 files / 16 MiB inside app/.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(`Handed in: app/ and screenshots/ copied to ${outDir}; dossier.json written.`);
}

main();

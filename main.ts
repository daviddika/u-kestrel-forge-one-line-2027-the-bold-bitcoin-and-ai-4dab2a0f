// One-line 2027 Bitcoin + AI call — emits the prediction as entry.txt.
//
// The program is deliberately boring: it loads the prediction from the
// entry.txt sitting next to this file, checks it against the bounty gate,
// and copies it to the grader's output directory. Nothing is generated,
// fetched, or randomised here; the words live in entry.txt, not in code.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The bounty gate: a single non-blank line of 1 to 180 characters.
const SHORTEST = 1;
const LONGEST = 180;
const DEFAULT_OUT_DIR = "/output";
const OUT_NAME = "entry.txt";

// Print a failure to stderr and stop with a non-zero status so the
// grader can tell a bad entry apart from a good one.
function abort(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Count characters the way a reader would: one code point per character,
// so the em dash in the prediction counts as one, not three bytes.
function charCount(text: string): number {
  return [...text].length;
}

function main(): void {
  // Find entry.txt relative to this file, wherever the repo is checked out.
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "entry.txt");

  let raw: string;
  try {
    raw = readFileSync(sourcePath, "utf8");
  } catch {
    abort(`could not read ${sourcePath} — the prediction file is missing`);
  }

  const line = raw!.trim();

  if (line.length === 0) {
    abort("entry is blank — entry.txt must hold one non-blank line");
  }
  if (line.includes("\n") || line.includes("\r")) {
    abort("entry must be exactly one line — no embedded newline or carriage return");
  }
  const size = charCount(line);
  if (size < SHORTEST || size > LONGEST) {
    abort(
      `entry is ${size} characters — it must be between ${SHORTEST} and ${LONGEST} characters`,
    );
  }

  // The grader sets MAKEFUN_OUTPUT_DIR; fall back to /output otherwise.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUT_DIR;
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, OUT_NAME);
  writeFileSync(target, line, "utf8");
  chmodSync(target, 0o644);

  console.log(`wrote ${size} characters`);
}

main();

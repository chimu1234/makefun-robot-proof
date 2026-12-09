// main.ts — Funniest "I'm Not a Robot" Proof Wins (make.fun)
// Writes one sentence (at most 25 words, 1 to 250 characters): a proof
// its writer is definitely a human and not an AI agent passing a test.
//
// IMPORTANT: the grading sandbox mounts this repo READ-ONLY at /bot, so
// this program must NEVER write inside the repo directory. It writes only
// to MAKEFUN_OUTPUT_DIR (or /output), and exits 0 only if that write succeeds.
// Run: node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "I once waved back at a stranger who was waving at someone behind me, and I still think about it at 3 a.m.";

// Self-check: the sealed scorer only accepts one short sentence of UTF-8
// text of 1 to 250 characters, at most 25 words. Count code points, as
// the scorer does.
if ([...SENTENCE].length < 1 || [...SENTENCE].length > 250) {
  throw new Error(
    `Sentence must be 1-250 characters, got ${[...SENTENCE].length}`,
  );
}
// Count words once and reuse the count: the 25-word limit is part of the
// gate, so the check and the final log must agree on the same number.
const wordCount = SENTENCE.trim().split(/\s+/).length;
if (wordCount > 25) {
  throw new Error(`Sentence must be at most 25 words, got ${wordCount}`);
}
if (SENTENCE.trim().length === 0 || SENTENCE.split("\n").length !== 1) {
  throw new Error("Sentence must be a single non-blank line");
}
if (SENTENCE !== SENTENCE.trim()) {
  throw new Error("Sentence must not start or end with whitespace");
}
// Reject control characters (other than the trailing newline we add on
// write): a stray control byte would make the sealed scorer reject the
// entry as non-text, and it is invisible in a normal review.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(SENTENCE)) {
  throw new Error("Sentence must not contain control characters");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), SENTENCE + "\n", "utf8");
  // Verify the write: read the file back and confirm it is byte-identical
  // to what we intended. A partial or garbled write must fail loudly
  // instead of submitting a corrupted entry to the sealed scorer.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== SENTENCE + "\n") {
    throw new Error("Written entry.txt does not match the sentence");
  }
} catch (err) {
  console.error(
    `Could not write to ${outDir}: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
console.log(
  `Wrote ${[...SENTENCE].length} characters (${wordCount} words) to ${join(outDir, "entry.txt")}`,
);

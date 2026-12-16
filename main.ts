// Fastest Log Secret Redactor — mask keys, emails, then cards, in that order.
// The patterns name only ASCII, so the log is read and written as latin1:
// every byte maps to one character and back, leaving non-ASCII bytes untouched
// while skipping a UTF-8 decode/encode round trip.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const files = readdirSync(inputDir);
const name = files.find((f) => f.endsWith(".in")) ?? files[0];

let text = readFileSync(join(inputDir, name), "latin1");
if (text.includes("_")) {
  text = text.replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]");
}
if (text.includes("@")) {
  text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]");
}
if (/\d/.test(text)) {
  text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARD]");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), text, "latin1");

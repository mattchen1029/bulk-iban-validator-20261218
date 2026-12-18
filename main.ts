// Bulk IBAN checksum validator: one pass over the input bytes.
//
// Per line, spaces are skipped and a-z upper-cased on the fly.  The first
// four significant characters are held back (they move to the end for the
// mod-97 check) while the rest is folded into a running remainder that is
// reduced whenever it grows past 10^7, so no BigInt is ever needed.
// Answers are prebuilt strings, pushed by reference and joined once.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);

// Prebuilt answer lines for every country-code pair.
const VALID = new Array(676);
const INVALID = new Array(676);
for (let a = 0; a < 26; a++) {
  for (let b = 0; b < 26; b++) {
    const cc = String.fromCharCode(65 + a, 65 + b);
    VALID[a * 26 + b] = cc + " VALID\n";
    INVALID[a * 26 + b] = cc + " INVALID\n";
  }
}
const XX_INVALID = "XX INVALID\n";

const out = [];

// Per-line state, reset at each LF.
let len = 0;        // significant (non-space) characters seen
let ok = true;      // pattern still matches ^[A-Z]{2}\d{2}[A-Z0-9]+$
let ccIndex = -1;   // a*26+b once BOTH leading letters are known, else -1
let ccFirst = 0;    // first leading letter alone (0..25), held until then
let first0 = 0;     // first two letters as 10..35, for the moved tail
let first1 = 0;
let check0 = 0;     // check digits, likewise
let check1 = 0;
let rem = 0;        // running value of the body (chars from position 4)

function finishLine() {
  if (ccIndex < 0 || !ok || len < 15 || len > 34) {
    out.push(ccIndex < 0 ? XX_INVALID : INVALID[ccIndex]);
    return;
  }
  // Fold the first four characters in at the end: CC then check digits.
  let r = rem;
  r = (r * 100 + first0) % 97;
  r = (r * 100 + first1) % 97;
  r = (r * 10 + check0) % 97;
  r = (r * 10 + check1) % 97;
  out.push(r === 1 ? VALID[ccIndex] : INVALID[ccIndex]);
}

for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  if (c === 10) { // LF: end of line
    finishLine();
    len = 0; ok = true; ccIndex = -1; rem = 0;
    continue;
  }
  if (c === 32) continue; // spaces are stripped
  const pos = len++;
  if (!ok) continue; // already invalid: only the line end matters now
  if (pos < 2) {
    // Leading letters must be ASCII A-Z (after upper-casing a-z).
    let v = c;
    if (v >= 97 && v <= 122) v -= 32;
    if (v < 65 || v > 90) { ok = false; continue; }
    if (pos === 0) {
      first0 = v - 55; // A=10 .. Z=35
      ccFirst = v - 65;
    } else {
      first1 = v - 55;
      ccIndex = ccFirst * 26 + (v - 65);
    }
  } else if (pos < 4) {
    if (c < 48 || c > 57) { ok = false; continue; }
    if (pos === 2) check0 = c - 48; else check1 = c - 48;
  } else if (c >= 48 && c <= 57) {
    rem = rem * 10 + (c - 48);
    if (rem > 10000000) rem %= 97;
  } else {
    let v = c;
    if (v >= 97 && v <= 122) v -= 32;
    if (v < 65 || v > 90) { ok = false; continue; }
    rem = rem * 100 + (v - 55);
    if (rem > 10000000) rem %= 97;
  }
}
// A final line without a trailing LF still gets its answer; a trailing LF
// starts no further line, and an empty file has no lines at all.
if (buf.length > 0 && buf[buf.length - 1] !== 10) finishLine();

mkdirSync(outDir, { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(outDir + "/" + outName, out.join(""));

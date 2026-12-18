[![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![make.fun rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/mattchen1029/bulk-iban-validator-20261218/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![make.fun reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/mattchen1029/bulk-iban-validator-20261218/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

`main.ts` (Node.js 22, standard library only, plain JavaScript) reads candidate IBANs, one per line, from `/input/<id>.in` and writes `<CC> VALID` / `<CC> INVALID` (or `XX INVALID` when fewer than two leading ASCII letters) per line to `/output/<id>.out`.

One pass over the input bytes: spaces are skipped and `a-z` upper-cased on the fly, the first four significant characters are held back for the mod-97 tail while the body is folded into a running remainder reduced whenever it passes 10^7 (no BigInt), and answers are prebuilt strings joined once. A line is valid at 15-34 characters matching `^[A-Z]{2}\d{2}[A-Z0-9]+$` with the rearranged number congruent to 1 mod 97; no country list is checked.

Run locally with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` set, or in the grader layout with `/input` and `/output`.

Entry for the [make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

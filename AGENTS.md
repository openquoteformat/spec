# AGENTS.md: developing the `spec` repository

Read this first if you are an AI coding agent working in this repository.

## Purpose

The OpenQuote Format (OQF) specification, version 0.1 (working draft): an open format for configurable products and their prices. This repository holds the normative text and everything that proves or illustrates it. The code that reads the format lives in the sibling repositories `tools` (reference reader, viewer) and `agent-kit` (conversion kit).

## Repository map

- `spec/0.1/`: the specification, by language. `en/` holds the only normative text, in English: `part-0-foundations.md`, `oqf-0.1.md` (Part 1, core), `part-2-order.md`, and `notes/` (design notes and open issues, not normative). `fr/` holds the private French mirrors. The specification is maintained in English only; another language would be a sibling folder named by language code. `spec/0.1/README.md` = index.
- `schemas/0.1/`: JSON Schemas (draft 2020-12) of tariff, manifest, conditions, agreement, cases, order, acknowledgement, result; `check.mjs` checks them against the reader and the fixtures.
- `examples/`: `roller-shutter/`, `pergola/` (with `order.json`), `window/` and `entrance-door/` (visuals for the 3D renderer), `bicycle/` (English and German inline), `supplier-agreements/` (agreements, with their scenarios), `kitchen-cabinet/`, `bathroom-vanity/`, `office-bench/`, `fitted-wardrobe/` (furniture made of products, visuals for the 3D renderer), `car/` (a trim to choose first, option packs written in 0.1, visual for the 3D renderer), `showcase/` (a package with a `manifest.json`: one simple and one complete product per product family, English and French inline, catalogues `de` and `fr-BE`; their `README.md` maps each feature to where it is shown). `window/` also carries `translations/` (catalogues `fr-BE`, `nl-BE`) and markets FR and BE. Each has `tariff.json` and hand-computed `cases.json`.
- `conformance/0.1/`: `valid/` (a reader must accept and evaluate), `invalid/` (a validator must refuse, one reason each, named `rule-N-...`) and `invalid-agreements/` (the same for supplier agreements, rule 12; kept apart because `invalid/` holds tariffs).
- `profiles/`: per product type profiles (`*.md`) and `vocabulary.json` (shared semantic codes, English and German wording).
- `guides/`: guides; `ai-brief.md` has JSON examples that `guides/tools/check-ai-brief.mjs` checks.
- Files named `*.fr.md` are the French mirror of the English text. From 0.2 the French is published; the English prevails where they differ. English files link to English files only (a French file may link to the English one). The French files of the specification (`spec/0.1/fr/`, `spec/0.2/fr/`) and of `guides/` mirror the English ones section by section, with the same numbering: a change to the English text is mirrored in them, and `guides/tools/check-parity.mjs` checks it.

## Commands

Expected sibling layout: `../tools` (and `../agent-kit`).

```bash
(cd ../tools/reader && node --test)                    # 551 pass: unit tests, the whole conformance suite, the examples
(cd ../tools/viewer && node --test)                    # 23 pass
node guides/tools/check-ai-brief.mjs                   # "139 examples checked ... 0 problem(s)"
(cd schemas/0.1 && npm install --no-save ajv@8 && node check.mjs)   # "669 checks passed, 0 failed"
node ../agent-kit/selftest.mjs                         # "all checks pass" (uses the example and the vocabulary)
```

A package fixture has a `manifest.json` with the SHA-256 of its files. After editing a file of a package (and `examples/pergola/order.json` carries the hash of `examples/pergola/tariff.json`), recompute the hashes (`node ../tools/reader/scripts/make-manifest.js <package> <id> <version>` or edit them) or the reader will refuse the package.

## Conventions

- The text is normative in English. Use RFC 2119 words (MUST, SHOULD, MAY) as the existing text does; write section references as `Part 1 §N`.
- Sections of Part 1 are referenced by number from the reader code, the tests and the guides: renumbering a section needs a search across the three repositories.
- Prices are decimal strings in JSON (`"1960.00"`), never numbers; examples are valid JSON.
- Language keys in examples are the locale tags of Part 1 §2.7 (`fr`, `fr-BE`; never `fr_BE`, `FR-be`), and country codes are ISO 3166-1 alpha-2 in upper case (`BE`, `GB`; never `EU`, `UK`); keep examples English, with a second language only where multilingual labels or catalogues are demonstrated.

## Dependencies on the siblings

The examples and fixtures are read by `tools/reader/test` and `tools/viewer/test` (paths `../spec/conformance`, `../spec/examples`) and `agent-kit` reads `profiles/vocabulary.json`. Do not move or rename those folders without updating them.

## Rules

- English only in everything that is published. No real supplier or brand names, no names of existing commercial quoting software or of its vendor, no personal paths. Every example and fixture is fictitious (suppliers, addresses, prices).
- Every change keeps all the checks above green.
- A change to the specification text that changes behaviour needs conformance fixtures: a `valid/` case or an `invalid/rule-N-...` fixture, plus a reader change in `tools` if the reader differs.
- Licences: text CC BY 4.0 (`LICENSE`); `schemas/`, `examples/`, `conformance/` CC0 1.0 (a `LICENSE` in each). Contributions are signed off, see CONTRIBUTING.md; the implementation promise is in PATENTS.md.

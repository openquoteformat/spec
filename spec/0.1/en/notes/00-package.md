# 00 — Package

## Purpose
A tariff travels as one file that any reader can open, validate and cache.

## Requirements (draft)
- A package MUST be a ZIP archive with extension `.oqf` (working name) containing:
  - `manifest.json` (required) — identity and table of contents;
  - `tariff/*.json` — catalog, configuration, rules, prices;
  - `media/` — images, photos, documents;
  - `i18n/<lang>.json` — labels per language;
  - `conformance/*.json` — test cases (see module 12).
- `manifest.json` MUST contain: `specVersion` (semver of OpenQuote Format), `supplier.id`, `tariff.id`, `tariff.version` (semver, strictly increasing), `validFrom`, `validTo` (optional), `languages`, `currency`, `files[]` with SHA-256 hashes.
- A published version MUST NOT change. Any correction is a new `tariff.version`.
- A package MAY be signed (detached JWS over the manifest). Readers SHOULD verify signatures when present.
- Readers MUST reject a package whose file hashes do not match the manifest.

## Open issues
- Supplier identifier scheme: GLN (GS1), SIREN/VAT, or registry run by the governance body?
- Delta packages (only changed files) for large tariffs: v1 or later?
- Distribution: the norm does not define a distribution channel in v1.

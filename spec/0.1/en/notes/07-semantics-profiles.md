# 07 — Semantics & profiles

## Purpose
Let any software know **what** a property or value is, regardless of the supplier's wording.

## Semantic codes (draft)
- Dot-separated, English, lower case: `dimension.width`, `dimension.height`, `dimension.projection`, `operation.motor.radio`, `color.structure`, `fabric.openness`, `glazing.type`, `mullion`, `sash.count`.
- Colour values use namespaced references: `ral:7016`, `ncs:S-2002-B`, `x-acme-color:anthracite-sable`.
- A core vocabulary is published with the spec and versioned separately; terminology aligned with **EN 12216** (shutters, blinds) and **EN 12519** (windows, doors).
- Suppliers MAY add codes under `x-<vendor>-`.

## Profiles (draft)
- A profile (e.g. `pergola`, `roller-shutter`, `awning`, `window`, `gate`, `garage-door`, `screen`) lists expected elements, slots, properties and semantic codes; some are **key characteristics** shown first on documents.
- A product MAY declare `profile` and MUST then satisfy its required elements (validator check).
- A product without profile is still valid and rendered generically.
- Profiles live in [profiles](../../../../profiles/).

## Open issues
- Who maintains the vocabulary (governance body working group)?
- Shared plain-language explanations per code (see decision D20).

## Profiles and the visual descriptor (0.1)
The profiles (`profiles/*.md`) now also recommend, per product type, the members of the `visual` object (§12.1): the `type` paths, dimensions in millimetres, a colour value `{ "ral" }` or `{ "hex" }`, and the usual `measures` and eco-contribution schemes. Four profiles fix their member set (`window`, `roller-shutter`, `pergola`, `entrance-door`); the others are provisional. `profiles/vocabulary.json` lists, informatively, some eco scheme codes.

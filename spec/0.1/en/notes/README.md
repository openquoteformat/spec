# OpenQuote Format 0.1 — design notes

These notes are **not normative**. They keep, module by module, why the format is as it is and what is still open.
The normative text is [../oqf-0.1.md](../oqf-0.1.md); where a note differs from it, the normative text wins.

## Modules

| # | Module | Scope | v1 |
|---|---|---|---|
| 00 | [Package](00-package.md) | Container, manifest, versioning, signatures | yes |
| 01 | [Catalog](01-catalog.md) | Supplier, ranges, products, texts, media | yes |
| 02 | [Configuration](02-configuration.md) | Properties, values, defaults, visibility, dependencies | yes |
| 03 | [Expressions](03-expressions.md) | The single expression language used by all rules | yes |
| 04 | [Feasibility](04-feasibility.md) | Bounds, forbidden combinations, messages, required-at-stage | yes |
| 05 | [Pricing](05-pricing.md) | Grids, surcharges, formulas, rounding, discount codes | yes |
| 06 | [Composition](06-composition.md) | Composite products, slots, inheritance | yes |
| 07 | [Semantics & profiles](07-semantics-profiles.md) | Semantic codes, product-type profiles | yes (core codes) |
| 08 | [Labels & presentation](08-labels-presentation.md) | Two-level labels, explanations, display hints | yes |
| 09 | [Configured item](09-configured-item.md) | Frozen result: quote, signature, reopening | yes |
| 10 | [Order](10-order.md) | Order options, envelope, transfer | yes |
| 11 | [Visual description](11-visual-description.md) | Data for per-profile generators | yes (2 profiles) |
| 12 | [Conformance](12-conformance.md) | Test sets, validator, reader levels | yes |
| 13 | Commercial conditions | Supplier conditions file, targeted promotions | **v2** |
| 14 | Configurator bridge | ELBRIDGE-like hand-off to supplier-hosted configurators | **v2** |

## Design rules for the whole spec

1. Every behaviour is defined. No "left to the application".
2. Every rule is testable by a conformance case.
3. Data formats: JSON (UTF-8), described by JSON Schema (draft 2020-12).
4. Money and quantities: decimal strings (`"129.50"`), never binary floats.
5. Units: UN/ECE Rec. 20 codes; lengths in millimetres (`MMT`) unless stated.
6. Currencies: ISO 4217. Languages: BCP 47 (`fr`, `fr-BE`, `en`).
7. Identifiers: stable across tariff versions; pattern `^[a-z][a-z0-9_]{0,63}$` (they are names in expressions). Semantic codes are dot-separated and never appear in expressions.
8. Extensions: vendor keys prefixed `x-<vendor>-`; readers MUST ignore unknown extensions.

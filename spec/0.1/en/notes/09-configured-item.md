# 09 — Configured item

## Purpose
One standard object for the result of a configuration: quote, e-signature, reopening, order. Not a printed text block.

## Content (draft)
- `tariff`: supplier id, tariff id, **version**, package hash.
- `product`, `values` (every property, including defaults, with semantic codes), `slots` (children, recursively).
- `title`, `keyCharacteristics[]`, grouped `details[]` with simple and technical labels.
- `priceLines[]` (module 05) with `visibility`; totals.
- `messages[]` to print (feasibility `showOnQuote`).
- `visual`: visual description (module 11) and the **fidelity level** reached (`exact`, `generic`, `photo`), so documents can print "visuel non contractuel".
- `status`: `draft` → `quoted` → `signed` → `completed` → `transmitted`, each with timestamp.
- `conditionsUsed` (optional, reader-side): discounts and their validity end, so a quote can state "price guaranteed until".

## Requirements (draft)
- A reader MUST be able to **recompute** a configured item from its tariff version and values and obtain the same lines (reproducibility).
- A reader MUST be able to **re-price** a signed item with a newer tariff and report differences line by line.
- The object is JSON, schema-validated, suitable for e-signature (canonical serialisation for hashing).

## Open issues
- Canonical JSON scheme (RFC 8785 JCS) for signature hashes.

## Decisions taken in 0.1: performances and certifications (§4.5, §4.6)
- Characteristics such as Uw, Sw, Rw+Ctr, the air/water/wind class or a burglar resistance class are **structured members of the product** (`performances`), not options and not free text, so a program can show them apart (a performance panel, a comparison) and keep them in the configured item. The value is a number, a text (a class) or `null` (unknown), and may depend on the configuration (a table by size, a choice).
- **Not aggregated**, unlike the measures: a performance belongs to the item that states it. Each instance reports its own; a parent reads a child's with `c.performance.<id>`. The performances are computed right after the measures and read by rules, lines, messages and `orderCode`, never by property definitions, component members, measures or other performances (so there is no cycle and nothing to order).
- The unit is a UN/ECE Rec. 20 code (`unit`) when one exists, else a display text (`unitText`); a performance id has one unit in the whole tariff. The `standard` is carried with the value.
- **Certifications** are marks and certificates (CE with its harmonised standard, NF, ISO 9001, Qualicoat…) with a free `scheme` code, an optional reference, level, validity day, logo and address. Those of a product or block apply under a `when` (a mark that depends on the size or on the glazing); those of the supplier and of a range are static and stay in the tariff. The reader never reads the clock: `validTo` is copied and the program compares it with its own date.
- The configured item carries both (they are in the result, compared by the order check, Part 2 §4), and neither changes a price.

### Open
- A performance with several values at once (a class per usage, a value per glazing in one row) is written as several ids; no list or range value in 0.1.
- No official list of scheme codes or of performance ids: the profiles recommend them, informatively.
- A certification whose validity depends on the order date is shown with its `validTo` only; no "expired" state is computed by the reader.

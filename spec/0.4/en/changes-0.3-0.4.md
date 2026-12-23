# OpenQuote Format 0.4 — Changes from 0.3 (working draft)

Status: **working draft 0.4**. This file is informative; Part 0 §6 is the normative list. Its French mirror is [changes-0.3-0.4.fr.md](../fr/changes-0.3-0.4.fr.md). The changes from 0.2 to 0.3 are in [changes-0.2-0.3.md](../../0.3/en/changes-0.2-0.3.md).

Contents: 1 Summary · 2 Added · 3 Changed · 4 Unchanged · 5 For suppliers · 6 For implementers

---

## 1. Summary

0.4 is 0.3 plus one optional module, **Part 5 (Dealer edition)**: a dealer makes its own documents from the tariff of a supplier, with its favourites, its names, its logo and its sale prices, without touching the package. No price changes.

## 2. Added

- **Part 5 (Dealer edition)**: the edition (marks, names, signature, print choices), the dealer settings file, the package given to somebody, and rules E1 to E12.
- **One class of program** (Part 0 §4.2): the **edition renderer**. **Two classes of document** (Part 0 §4.1): the edition and the dealer settings file; and the given package.
- **`whiteLabel`** (`forbidden`, `allowed`, `required`), optional, in `supplier` of a tariff (Part 1 §3) and in the dealer conditions of the layer `supplier` (Part 1 §13): whether a dealer may take the name of the supplier out of its documents (Part 5 §5.2). Absent, it is blocked until the dealer declares the agreement of the supplier.
- **Options of a print model** (Part 3 §4.1, Part 5 §7): `options`, `optionGroups` and `presets` in the settings of a model, declared like variables.
- **Sale prices in a document** (Part 5 §9.3), and the variables `options`, `brand`, `company` and `source` of a template (Part 3 §5.5).
- The schemas `edition.schema.json` and `dealer-settings.schema.json`, and the cases of `conformance/0.4/`.

## 3. Changed

- Part 0 §4.5 and Part 1 §1.1: `edition` is a module like `print` and `factory`, with the folder `edition/`.
- Paths and version strings: the text is in `spec/0.4/`, Part 1 is `oqf-0.4.md`, the schemas are in `schemas/0.4/`, the function catalogue is `print/0.4/functions.json`; the schemas accept `"oqf": "0.1"`, `"0.2"`, `"0.3"` and `"0.4"`, and a print or factory module of an earlier version.

## 4. Unchanged

The expressions, the evaluation and its amounts, the order, the factory module, supplier agreements, the functions of Annex A and the conformance cases of 0.1 to 0.3.

## 5. For suppliers

Nothing to do: a tariff of 0.1, 0.2 or 0.3 can be printed by a dealer as it is. A supplier that wants to decide on the use of its name writes `whiteLabel` in the next version of its tariff, or in the conditions of one dealer.

## 6. For implementers

- A reader of 0.4 reads `0.1` to `0.4`, and refuses `0.5`. A program of 0.3 refuses a document marked `"oqf": "0.4"`.
- A given package keeps the `oqf` of its manifest and of its tariff: a reader of 0.3 prices a given package whose manifest and tariff are of 0.3 or earlier, since it ignores a module it does not know.
- A reader that ignores Part 5 stays conforming. A reader that reads a tariff of 0.4 accepts `supplier.whiteLabel` and MAY ignore it.

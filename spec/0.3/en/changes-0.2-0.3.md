# OpenQuote Format 0.3 — Changes from 0.2 (working draft)

Status: **working draft 0.3**. This file is informative; Part 0 §6 is the normative list. Its French mirror is [changes-0.2-0.3.fr.md](../fr/changes-0.2-0.3.fr.md).

Contents: 1 Summary · 2 Added · 3 Changed · 4 Reserved · 5 Unchanged · 6 For implementers

---

## 1. Summary

0.3 is 0.2 plus one optional module, **Part 4 (Factory)**: the supplier order forms that a workshop needs beside the dealer's order, filled from an order and a package. A program that implements 0.2 and ignores `factory/` implements 0.3. No tariff, no result and no price changes.

## 2. Added

- **Part 4 (Factory)**: the module `factory`, the folder `factory/` of a package, the filling plan (the document that says what each form must show for an order), and rules F1 to F14.
- **Two classes of program** (Part 0 §4.2): the **factory planner** (order to plan, plan check; needs no PDF library, MAY run in a browser) and the **factory renderer** (plan to HTML and to PDF forms with real fields, complete check).
- **Two classes of document** (Part 0 §4.1): the **factory module** (the folder `factory/`) and the **factory plan**.
- The terms of Part 0 §3 for the module, the order form, the plan, the planner and the renderer.
- The schemas of the factory module in `schemas/0.3/` and its conformance packages in `conformance/0.3/`, and the template functions of the factory category in Annex A.

## 3. Changed

- Part 0 §1 (parts), §4.5 (optional modules) and Part 1 §1.1 (package): `factory` is a module like `print`; a package that carries `factory/` MUST list `factory`, and a package that lists `factory` MUST have `factory/manifest.json`.
- The note `0.3-factory.md` that 0.2 carried to announce Part 4 is **replaced** by Part 4 and is not part of 0.3.
- Paths and version strings: the text is in `spec/0.3/`, Part 1 is `oqf-0.3.md`, the schemas are in `schemas/0.3/`, and the schemas accept `"oqf": "0.1"`, `"0.2"` and `"0.3"`. The version of a package manifest and the version of its tariff stay independent.

## 4. Reserved

- Names that Part 4 keeps without defining them in 0.3, for example `group`, `send`, `writers` and the script role `item`. A package MUST NOT use them for anything else.

## 5. Unchanged

The tariff document, the expressions, the evaluation, the result, the dealer conditions, the supplier agreements, the conformance cases, the order and the acknowledgement (Parts 1 and 2), and the print module (Part 3). A module never changes the result of an evaluation (Part 0 §4.5, rule 1), and a form carries no price.

## 6. For implementers

- A reader of level 1 or 2 that ignores `factory/` stays conforming.
- A print renderer of 0.2 reads a package of 0.3 as it read one of 0.2; it ignores `factory/`.
- Text that mentions the number of the version (the member `oqf` of the examples, the paths) was moved from 0.2 to 0.3 without any other change in Parts 1, 2 and 3.

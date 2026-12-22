# OpenQuote Format 0.3 — Changes from 0.2 (working draft)

Status: **working draft 0.3**. This file is informative; Part 0 §6 is the normative list. Its French mirror is [changes-0.2-0.3.fr.md](../fr/changes-0.2-0.3.fr.md).

Contents: 1 Summary · 2 Added · 3 Changed · 4 Reserved · 5 Unchanged · 6 For implementers · 7 Corrections to the draft (since v0.3.0-draft)

---

## 1. Summary

0.3 is 0.2 plus one optional module, **Part 4 (Factory)**: the supplier order forms that a workshop needs beside the dealer's order, filled from an order and a package. The draft has since been corrected (§7). No price changes.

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

The tariff document, the expressions, the evaluation and its amounts, and the conformance cases (Part 1). What the corrections of §7 touch in the other documents is listed there. A module never changes the result of an evaluation (Part 0 §4.5, rule 1), and a form carries no price.

## 6. For implementers

- A program of 0.2 refuses a document marked `"oqf": "0.3"`. It reads a package of 0.3 only if the documents it reads (the manifest, the tariff) are still marked `0.2` or `0.1`; it then ignores `factory/`.
- A reader of 0.3 reads `0.1`, `0.2` and `0.3`, and refuses `0.4`.
- A reader of level 1 that ignores `factory/` stays conforming.

## 7. Corrections to the draft (since v0.3.0-draft)

- **Versions** (Part 0 §5): a reader accepts `0.1`, `0.2` and `0.3` for every document, the manifest included, and refuses any other.
- **Order** (Part 2 §2, §3): the `result` of an ordered item is that of the tariff alone; it carries no member added by dealer conditions, restrictions or agreements, and the check refuses it. A dealer with restrictions writes the values they changed into `input.values` before sending.
- **Check of an order** (Part 2 §4): exactly the same components and instances; `taxCategory` compared on item lines.
- **Orders waiting at the supplier** (Part 2 §2, §4; Part 1 §1.1): the new member `tariff.contentSha256`, the hash of `tariff.json` and its included files, decides when present. A published `tariff.version` fixes what computes; forms, print models, pictures and translations may change.
- **Acknowledgement** (Part 2 §5): `accepted` means that nothing changes, the basket included; the optional member `basket` gives the basket applied.
- **Schemas** (Part 1 §12, §13): `result.schema.json` is the result of the tariff alone, without `restrictions` or the message `restricted`; `priced-result.schema.json` describes a result with conditions, restrictions and agreements.
- **Dealer conditions** (Part 1 §13): a discount is from 0 to 100, a coefficient is greater than 0.
- **Currency** (Part 1 §12, §13.1; Part 2 §2): the optional member `currency` of a result, of the `tariff` of an order and of an agreement.
- **Package** (Part 1 §1.1): in 0.3 a file that is not listed refuses the package; in 0.1 and 0.2 it is never read; symbolic links are refused; `modules` is checked in 0.3 as in 0.2.
- **Security** (Part 0 §8): a new chapter.
- **Printing and the network** (Part 3 §2.3; Part 4 §2.3): a script is allowed in a page, and the renderer cuts the network and the files outside the document folder while it renders; a blocked request fails the check.
- **Currency of a print** (Part 3 §7.7): a tariff that is not in `EUR` is refused (rule P7).
- **Factory** (Part 4): `target.sha256` is the hash of `tariff.json`; two cells to complete merge only if they wait for the same thing; two programs give plans equal in their comparable form, not byte for byte; an `order` source reads a closed list of paths; scripts and templates get the order without amounts; a `check` slot has a `check` source; the paper of a form is taken member by member.

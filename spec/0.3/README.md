# OpenQuote Format 0.3 — specification

> Working draft. 0.3 is 0.2 unchanged plus an **optional Part 4, Factory** (supplier order forms: from an order to a filling plan and to PDF forms). Part 0 §6 and [changes-0.2-0.3.md](en/changes-0.2-0.3.md) list the changes.

The specification is written in English, in [`en/`](en/). The English text is **normative**. A French mirror is published in [`fr/`](fr/), section by section with the same numbering; where the two differ, the English text prevails.

| Part | English (normative) | Français (miroir) |
|---|---|---|
| 0 — Foundations: references, terms, conformance, optional modules, changes from 0.2 | [en/part-0-foundations.md](en/part-0-foundations.md) | [fr/part-0-foundations.fr.md](fr/part-0-foundations.fr.md) |
| 1 — Core: tariff, expressions, evaluation, result | [en/oqf-0.3.md](en/oqf-0.3.md) | [fr/oqf-0.3.fr.md](fr/oqf-0.3.fr.md) |
| 2 — Order and acknowledgement | [en/part-2-order.md](en/part-2-order.md) | [fr/part-2-order.fr.md](fr/part-2-order.fr.md) |
| 3 — Print (optional module): templates, price tags, pages, PDF, check | [en/part-3-print.md](en/part-3-print.md) | [fr/part-3-print.fr.md](fr/part-3-print.fr.md) |
| 4 — Factory (optional module): supplier order forms, filling plan, planner and renderer | [en/part-4-factory.md](en/part-4-factory.md) | [fr/part-4-factory.fr.md](fr/part-4-factory.fr.md) |
| A — Function reference of Parts 3 and 4 (generated) | [en/annex-a-functions.md](en/annex-a-functions.md) | [fr/annex-a-functions.fr.md](fr/annex-a-functions.fr.md) |
| Changes from 0.2 | [en/changes-0.2-0.3.md](en/changes-0.2-0.3.md) | [fr/changes-0.2-0.3.fr.md](fr/changes-0.2-0.3.fr.md) |

Figures of Part 3 are in [assets/](assets/): hand-written SVG, with an English and a French (`.fr.svg`) version.

Beside the specification:

| What | Where |
|---|---|
| JSON Schemas of every document, with those of the print and factory modules | [../../schemas/0.3/](../../schemas/0.3/) |
| The function catalogue (CC0, source of Annex A) | `../../print/0.3/functions.json` |
| The generator of Annex A | [../../guides/tools/make-function-reference.mjs](../../guides/tools/make-function-reference.mjs) |
| Examples with conformance cases | [../../examples/](../../examples/) |
| Reference reader | the `reader/` folder of the [tools](https://github.com/openquoteformat/tools) repository |
| The previous drafts | [../0.2/](../0.2/) and [../0.1/](../0.1/) (unchanged) |

Reading order for a newcomer: the overview in [../../guides/](../../guides/), then Part 1 §3 to §7 with the pergola example open, then Part 1 §8 to §12. To print: Part 3 §1, §2 and §7, then Annex A. For supplier order forms: Part 4.

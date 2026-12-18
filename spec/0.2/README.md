# OpenQuote Format 0.2 — specification

> Working draft. 0.2 is 0.1 unchanged plus an **optional Part 3, Print**, and the member `modules` of the package manifest. Part 0 §6 lists the changes.

The specification is written in English, in [`en/`](en/). The English text is **normative**. A French mirror is published in [`fr/`](fr/), section by section with the same numbering; where the two differ, the English text prevails.

| Part | English (normative) | Français (miroir) |
|---|---|---|
| 0 — Foundations: references, terms, conformance, optional modules, changes from 0.1 | [en/part-0-foundations.md](en/part-0-foundations.md) | [fr/part-0-foundations.fr.md](fr/part-0-foundations.fr.md) |
| 1 — Core: tariff, expressions, evaluation, result | [en/oqf-0.2.md](en/oqf-0.2.md) | [fr/oqf-0.2.fr.md](fr/oqf-0.2.fr.md) |
| 2 — Order and acknowledgement | [en/part-2-order.md](en/part-2-order.md) | [fr/part-2-order.fr.md](fr/part-2-order.fr.md) |
| 3 — Print (optional module): templates, price tags, pages, PDF, check | [en/part-3-print.md](en/part-3-print.md) | [fr/part-3-print.fr.md](fr/part-3-print.fr.md) |
| A — Function reference of Part 3 (generated) | [en/annex-a-functions.md](en/annex-a-functions.md) | [fr/annex-a-functions.fr.md](fr/annex-a-functions.fr.md) |
| 4 — Factory (supplier order forms): **reserved**, announced for 0.3 | [en/notes/0.3-factory.md](en/notes/0.3-factory.md) | [fr/notes/0.3-factory.fr.md](fr/notes/0.3-factory.fr.md) |

Figures of Part 3 are in [assets/](assets/): hand-written SVG, with an English and a French (`.fr.svg`) version.

Beside the specification:

| What | Where |
|---|---|
| JSON Schemas of every document, with those of the print module | [../../schemas/0.2/](../../schemas/0.2/) |
| The function catalogue of Part 3 (CC0, source of Annex A) | [../../print/0.2/functions.json](../../print/0.2/functions.json) |
| The generator of Annex A | [../../guides/tools/make-function-reference.mjs](../../guides/tools/make-function-reference.mjs) |
| Examples with conformance cases | [../../examples/](../../examples/) |
| Reference reader | the `reader/` folder of the [tools](https://github.com/openquoteformat/tools) repository |
| The previous draft | [../0.1/](../0.1/) (unchanged) |

Reading order for a newcomer: the overview in [../../guides/](../../guides/), then Part 1 §3 to §7 with the pergola example open, then Part 1 §8 to §12. To print: Part 3 §1, §2 and §7, then Annex A.

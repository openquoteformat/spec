# OpenQuote Format 0.1 — conformance suite

Tariffs and cases to test a reader or a validator against the specification (Part 0 §4.2). Every supplier and every price here is fictitious. Expected results were computed by hand from the specification, not copied from a program.

## Content

| Path | What a program must do |
|---|---|
| `valid/shared-block-package/` | A **package**: manifest with hashes, `include`, one block shared by two products. Accept it; pass the 8 cases of `conformance/cases.json` |
| `valid/multi-axis-grid/` | A price grid with **three axes**, one of them a text axis, and a **combination** rule (options that exclude each other). Accept `tariff.json`; pass the 5 cases of `cases.json` |
| `valid/nested-product/` | A product that contains another through a component: `presentWhen`, a locked and an unlocked binding, `parent.x`, `c.x`. Accept `tariff.json`; pass the 4 cases of `cases.json` |
| `valid/extensions/` | A tariff with an **`x-` member at every level** (root, tariff, product, property, value, default candidates, price forms, tables, expression nodes, components, rules, combination…), and cases whose results are those of the same tariff without them (Part 0 §4.4). Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/choice-values-and-bindings/` | The value of a choice is always a text (a number as default or as input designates no value), the syntax of `{…}` placeholders in `orderCode`, and **locked bindings** of every type: `null` means no value, a wrong type is rejected, an out-of-bounds number or text keeps its value. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/component-levels/` | A component decided by the tariff (`presentWhen`): at most one entry of the input, the others ignored and listed in `ignored`; reads between levels (an instance never sees the instances of its parent through `parent.`; `count` and `present` of another component). Accept `tariff.json`; pass the 4 cases of `cases.json` |
| `valid/blocks-and-lines/` | A block reached twice through `use` (taken once), `percent … of: "previous"` as the first line (valid, zero), `valuesFrom` with columns called `code` and `label`. Accept `tariff.json`; pass the 2 cases of `cases.json` |
| `valid/stage-reads/` | An order-stage property of a parent read by a child through `parent.`: `null` at the quote stage, its value at the order stage; a `bind` to an order-stage property of the child. Accept `tariff.json`; pass the 2 cases of `cases.json` |
| `valid/explicit-empty/` | A `null` in `values` is "empty, on purpose": no default, no price line, `required` applies; for a boolean it is ignored. Accept `tariff.json`; pass the 4 cases of `cases.json` |
| `valid/text-axis-null/` | A text axis of a grid that holds `null` once, the place of a null argument; without it a null argument makes the price unavailable. Accept `tariff.json`; pass the 4 cases of `cases.json` |
| `valid/price-levels/` | `level` and `percent … of: "lower"`: surcharges on the lines of a lower level, whatever the order of the properties. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/semantic-codes/` | Semantic codes with hyphens (`final-slat`, `installation.built-in`, `opening.tilt-and-turn`…), taken from `profiles/vocabulary.json`. Accept `tariff.json`; pass the 2 cases of `cases.json` |
| `valid/price-on-request/` | A price `{ "onRequest": true }` on a value and on a line of `lines`: no amount, the message `price-on-request`, totals `null`, status `blocked`; a percentage of such a line is unavailable. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/component-positions-aggregates/` | A component with **`positions`** (the four sides of a pergola, two instances per side), `position` and `index` read in a `bind` and by the child, and the aggregates `sum_of`, `count_of`, `any_of`, `all_of`, `min_of`, `max_of`, `count`, `present` over all the positions. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/net-lines/` | **Net** lines (on a line, a property, a value). `conditions.json` and `conditions-expected.json` give the dealer conditions and the purchase and sale amounts expected for each case (Part 1 §13): a program that applies conditions MUST find them. Accept `tariff.json`; pass the 2 cases of `cases.json` |
| `valid/request-status/` | The effect `request`, a price on request, and the three statuses `ok`, `on-request`, `blocked` (also through an instance below). An order needs the status `ok`. Accept `tariff.json`; pass the 6 cases of `cases.json` |
| `valid/measures/` | **Measures** (Part 1 §4.4): the weight of a window from a table in kg/m² times the area plus a fixed frame, an area measure, shutters whose weights are added up, the total with a quantity, a measure that is `null`, and `measure.weight` read by a fee line priced per kilogram and by a rule. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/eco-schemes/` | **Eco-contribution per scheme** (Part 1 §9.7, §9.8): eco lines kept out of `unitTotal` and `total`, never in a percent base, the result `eco` by scheme in order of first appearance with the totals of the instances added, rounding line by line then times the quantity, an unavailable eco line, and `taxCategory`. Accept `tariff.json`; pass the 4 cases of `cases.json` |
| `valid/performances-certifications/` | **Performances** (Part 1 §4.5): a number that comes from a table by size, a number by choice, a class text, a value that is `null` (unknown), a unit code and a unit text, `performance.<id>` read by a rule, a line and a message placeholder; a later definition replaces a block's; each instance reports its own, nothing is added up. **Certifications** (§4.6): one that applies only below a size, one only with a glazing, one overridden by a product, those of the supplier and of a range kept out of the results. Accept `tariff.json`; pass the 5 cases of `cases.json` |
| `valid/ranges-descriptions-visual/` | A tree of ranges (`display`, three levels, products only in the leaves), descriptions with variants (not part of any result), and the **visual descriptor** (Part 1 §12.1): literal `type`, `supplier`, `model`, a block that gives `visual` members, a product that replaces one. Accept `tariff.json`; pass the 3 cases of `cases.json` |
| `valid/translation-catalogues/` | A **package** with three **translation catalogues** (Part 1 §2.8): one for the default language (`fr`, holding long descriptions and a wording that wins over the inline text of the same tag), one for `fr-BE`, one for `nl-BE` marked `"review": "machine"`; the lookup `fr-BE` → `fr` → default (RFC 4647), a language with no text, case-insensitive tags, and **layers** supplied by the program for one case (`catalogues` of a case: a distributor, then a dealer, the later wins) that change no amount. Accept it; pass the 10 cases of `conformance/cases.json` |
| `valid/message-formatting/` | **Message labels** (Part 1 §2.9): ICU `plural` with `=0` and CLDR categories (French 0 is `one`, English 0 is `other`), `select`, `selectordinal`, apostrophe quoting, the plain `{path}` reading kept for texts without a typed argument, and `orderCode` with a plural. Accept `tariff.json`; pass the 6 cases of `cases.json` |
| `valid/market-restrictions/` | **Markets** (Part 1 §2.7, §3.1): `market` read in a `when` (an eco line of one country), `markets` with `only`/`except` and the three modes `hide`, `block`, `warn` on a value, a line, a component and a product, a product restricted by `block` and one by `hide` (`hidden: true`), a market outside `tariff.markets`, and no market (every restriction ignored). Accept `tariff.json`; pass the 9 cases of `cases.json` |
| `../../examples/roller-shutter/`, `pergola/`, `bicycle/`, `window/`, `entrance-door/` | The examples of the specification. Accept each `tariff.json`; pass each `cases.json` (9, 9, 4, 10 and 3 cases). The packages `../../examples/showcase-en/` and `showcase-fr/` pass their 93 cases each |
| `../../examples/pergola/order.json` | An order (Part 2). The check of Part 2 §4 accepts it |
| `invalid/rule-1-…` to `invalid/rule-9-…`, `invalid/rule-11-…` (among them the languages, countries, markets and catalogues of Part 1 §2.7, §2.8, §3.1: `fr_BE`, `FR-be`, `fr-419`, `BEL`, `EU`, `UK`, a declared file that is missing, a key that is not a key) | At least one tariff per validation rule of Part 1 §15 (rules 1 to 9 and 11), each refused for a single reason named in its file name. **Refuse** each one |
| `invalid/rule-10-failing-case/` | A package whose own conformance case fails. Refuse it as a package |

## With the reference reader

```bash
(cd ../tools/reader && node --test)                                   # runs this suite, the examples and the unit tests
node ../tools/reader/bin/oqf.js test conformance/0.1/valid/shared-block-package
node ../tools/reader/bin/oqf.js validate conformance/0.1/invalid/rule-3-unknown-name.json   # must answer INVALID
node ../tools/reader/bin/oqf.js test conformance/0.1/valid/extensions/tariff.json conformance/0.1/valid/extensions/cases.json
```

## With another reader

For each valid tariff: load it, check that it is valid, evaluate the `input` of every case and compare with `expect` as Part 1 §14 says. For each invalid tariff: check that it is refused. A reader that does all of this, and the same for the examples, conforms at level 1; with the order check, at level 2.

A case may also expect `ignored` (the texts listed in `ignored` of the result, in order): it is how the cases check what is ignored in an input (Part 1 §14).

The suite is small for now. Cases are added with each clarification of the specification: when two readers disagree on a tariff, the answer goes into the text and a case goes here.

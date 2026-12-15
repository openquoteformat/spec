# Implementing a reader

> Guide, not normative.

For a software publisher who wants a quoting tool, a configurator or a web shop to read OpenQuote Format. The specification is the rule; this guide is a route through it.

## 1. What a reader does

```
tariff ──▶ load ──▶ validate ──▶ ┐
                                 ├──▶ evaluate ──▶ result ──▶ your screens, your documents
user's choices (input) ─────────▶ ┘                      └──▶ order (Part 2)
```

A reader never stores a computed state. It keeps what the user explicitly chose, and evaluates again after each change. Evaluation is a pure function (Part 1 §11): this is what makes two readers agree.

Everything about display is yours: lists or tiles, the order of the questions, pictures, 3D.

## 2. The six pieces

| Piece | Specification | Size in the reference reader |
|---|---|---|
| Decimal numbers | Part 1 §2.2 | small; use a decimal library if your language has a good one |
| Expression parser and evaluator | Part 1 §8 | the grammar fits on one page; about twenty functions |
| Tables | Part 1 §7 | grid lookup with three modes, keyed rows |
| Effective definition | Part 1 §4.1, §5.2 | merging blocks, values generated from a table |
| Evaluation | Part 1 §11, §6, §9, §10, §12 | the core: passes, components, messages, lines |
| Validation | Part 1 §15 | the longest part; you may start by using the reference validator |

The reference reader (the `reader/` folder of the `tools` repository) is about 4 000 lines of JavaScript with no dependency. Read it when the text leaves you in doubt, and report the doubt: the text must be made clear, not the code copied.

## 3. Order of work

1. **Numbers and expressions.** Test them alone: every row of the tables of Part 1 §8.3 and §8.6 is a test.
2. **One product without components.** `examples/roller-shutter`: defaults, allowed values, lines. Run its 8 cases.
3. **Messages and stages.** Required properties, bounds, rules, the order stage.
4. **Components.** `examples/pergola`, then `examples/bicycle` for three levels.
5. **The conformance suite.** `conformance/0.1/`: accept and evaluate the valid tariffs, refuse the invalid ones.
6. **Orders** (level 2). Write an order for a configuration, check it with the reference reader: `oqf order`.

## 4. Traps

| Trap | Rule |
|---|---|
| Binary floating point | Never, anywhere in a calculation. `0.1 + 0.2` must be `0.3` |
| Rounding the total | Round each line first, then add (Part 1 §9.3) |
| Clamping a dimension | An out-of-range value is kept and reported, never corrected (Part 1 §11.3) |
| Selecting "the first value" | Only when the tariff says `{ "first": true }` (Part 1 §5.5) |
| Forgetting a choice that became impossible | Keep the user's input; it applies again when it becomes possible |
| Treating `null` as zero or as false in arithmetic | `null` stays `null`; only conditions read it as "not true" (Part 1 §8.3) |
| Evaluating a property once | Passes repeat until nothing changes (Part 1 §11.2) |
| A missing price shown as 0 | It blocks, with `price-unavailable` (Part 1 §9.3) |
| Showing dealer lines to the end customer | Keep `visibility: dealer` apart (Part 1 §9.5) |
| Adding an eco line to the total, or applying the dealer coefficient to it | It is outside the totals and passed on at the same amount (Part 1 §9.7, §13) |
| Giving a variant a fallback when it is `false` | `false` means "no description", on purpose (Part 1 §2.6) |

## 5. The parts around the price

Once pricing works, add what programs ask for. Each has a small, testable rule; the reference reader (`describe.js`, `visual-diff.js`, `evaluate.js`, `conditions.js`) shows one way.

| Feature | What your reader does | Test with |
|---|---|---|
| **Descriptions** (§2.6) | Offer `describe(item, variant, language)`. A text answers every variant; in a set of variants, a text is the answer, `false` is "no description" without fallback, an absent or `null` variant falls back on `default`; a text keyed by language follows the label order of §2.3. A description is never copied into the result. | the unit tests of the reference reader |
| **Locales and fallback** (§2.3, §2.7) | Accept only the tags of §2.7 (`fr`, `fr-BE`, `zh-Hant-TW`: language lower case in ISO 639-1, country upper case in ISO 3166-1, hyphen) and refuse `fr_BE`, `FR-be`, `BEL`, `EU`, `UK`, `419`. Look a text up by the request, its truncations (`fr-Latn-BE`, `fr-Latn`, `fr`), the default language and its truncations, the first of `languages` that has a text, the smallest tag; compare tags without regard to case. | `conformance/0.1/valid/translation-catalogues` |
| **Translation catalogues** (§2.8) | Load exactly the files `tariff.translations` declares (a missing one is an error, an undeclared one a warning); check the key grammar (ids, never indices); at each step of the lookup a catalogue entry wins over the inline text of the same tag; later layers win over earlier ones; `p.label` and expressions never read a catalogue; a catalogue changes no amount, rule or hash. Offer extract and missing lists per locale. | `conformance/0.1/valid/translation-catalogues`, the invalid `rule-11-translation-*` |
| **Messages with arguments** (§2.9) | Read a text without a typed argument with the plain `{path}` rule, a text with one as ICU (`plural`, `selectordinal`, `select`, `number`), with the plural rules and number formats of the locale the text was found under (your ICU library, `Intl.PluralRules`); an `other` branch is required. Results keep raw amounts and dates: formatting is the program's job. | `conformance/0.1/valid/message-formatting` |
| **Markets** (§2.7, §3.1) | Read `market` from the input, else `defaultMarket`, else `null`; `market` is a reserved name; apply `markets` restrictions with their `mode` (`hide`, `block`, `warn`), ignore them all when the market is `null`, never loosen a parent's mode. | `conformance/0.1/valid/market-restrictions` |
| **Range tree** (§3) | A range holds products or sub-ranges, never both; `display` is only a hint. Do not build a fixed two-level menu. | `conformance/0.1/valid/ranges-descriptions-visual` |
| **Measures** (§4.4) | Evaluate them after the components and before the lines. The value of an item is its own value plus the totals of its component instances; a `null` makes the value and the total `null`, up to the parents. Numbers are exact, not rounded. | `conformance/0.1/valid/measures` |
| **Performances and certifications** (§4.5, §4.6) | Evaluate the performances right after the measures: a number, a text or `null` (a boolean is `null`), nothing added up, an instance reports its own. `performance.<id>` is readable by rules, lines, placeholders, `orderCode` and `visual`, not by property definitions, component members, measures or other performances. A certification applies when its `when` is absent or true; the supplier's and the ranges' are static and are not in a result. Never read the clock for `validTo`. | `conformance/0.1/valid/performances-certifications` |
| **Eco-contribution** (§9.7) | Keep the eco lines out of `unitTotal`, `total` and every percent base. Add one entry per scheme to `eco`, with `unitAmount` (own lines plus the instances) and `total` (`unitAmount` × `quantity`). | `conformance/0.1/valid/eco-schemes` |
| **Dealer conditions** (§13) | An eco line gets `purchase = sale = amount`: no discount, no coefficient. Keep eco lines out of the purchase and sale totals. | `oqf` with a conditions file |
| **Layers of conditions** (§13.4) | Several documents: sort them supplier, program, dealer (stable), multiply all their discounts on the unrounded amount, then the agreements, then round once; the coefficient is the last one given for the code. Refuse them all if one is out of its period or of another supplier. A list gives `layers` on lines and `purchaseByLayer` on items; one document alone gives neither. | `conformance/0.1/valid/conditions-layers`, `conformance/0.1/invalid-conditions` |
| **Restrictions** (§13.3) | They act during the evaluation, not on the prices: a `hide` or `block` value is not allowed, so no default selects it; an input that forces a restricted option or value is refused with the message `restricted` (error), never priced and never dropped in silence. The strictest mode wins. A restriction with a period needs the date from the program. | `conformance/0.1/valid/dealer-restrictions`, `conformance/0.1/invalid-conditions` |
| **Supplier agreements** (§13.1) | Round **once**: the discounts of the conditions, then the steps of the agreements, on the unrounded amount. The date, the codes, the dealer and the groups come from the program, never from the clock. A net line takes no discount; exclusive, then the best of a group, then the first net price or waiver. Keep the trace (`benefits`, `agreements`). | `examples/supplier-agreements/scenarios.json` |
| **Tax category** (§9.8) | Copy `taxCategory` from the line, the property or the value (the value wins) to the line of the result. Compute no tax. | the unit tests |
| **Visual** (§12.1) | Evaluate each string of `visual` as an expression, walk objects and arrays, keep `type`, `supplier` and `model` as literal texts, merge blocks member by member (the later member replaces the earlier as a whole). Give each component instance the `visual` of its own product. | `conformance/0.1/valid/ranges-descriptions-visual` |
| **Visual changes** (§12.2) | `diffVisual(previousResult, nextResult)` returns a JSON Patch (`add`, `remove`, `replace`) on `{ visual, components }`, with paths such as `/components/<id>/<index>/visual/...`. An empty patch means nothing to redraw. | the unit tests |

A renderer chooses its drawing from the `type` path by the longest prefix it knows, and reads the members that the [profile](../profiles/README.md) of that type recommends.

## 6. Saying that you conform

Run the examples and the conformance suite, keep the output, and state the level (Part 0 §4): level 1 for pricing, level 2 with orders. When your reader and the reference reader disagree on a tariff, one of the two is wrong or the text is unclear: report it with the tariff and the input.

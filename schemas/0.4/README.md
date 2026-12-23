# OpenQuote Format 0.4 - JSON Schemas

JSON Schema draft 2020-12. Normative text: `../../spec/0.4/en/oqf-0.4.md`. The schemas describe exactly that text; where the text is ambiguous the simplest reading was taken.

| File | Describes | Spec |
|---|---|---|
| `tariff.schema.json` | Root tariff document. Also holds the shared `$defs` used by the other schemas (identifier, decimal string, label, expression, price forms, properties, components, tables...). Included files (`tariff/*.json`) validate against `tariff.schema.json#/$defs/includedFile`. | 1.2, 2-10 |
| `result.schema.json` | Result of one evaluation (configured item); component instances are recursive (`#/$defs/instance`). The result of a basket is `#/$defs/basketResult`. | 12, 9.9 |
| `priced-result.schema.json` | Result with dealer conditions, their restrictions and supplier agreements (`result.schema.json` is the result of the tariff alone). A priced basket is `#/$defs/basketResult`. | 13, 13.1, 13.3, 13.4 |
| `cases.schema.json` | Conformance case file, with the evaluation input (`#/$defs/input`; `#/$defs/basketInput` and `#/$defs/basketExpect` for a basket case). | 11.1, 14, 9.9 |
| `conditions.schema.json` | Dealer conditions (discounts and coefficients per discount code). | 13 |
| `agreement.schema.json` | Supplier agreement: advantages on the purchase price, with who they are for, when, on what, and how they combine. | 13.1, 15 rule 12 |
| `manifest.schema.json` | `manifest.json` of a package. | 1.1 |
| `order.schema.json` | Order: configured items sent by a dealer to a supplier. | Part 2, 2-3 |
| `acknowledgement.schema.json` | The supplier's answer to an order. | Part 2, 5 |
| `translation.schema.json` | A translation catalogue (`translations/<tag>.json`): language, messages (key to text), optional review flag. | 2.8 |
| `edition.schema.json` | The edition of a dealer for one tariff: marks, names, signature, print choices. No price and no condition. | Part 5, 3 |
| `dealer-settings.schema.json` | The settings file of a dealer: company, conditions, habits, editions. Private. | Part 5, 6 |
| `factory-manifest.schema.json` | `factory/manifest.json`: forms, tables, scripts, rights. | Part 4, 3 |
| `factory-mapping.schema.json` | `mapping.json` of a form: slots and their sources. | Part 4, 4 |
| `factory-table.schema.json` | A correspondence table (`rows` table with a list key, `*` and `lookup`). | Part 4, 5 |
| `factory-design.schema.json` | `design.json`: the declarative description of a form. | Part 4, 9 |
| `factory-plan.schema.json` | The filling plan (cells, states, origins). | Part 4, 6 |
| `factory-script-output.schema.json` | What a dispatcher or form script returns (operations). | Part 4, 7 |
| `check.mjs` | Test script: strict compilation, official examples, the tariffs of the conformance suite, examples of the text, wrong documents, and a comparison with the reference reader (every wrong tariff that a schema refuses must be refused by the reader too). Run `node check.mjs` (needs ajv v8; see the path candidates at the top of the file). | |

Conventions: every object that has a closed member list uses `additionalProperties: false`, except that members named `x-...` are always allowed (extensions). Cross-file references are relative (`tariff.schema.json#/$defs/...`), so all the schemas must be loaded together (`$id` base `https://openquoteformat.github.io/spec/schemas/0.4/`, an example domain until the standard has its final name).

## What the schemas cannot check

A tariff is valid only if it also passes the checks of section 15 that need a validator program:

- **Expressions**: text expressions are only known to be strings. Parsing, name resolution (8.4), function names and argument counts, and `c.name` across levels are not checked. In the JSON tree form only the shape is checked.
- **References**: blocks in `use`, products in `ranges` / `accepts`, tables and columns in functions and `valuesFrom`, groups, discount codes (including 9.4: every line must end up with a code), line ids in `percent ... of`, components, properties in `bind` and `on`.
- **Uniqueness**: identifiers across properties / computed values / constants / components after merging (4.1), line ids (which also differ from property ids), rule ids, group ids, value ids in a property, discount code ids, range ids, rows' key cells, keys defined twice in included files (1.2).
- **Ranges, descriptions, measures, eco-contribution**: that a range holds products or ranges, not both (3); that a measure id has one unit in the whole tariff, that a measure does not read a measure, and that `measure.<id>` names a measure of the product (4.4, 8.4); that a scheme has one tax category, and that an eco line is not named in a percent base (9.2, 9.7). The shape of a description (2.6), of a scheme, of a tax category and of a visual `type` is checked by the schemas.
- **Languages, countries, translations, markets** (2.7, 2.8, 2.9, 3): the schemas check the form of a language tag (`fr`, `fr-BE`, `zh-Hant-TW`) and of a country code (`BE`), not that the language is in ISO 639-1 or the country in ISO 3166-1 (a validator does, and refuses `xx`, `EU`, `UK`, `XK`); that the declared catalogue files exist and carry the tag they are declared under; that every key of a catalogue follows the grammar of 2.8 and names a text of the tariff; the ICU syntax of a message label and the names it reads; that `languages` includes the default language and that each listed language has texts; that `markets` restrictions are within `tariff.markets`, do not widen those of their parent and are not looser in mode.
- **Cycles**: `use` chains, computed values, component containment, the presence of a component through `count` / `present` (6).
- **Table shapes**: axis values strictly increasing, matrix sizes equal to axis sizes, row lengths equal to the number of columns, cell types equal to column types (only the one-axis / two-axis nesting is checked).
- **Stage rules**: dependencies go from the order stage to the quote stage (5.6); reads of `c.<name>` in parent property definitions and in `presentWhen`, `visibleWhen`, `bind` of components (6); one property with both its own `price` and priced values (9.1).
- **Numbers and tuples**: the 15-significant-digit limit of JSON numbers (2.2); that a `percent ... of` list only names earlier lines and that a `base` line is not a percentage of `base`; `min <= max` of components, and `min` 0 / `max` 1 with `presentWhen`; that the scalars of a combination tuple have the type of their property; that a number default is inside bounds.
- **Package**: SHA-256 hashes really match the files, `files` lists every other file, the manifest names the same `tariff.id` and `tariff.version` as `tariff.json`, `tariff.version` of a published package never changes, included files really exist and do not themselves include.
- **Dates and codes**: the schemas check dates, currency, language tags and unit codes by shape only; a validator also checks that a date is a date of the calendar and that `validFrom` is not after `validTo` (15 rule 11). No registry lookup.
- **Conformance**: the cases of a package passing against a reader (14); result and cases only have the right shape.

The depth and the sizes of the `values` of a grid (one level per axis) and the property ids of a `combination` are checked by a validator, not by the schemas.

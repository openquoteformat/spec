# Converting an existing tariff

> Guide, not normative.

Most suppliers already have a tariff that works in some system: a spreadsheet, the data of a configurator, an ERP. This guide describes how to turn it into an OpenQuote Format package and how to prove that the result gives the same prices.

A converter is a tool of its own. It is not part of the specification, and each converter is the responsibility of whoever publishes it.

## 1. Three ways

| Way | Fits | Proof |
|---|---|---|
| **By hand**, from the paper tariff | Small tariffs, new products | Cases computed by a person |
| **With an AI assistant**, from the paper tariff and the computer tariff | Most tariffs | Cases from the existing system or from issued quotes ([guide](ai-assisted-authoring.md)) |
| **By program**, from the data of an existing system | Large tariffs with thousands of rules | Thousands of configurations replayed on both sides |

The three combine well: a program converts rules and prices exactly, an assistant adds the meaning the old data lacks (plain names, products inside products), and a person answers the open questions.

## 2. What to convert, and what not

Convert **what the product is**, not how the old system stores it:

| Old system | OpenQuote Format |
|---|---|
| A list the user picks from | A `choice` property and its values |
| A value shown only in some cases | `allowedWhen` |
| A list shown only in some cases | `visibleWhen` |
| The value preselected | `default` candidates, in order |
| "You must choose" | `required` |
| A price table by two dimensions | A `grid` table |
| A surcharge | A `price` on the value: fixed, rate, percentage |
| An error text instead of a price | A `forbid` rule with that text |
| A group of lists that describes a part with its own choices | A component: a product inside the product |
| A list needed only by the factory | A property with `stage: order` |

Do not carry over: positions, internal codes, the order of calculation, or behaviour that depends on the order of the user's clicks.

Beyond the table above, a converter fills in the parts that the old data often lacks:

| In the source | In the package |
|---|---|
| A short and a long text for the same product (catalogue line and technical sheet) | `description` with variants: the short one as `default`, the long one as `detailed`; `simple`, `factory` or `supplier` only when the source has such a text. Never write a text the source does not give |
| A text that must not be shown to the end customer | The variant `false` on purpose (no fallback), or simply no `simple` variant |
| Families and sub-families | Nested ranges: a range holds products or sub-ranges, never both |
| Weights (glass in kg/m², profiles in kg/m, a weight per model) | `measures`, id `weight`, unit `KGM`, summed over the components by the format |
| Thermal transmittance (Uw, Ug), solar factor, acoustic insulation in dB, an air/water/wind class, a burglar resistance class, a wind or snow load | `performances` (id, `value`, `unit` or `unitText`, `standard`), never an option, a line or a free text. A value that depends on the glazing or on the size is a `match` or a table; one the paper does not give stays out (or `null`). Never infer a value |
| CE marking, NF, Acotherm, ISO 9001, Qualicoat, with a logo, a level or a validity date | `certifications` (`scheme`, `reference`, `level`, `validTo`, `media` with the role `icon`): on the product or the block when it describes the configured item (with a `when` if it depends on a choice or a size), on the `supplier` or the range when it describes the company or the range. Never write a mark the paper does not state |
| An eco-contribution, alone or mixed into a price | One `eco` line per scheme, with its `scheme` code (the list in `profiles/vocabulary.json` is informative), priced per kilogram from the weight measure, per piece or as a flat amount. Take it out of the prices it was mixed into |
| A VAT rate printed beside an amount | `taxCategory` on the line (`standard`, `reduced`, `exempt`); the rate itself stays outside the tariff |
| The paper is in one language | `tariff.defaultLanguage` and plain strings: nothing else (Part 1 §2.7) |
| Several languages on the paper, or one wording per country (`châssis` in Belgium, `fenêtre` in France) | The paper's own language is the default language; the other languages and countries go in `translations/<tag>.json` (`fr-BE`, `nl-BE`), declared in `tariff.translations`, keyed by ids (Part 1 §2.8). Never invent a translation; a machine translation, when the user asks for one, is marked `"review": "machine"` in its catalogue |
| An eco-contribution, a mark or an option that exists in one country only | `when: "market == 'FR'"`, or `markets` (`only` / `except`, with a `mode`) on the line, value, product or range; « non disponible en Belgique » is `{ "except": ["BE"] }`, `hide` or `block` as the user decides (Part 1 §3.1) |
| Nothing about drawing, but a product type | `visual` taken from the [profile](../profiles/README.md) of the type: the `type` path and the members mapped to the tariff's own choices (a colour list gives `{ "ral": ... }`) |

**Restructure a badly organised tariff.** A paper tariff often lists as an "option" something that is really a product with its own options: a zip screen offered inside a pergola tariff, or an option whose choices contain other options. Do not copy that flat layout. When the thing has its own dimensions, colours, motor or limits, is also sold alone, or can appear several times, model it as a **component** (a sub-product of the parent) and let it follow the parent's dimensions with bindings. Keep a plain option for a simple accessory priced inside the product (a remote control, a colour surcharge). The proof is unchanged: the prices of the paper examples must still come out to the cent. See the [guide for AI assistants](ai-assisted-authoring.md#3-option-or-product-inside-a-product).

**What the converter writes is a 0.3 package.** Every document says `"oqf": "0.3"` (0.4, the current version, adds nothing to a tariff: marked 0.3, it is read by the programs of 0.3 and of 0.4 alike); every file is listed in `manifest.json` (no symbolic link, no two entries of the same path, no JSON object with a member twice); `tariff.currency` is the ISO 4217 code of the source's amounts, which are not converted. Dealer discounts (0 to 100) and coefficients (greater than 0) are conditions, kept outside the tariff. Once a `tariff.version` is published, converting again with other rules or prices gives a new version; `print/`, `factory/`, media and translation catalogues may change without one. The normative text is [Part 1 §1.1](../spec/0.4/en/oqf-0.4.md).

## 3. Evaluate, do not translate

Old tariffs often compute with general-purpose formulas: lookups, computed references, text tricks. Translating those formulas one by one gives a tariff nobody can read, and brings the old system's quirks into the new file.

A better way, when the old system can be run by program: **evaluate at conversion time**.

- A rule that depends on nothing becomes a constant.
- A rule that depends on other choices is evaluated for each combination of those choices, and written as a decision table: `match operation { 'radio', 'wired' => true; else => false }`.
- A rule that depends on dimensions keeps only its arithmetic and its thresholds: `rate * width / 1000`, `grid(prices, height, width)`.

The old system does the evaluating, so its exact behaviour is kept without being rewritten.

## 4. Order of clicks

Some systems give a different result depending on the order in which the user clicked. OpenQuote Format does not: the result depends only on what was chosen. A converter must therefore pick one **reference order** in the old system, usually: dimensions first, then the choices in the order of the lists, and prove the conversion against that order. Configurations where the old system disagrees with itself are reported, not reproduced.

## 5. Proof

1. Generate configurations: defaults, each value of each list, the limits of each dimension and one step on each side, then random combinations.
2. Run each one in the old system and in a reader of the converted package.
3. Compare: which properties are visible, which values are offered, which value is selected, each price line, the total, and whether the configuration is blocked.
4. Classify every difference and find its cause. A difference is never averaged away.
5. Keep a sample of the configurations as the conformance cases of the package.

Old systems often compute in binary floating point; OpenQuote Format computes in decimal. A difference of one cent on an amount can come from that alone. Decide the tolerance once, write it in the conversion report, and apply it to amounts only.

## 6. Report

A conversion is delivered with a report: what was converted, what was left out and why, the share of rules written as constants, decision tables, grids and expressions, the number of configurations replayed, and every remaining difference with its cause.

What could not be converted is left out entirely and listed. A half-converted product is worse than a missing one.

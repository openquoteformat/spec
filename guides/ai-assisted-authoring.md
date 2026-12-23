# Writing a tariff with an AI assistant

> Guide, not normative.

An AI assistant can read a paper tariff, an existing computer tariff, or both, and write an OpenQuote Format package from them. This guide says how to do it so that the result can be trusted.

To give a model everything it needs in one short read, with checked examples, use [the AI brief](ai-brief.md).

The principle is one sentence: **the assistant proposes, the proof decides.** Nothing the assistant writes is accepted because it looks right. It is accepted because the validator accepts it and because the conformance cases give the expected prices.

To have an agent run this method on its own, from a tariff and its PDFs to a verdict, use the conversion kit (the `agent-kit` repository): a skill, a few tools, and `oqf verdict`.

## 1. What each source is good for

Most suppliers have two descriptions of the same tariff, and neither is complete.

| Source | Trust it for | Do not trust it for |
|---|---|---|
| **Paper tariff** (PDF, catalogue, price list) | Names as people say them, how products are organised, what is a product inside another product, explanations, pictures, printed price tables, limits that are written | Rules that are not written: they exist only in people's heads or in the computer tariff |
| **Computer tariff** (spreadsheet, data of an existing configurator, ERP export) | Every rule, every limit, exact prices, dependencies between options | Meaning: labels are often cryptic, products inside products are flattened into long option lists |
| **Priced examples** (quotes, orders, results of the existing system) | Expected results: they become conformance cases | — |
| **People** (the supplier's technical office) | Answers to what the documents do not say | — |

When both descriptions are available:

- **prices, limits and rules come from the computer tariff**;
- **names, structure and meaning come from the paper tariff**;
- when they disagree, the assistant **does not choose**: it lists the disagreement for a person.

## 2. Method

1. **Inventory.** List the ranges, the products, and for each product what the sources contain (price tables, option lists, limits, notes). Nothing is written in the tariff yet.
2. **Skeleton.** Ranges, products, and **products inside products** (§3 below). Shared options go in a block.
3. **Properties and values.** One property per thing the user chooses or enters. Stable identifiers taken from the trade wording, not from positions in the source.
4. **Rules.** When a value is offered, defaults, required choices, limits, messages. Each rule is written from the source that states it.
5. **Prices.** Grids, fixed amounts, rates per measure, percentages. Every line gets a discount code.
6. **Meaning.** Semantic codes from the profile of the product type, and two wordings for each label: the trade wording, and a plain one for an end customer.
7. **Conformance cases.** Taken from priced examples that the assistant did **not** compute itself (§5).
8. **Check.** Validate, run the cases, read the differences, correct, repeat.
9. **Report.** What was converted, what was left out and why, every assumption, every open question.

## 3. Option or product inside a product

Paper tariffs usually show the structure that computer tariffs have lost. A pergola page that has a section "side screens" with its own fabric, colour and motor choices is describing a product inside a product.

| Write it as | When |
|---|---|
| **An option** (a property with a price) | A simple accessory priced inside the product: a remote control, a colour surcharge |
| **A component** (a product inside the product) | The thing has its own options or its own limits, or is also sold alone, or can be present several times |

A product placed in a component may itself contain products; there is no limit to the depth. Dimensions and colours that follow the parent are written as bindings, not typed twice.

**Restructure, do not copy.** A badly organised paper tariff sells as an "option" something that is really a product: a zip screen listed inside a pergola tariff with its own fabric, colour and motor, or an option whose choices contain other options. Model it as a component (a sub-product), not as the flat list of the paper. Do it when the thing has its own dimensions, options, motor or limits, is also sold alone, or can be present several times; do not do it for a simple accessory with one price. Example: "Side screen: none / zip screen 3 m / zip screen 4 m" with a fabric and a motor choice on the next page becomes a component `side_screen` that accepts the product `screen_zip`, its width bound to the pergola's width, instead of two options and a tangle of "if side screen" conditions. The paper's priced examples still have to come out to the cent; if restructuring changes a price, keep the paper's layout and report the question.

## 4. Rules for the assistant

1. **Never invent a number.** A price, a limit, a percentage is copied from a source, or it is not in the tariff.
2. **Keep the source of every number.** Add an extension member such as `"x-source": "catalogue 2026, p. 14, table 3"` to the table, value or rule. Readers ignore it; reviewers need it.
3. **Leave out what is not understood.** A rule that is half understood is not written. It goes to the list of open questions with the exact place in the source.
4. **Do not copy the layout of a source.** No cell position, no sheet name, no internal code of another system in the tariff. Describe the product, not the file it came from.
5. **Do not hide a disagreement.** Two sources that give two prices for the same thing are both reported.
6. **Prefer declared forms.** A grid, a fixed amount, a rate, a percentage. An expression only when no declared form fits.
7. **One fact, one place.** What several products share goes in a block; what differs goes in the constants of each product.
8. **Stop at the validator.** A tariff that the validator refuses is not delivered, whatever the reason.
9. **Write down a reading that cannot be avoided.** When a price has no meaning without a guess ("/m" with no length given), the guess is written, marked `"x-assumption": "…"` on the object concerned, and goes to the open questions.
10. **A mention the format cannot say becomes `"x-note"`.** It is kept next to what it is about, and is not lost.
11. **Note the source of a constant** in a member `"x-sources": { "<name of the constant>": "…" }` of the product or the block: a constant is a bare value and cannot carry a member itself.
12. **A number is a JSON number, never a text.** `71.67`, not `"71.67"`. A text is a text: every calculation that uses it gives `null` and every price answers "unavailable". The validator warns about it.
13. **Write no limit that the source does not give.** When the source gives none, none is written, the gap is reported, and the package is not declared usable until someone answers.
14. **When the source defines no discount code**, use one code per product family, and report it as a decision of the assistant.
15. **A date given only to the month** is written as the first of the month; the lost precision goes in an `"x-note"`.
16. **"On request"** ("sur demande", "consult us") is written with the price form `{ "onRequest": true }`, never with a made-up amount. A choice that the paper does not price but cannot be sold without asking is a rule with the effect `request`: "contact the supplier" is not an error, the status becomes `on-request`.
17. **A price valid only at exact dimensions** is a grid with `"lookup": "exact"` and `if_null(grid(…), ordinary price)`: where the grid has no cell, the ordinary price applies.
18. **A limit of the parent that depends on a child** is written as a rule of the parent, which may read the children (`c.width`, `sum_of(c, width)`). The property definitions of a parent do not read its children.
19. **An accessory shared by several children** (a sensor, a remote control) is an option of the parent, not of each child.
20. **A reduction is a negative line** (`"-45.00"`), never a discount code.
21. **A surcharge that discounts do not touch** ("net", "not discountable") carries `"net": true`.
22. **Several similar sides** (the four sides of a pergola, two screens per side) are written once, with `positions` and the aggregates `sum_of`, `count_of`, `any_of`… (Part 1 §6, §8.6).
23. **Descriptions with variants only from real texts.** A short and a long text in the source become `default` and `detailed`; a plain wording for the customer, a workshop note or the supplier's own wording become `simple`, `factory`, `supplier` only when the source has them. A text that must not reach the customer is `false` on that variant. Never write a text to fill a variant.
24. **Weights and eco-contributions.** When the paper gives weights (glass in kg/m², profiles in kg/m, a weight per model), write a `weight` measure (`KGM`). An eco-contribution is a line of kind `eco` with its `scheme` (codes in `profiles/vocabulary.json`, informative), one line per scheme; never leave it mixed into a price, never write a scheme the paper does not name. A VAT category printed on the paper is a `taxCategory` on the line.
25. **Visual from the profile.** For a product of a known profile, write `visual` with the `type` path and the members the profile recommends, mapped to the tariff's own properties and values. A member the tariff cannot supply is left out, not guessed.
26. **Ranges are a tree.** Families and sub-families become nested ranges; a range holds products or sub-ranges, never both.
27. **The version.** Every document says `"oqf": "0.3"` (0.4, the current version, adds nothing to a tariff: marked 0.3, it is read by the programs of 0.3 and of 0.4 alike). Every file of the package is listed in `manifest.json`, or the package is refused; no symbolic link, no ZIP with two entries of the same path, no JSON object with two members of the same name.
28. **Money.** `tariff.currency` is the ISO 4217 code of the amounts of the source; never convert. Dealer discounts and coefficients stay outside the tariff: in a conditions document a discount is from 0 to 100 and a coefficient is greater than 0.
29. **Versions of the tariff.** Once published, `tariff.json` and its included files are never modified: a correction is a new `tariff.version`. `print/`, `factory/`, media and translation catalogues may change without one.

## 5. Where conformance cases come from

A case computed by the assistant from the tariff it has just written proves nothing: the same mistake is on both sides. Cases must come from somewhere else:

| Origin | Value as proof |
|---|---|
| Results of the existing system, replayed on many configurations | Strongest: thousands of cases, every option exercised |
| Quotes and orders already issued by the supplier | Strong: real configurations |
| Worked examples printed in the paper tariff | Good: few, but chosen by the supplier |
| Computed by a person from the paper tariff | Good, slow |
| Computed by the assistant | None |

Without a priced example that the assistant did not compute, the package stays "written, validated, unproven": `oqf verdict` answers FAILED (no case), and that is right.

Cover, for every product: the defaults, each value of each option at least once, the smallest and largest dimensions, one step below and above each limit, and each message.

## 6. The loop

```
sources ──▶ assistant writes the package ──▶ validate ──▶ run the cases ──▶ differences
                     ▲                                                      │
                     └────────────── corrects, or asks a person ◀───────────┘
```

```bash
node ../tools/reader/bin/oqf.js validate path/to/package
node ../tools/reader/bin/oqf.js test path/to/package
```

To make the manifest of a package: `node ../agent-kit/tools/make_manifest.mjs path/to/package` (the `agent-kit` repository; `make-manifest.js` of the reader writes a 0.1 manifest). For a first trial, give `tariff.json` alone to the validator (a single document needs no manifest).

A difference has three possible causes, and the assistant must say which one it believes and why: the tariff is wrong, the case is wrong, or the sources disagree.

The work is finished when the validator accepts the package, every case passes, and the report lists what was left out.

## 7. Instructions to give the assistant

```
You are converting a supplier's tariff into an OpenQuote Format 0.3 package.

Read first, completely: the specification (spec/0.4/en/oqf-0.4.md), the JSON Schemas
(schemas/0.4/), the profile of each product type involved (profiles/), and one complete example
(examples/pergola/).

Sources, in order of authority:
- prices, limits, rules: the computer tariff, when there is one; otherwise the paper tariff;
- names, structure, products inside products, explanations: the paper tariff;
- expected results: the priced examples supplied. Never compute an expected result yourself.

Rules:
1. Never invent a number. Every price, limit and percentage carries "x-source" with its exact origin.
2. What you do not understand, you leave out and list as an open question with its place in the source.
3. When two sources disagree, report both. Do not choose.
4. No trace of the layout of a source: no cell position, sheet name or internal code of another system.
5. Use a component (a product inside a product) when the thing has its own options or limits, is also
   sold alone, or can be present several times. Otherwise use an option.
6. Prefer grids, fixed amounts, rates and percentages to expressions.
7. Shared definitions go in blocks.
8. A reading you had to guess is written and marked "x-assumption", and goes in the questions. A mention of
   the paper that the format cannot say is "x-note". A number is a JSON number, never a text. "On request"
   is { "onRequest": true }. No limit that the source does not give.
9. Descriptions with variants only from texts the source has. Weights as a "weight" measure (KGM); each
   eco-contribution as an "eco" line with its "scheme", never mixed into a price. "visual" from the profile of
   the product type. Ranges nested as a tree. A thing sold as an "option" that has its own options or limits
   is a component (restructure the paper's flat layout).
10. Every document says "oqf": "0.3". Every file of the package is listed in the manifest; no symbolic link, no JSON
   member twice. "currency" is that of the source.

Work in this order: inventory, skeleton, properties and values, rules, prices, meaning, cases.
After each step run the validator; after prices run the cases. For each difference, state whether you
believe the tariff, the case or the sources are at fault, and why.

Deliver: the package; a report with what was converted, what was left out and why, every assumption,
every open question, and the validator and case results as printed.
```

## 8. Limits

- **Tables read from a PDF can be wrong** (a shifted column, a merged cell). This is what the conformance cases are for: a grid is trusted when cases that cross it pass.
- **An assistant does not know the trade's unwritten rules.** It can only find that a rule is missing when a case fails.
- **A computer tariff can hold fake prices** (a huge amount that means "on request") and branches that are never reached. Look for them before trusting its prices.
- **A generated formula is understood by making it compute on simple inputs, not by reading it.**
- **Rights.** Converting a document requires the right to use it. A supplier converts its own tariff; anyone else needs the supplier's agreement.

## 9. Comparing two descriptions of the same tariff

The same tariff often exists twice, on paper and as a computer file, and the two are rarely of the same date. To compare them:

1. **Write down the date of each source.** A gap between two dates explains many differences.
2. **Link the products** by their name, then by their base price; **link the options** by their meaning, one by one. Do not link by position.
3. **Compute on both sides** with the reader, on dimensions you choose: the defaults, the minimum charged exactly, just below it, a large size.
4. **For each difference give the two amounts and their ratio.** A ratio that is the same over the whole tariff points to a general increase between two versions, not to a mistake.
5. **Sort the differences:** increase, rounding, a rule that one side lacks, a fake price, a real disagreement.
6. **List what each source has that the other does not**: a limit, an option, a rule, a picture, a name.

Two tools do the mechanical part. `agent-kit/tools/reconcile_numbers.mjs` brings a package and the paper together by their numbers, with no reading of meaning: the prices found, the page of each table, a constant ratio between the two. `oqf bench` replays a table of printed prices (one row per price, with its page) against the package, and says when every gap has the same ratio. What they cannot decide is recorded as a question for a person (`agent-kit/tools/questions.mjs`). See the conversion kit (the `agent-kit` repository).

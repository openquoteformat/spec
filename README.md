# OpenQuote Format

> Status: **working draft 0.1**: nothing here is final. Short name: **OQF**.

An open format to describe **configurable products and their prices**: what can be chosen, what can be made, what it costs.
A supplier publishes a tariff once; every program (quoting tool, configurator, web shop, 3D viewer) reads it, computes **the same price to the cent**, shows it its own way, and sends the order without re-keying.

The format was designed for **made-to-measure products**: windows, doors, shutters, blinds, awnings, pergolas, gates, garage doors, where no common format exists. These products have several dimensions, options that depend on or exclude one another, and a price computed from all of them. Nothing in the format is specific to them, so it can describe other configurable products.

## What a tariff contains

| Brick | Role |
|---|---|
| Product | Something that is configured and priced |
| Block | What several products share, written once |
| Property | What the user chooses or enters: a choice, a number, yes/no, a text |
| Value | One choice of a list, with its price if any |
| Component | A place for **another product** (a product inside a product, to any depth) |
| Table | A price grid with one or several dimensions, or a data table |
| Rule | Forbids, warns or informs, with a message; a table of combinations says which options exclude one another |
| Price line | An amount with its discount code |

## The three repositories

| Repository | Content |
|---|---|
| **spec** (this one) | The specification, JSON Schemas, examples, conformance suite, profiles, guides |
| [tools](https://github.com/openquoteformat/tools) | The reference reader and CLI `oqf` (validate, evaluate, test, order, verdict, price bench), and the local viewer `oqf-view`. JavaScript, no dependency |
| [agent-kit](https://github.com/openquoteformat/agent-kit) | A kit that lets an AI agent convert a supplier's tariff (PDFs, spreadsheets) into an OQF package and prove the result |

Check them out side by side (`spec/`, `tools/`, `agent-kit/`): the tools and the kit read the conformance suite, the examples and the vocabulary of this repository.

## Layout of this repository

| Path | Content |
|---|---|
| [spec/0.1/](spec/0.1/) | **The specification**, in three parts, normative: [0 Foundations](spec/0.1/en/part-0-foundations.md), [1 Core](spec/0.1/en/oqf-0.1.md), [2 Order](spec/0.1/en/part-2-order.md) |
| [spec/0.1/en/notes/](spec/0.1/en/notes/) | Design notes and open issues, module by module (not normative) |
| [schemas/0.1/](schemas/0.1/) | JSON Schemas (draft 2020-12) of the documents |
| [examples/](examples/) | Complete tariffs with conformance cases whose expected results were computed by hand |
| [conformance/0.1/](conformance/0.1/) | Conformance suite: tariffs a reader must accept and evaluate, tariffs a validator must refuse |
| [profiles/](profiles/) | Shared vocabulary per product type (pergola, screen, roller shutter, window...) |
| [guides/](guides/) | How to write a tariff, how to convert an existing one, how to use an AI assistant to do it; [the brief for an AI model](guides/ai-brief.md), a short, checked summary to give to a model |

## Try it

With the `tools` repository next to this one:

```bash
node ../tools/reader/bin/oqf.js validate examples/pergola/tariff.json
node ../tools/reader/bin/oqf.js test examples/pergola/tariff.json examples/pergola/cases.json
node ../tools/reader/bin/oqf.js order examples/pergola/tariff.json examples/pergola/order.json
node ../tools/reader/bin/oqf.js bench examples/pergola/tariff.json examples/pergola/cases.json
node ../tools/viewer/bin/oqf-view.js examples/pergola/tariff.json     # then open the address it prints
```

## Checks

```bash
(cd ../tools/reader && node --test)                  # reader tests, conformance suite, examples
node guides/tools/check-ai-brief.mjs                 # every JSON example of the AI brief
(cd schemas/0.1 && npm install --no-save ajv@8 && node check.mjs)   # schemas against the reader and the fixtures
```

## Examples

| Example | Shows |
|---|---|
| [roller-shutter](examples/roller-shutter/) | One block shared by two products, priced options, conditional defaults, a table-driven colour list, per-area and percentage prices, two options that exclude each other, an order-stage property, a dealer charge |
| [pergola](examples/pergola/) | **Products in a product**: side screens placed by the user, a front screen brought by an option; the same screen is also sold alone |
| [window](examples/window/) | A casement window with a roller shutter as a component (the shutter's `visual` has `mount: "top"`), a visual for the 3D renderers, weight and eco per scheme |
| [entrance-door](examples/entrance-door/) | An entrance door: panel model, hand and swing, colours, a visual, weight and eco per scheme |
| [showcase](examples/showcase/) | A showcase package with one simple and one complete product for every product family (24 products, 93 cases), English and French inline |
| [bicycle](examples/bicycle/) | Another trade, **three levels** (bike → wheel → tyre), several instances of one component, a rule that reads two levels up |

## Principles

1. **One result everywhere.** Evaluation is a pure function, in decimal arithmetic, checked by conformance cases shipped with each tariff.
2. **Nothing silent.** No value is selected, corrected or priced at zero without the tariff saying so.
3. **The tariff describes, the program displays.** No screen layout in the format.
4. **Dealer conditions stay outside.** Discounts and coefficients are applied line by line, per discount code. So do the supplier agreements (promotions, net prices, a franco), which act on the purchase price only.
5. **Designed from the trade**, not from any existing proprietary format.
6. **A published version never changes.** A correction is a new version.

## Licensing

| Part | Licence |
|---|---|
| Specification text (`spec/`, `guides/`, `profiles/` including the vocabulary, READMEs) | [CC BY 4.0](LICENSE) |
| `schemas/`, `examples/`, `conformance/` | [CC0 1.0](schemas/LICENSE) (a `LICENSE` file in each of the three folders) |

The text may be shared and adapted with attribution; the schemas, examples and conformance fixtures are public domain, so they can be copied into any product without conditions.

## Implementation promise

Anyone may implement the specification (readers, writers, converters; closed or open source) free of charge, and the maintainer will not assert any rights against conforming implementations. The name "OpenQuote Format" and any "OQF" conformance label stay controlled by the maintainer: use the name to describe compatibility, not to imply endorsement. See [PATENTS.md](PATENTS.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md) (Signed-off-by and a contributor licence).

For AI coding agents: read [AGENTS.md](AGENTS.md).

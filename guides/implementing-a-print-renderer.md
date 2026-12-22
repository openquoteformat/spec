# Implementing a print renderer

> Guide, not normative. The rules are in [Part 3, Print](../spec/0.2/en/part-3-print.md) (especially §5, §7, §10 and §13) and in the [function reference](../spec/0.2/en/annex-a-functions.md).

For a software publisher who wants to print OpenQuote Format tariffs from its own program: a quoting tool, a configurator, a web shop. Printing is an **optional module** (Part 0 §4.5): a reader that ignores `print/` stays conformant. This guide is a route through what a **print renderer** must do (Part 0 §4.2: it implements Part 3 and Annex A, asks every amount of a reader of level 1, marks every amount, and offers the check).

You already need a reader of level 1 ([implementing a reader](implementing-a-reader.md)). The reference implementation is the folder `print/` of the [tools repository](https://github.com/openquoteformat/tools): a small JavaScript program.

## 1. The six pieces

```
package ──▶ load print/ ──▶ templates ──▶ HTML (every amount marked) ──▶ engine ──▶ PDF
                │               │ price tags ask ▲                                   │
                │               ▼                │                                    ▼
                │            your reader ────────┘                                 check
                └──▶ hashes, rights, rules P1–P9 (validate)
```

| Piece | Specification | What it is |
|---|---|---|
| The package loader | Part 3 §2, §3 | reads `print/manifest.json`, chooses a model, checks the hash of every file of `print/` against the package manifest |
| The template engine | Part 3 §5 | **Liquid** with layouts and blocks (LiquidJS in the reference implementation; any engine that gives the same output on the examples of Annex A) |
| The catalogue of functions | Annex A, `print/0.2/functions.json` | the tags and filters you must provide, with their French aliases |
| The Markdown pipeline | Part 3 §6 | pages with front matter, the short syntax `[grid …]`, `{price …}`, `:::` blocks |
| The PDF step | Part 3 §8, §10 | paper and margins from the CSS, wait for `window.oqfReady`, an engine that prints the print media |
| The check | Part 3 §13 | replays every amount and looks for it in the PDF |

## 2. The rule that matters: the renderer never computes a price

Every amount comes from your reader, and every amount is written as an element that can be asked again (Part 3 §7.2):

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37"
      data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388.00 €</span>
```

So a tag such as `{% price product: "vr_alu37", width: 1200, height: 1500, operation: "radio" %}` does three things: it builds an input, it calls your `evaluate` (Part 1 §11), and it writes the line's amount with `data-amount`, `data-product`, `data-input` and `data-line`. Grids, `from`, `minimum`, `surcharge`, `example` and the option tags are the same idea with other marks (`data-x`, `data-y`, `data-versus`, `data-component`). The only arithmetic allowed is choosing the smallest of amounts the reader has already given.

## 3. Build the functions from the catalogue

`functions.json` is the single source: names (English), French aliases, parameters, rights, short-syntax order, and **examples with their expected output in both languages**. Use it three ways:

1. **Generate your alias tables** from it: `produit` is `product`, `grille` is `grid`, `largeur` is `width`. Both forms must give the same output.
2. **Generate your documentation** from it, as this site does for the [function reference](https://openquoteformat.org/functions/).
3. **Use its examples as tests.** Each example names a package of `examples/`, a template and the expected output. Render the template with the language of the example and compare the DOM (attribute order and white space between tags are not significant, Annex A.1). When all examples pass in English and French, your functions agree with the reference.

Start with the cheapest functions (`product`, `label`, `euros`, `mm`, `percent`), then `price`, `from`, `grid`, then the options, then the rest. An error must be visible in the document and counted in the report, and never replaced by a made-up amount (Part 3 §5.6).

## 4. The conformance suite

`conformance/0.2/print/` holds complete packages (Part 3 §15):

- `valid/…`: a validator must accept them (no violation of P1 to P9), and a renderer must build and check them.
- `invalid/rule-P*-…`: one package per rule, each refused for the single reason in its folder name: a hand-written amount (P1), a file of `print/` missing from the manifest (P3), a library whose hash differs (P5), a target that does not match the tariff (P7), a function called without its right (P8), an amount printed outside a mark (P9). `conformance/0.3/print/` adds what 0.3 refuses, a tariff that is not in `EUR` (P7).

A validator reports each violation with its rule number. P8 needs a static look at the templates: list the functions each model calls and compare with the rights it declares (the catalogue gives the rights of each function).

## 5. The PDF step

Any engine that implements CSS Paged Media will do. It must read the size and margins from the CSS, print backgrounds, use the **print** media, and **wait** until `window.oqfReady === true` when the page carries a script (Part 3 §10.1). Cut the network while you render, and refuse files outside the folder of the document; if your engine cannot, refuse a document that contains a script (Part 3 §2.3). Do not let it shrink the content to fit another paper. The reference implementation drives headless Chrome over the DevTools protocol (`Page.printToPDF` with `preferCSSPageSize`), and has been tested with Gotenberg and Paged.js; the [engines table](https://openquoteformat.org/print/#engines) lists what each does and does not do. Two points matter:

- A **table of contents with page numbers** cannot use `target-counter()` in Chrome: make two passes. Print once, read the page of each link target from the PDF destinations, write the numbers in the HTML, print again.
- A **grid wider than the paper** is cut without a warning by every engine. This is why the check counts the amounts in the PDF.

## 6. The check

The check proves that the document says what the tariff says (Part 3 §13). It does eight things; the first two are the heart:

1. **Replay**: for every element with `data-amount`, call your reader again from `data-product` and `data-input`, and compare to the cent. Zero difference.
2. **Text of the PDF**: extract the text (`pdftotext`) and find each printed amount, as many times as it is printed.
3. No amount outside a mark; 4. links; 5. pages and sizes; 6. no raw identifiers; 7. hashes of `print/`, no network address and no blocked request; 8. no visible error.

Write the report as JSON (Part 3 §13.2) and signal failure with a non-zero exit code. A document that fails the check must not be presented as a result of the module.

## 7. A route that works

1. Load a package; read `print/manifest.json`; verify hashes. Pass the `valid/` and `invalid/` packages as a validator.
2. Plug in your template engine and the layouts and blocks of §5.2. Render `price`, `from`, `grid` for one example; look at the HTML.
3. Add functions until every example of `functions.json` passes in both languages.
4. Add the Markdown pipeline and the short syntax; render the example catalogues.
5. Add the PDF step and the check. Run it over the [gallery](https://openquoteformat.org/print/gallery/) examples: they are the examples of `spec/examples/`, with 0 mismatch expected.

Related guides: [print your tariff](print-your-tariff.md), [write a print model](write-a-print-model.md).

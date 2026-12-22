# Print your tariff

> Guide, not normative. The rules are in [Part 3, Print](../spec/0.2/en/part-3-print.md) and in the [function reference](../spec/0.2/en/annex-a-functions.md).

For a supplier, a dealer or a software publisher who has an OpenQuote Format tariff and wants a **price list, a product sheet or a catalogue as a PDF**, in one or several languages, with prices that cannot drift from the tariff.

## 1. What you get

A package that carries a folder `print/` (Part 3 §2) can be printed. The folder holds **print models**: templates, Markdown pages, styles, fonts, images. A model never contains a price. It contains tags such as `{% grid %}` or `{% price %}` that **ask the reader** for the amount when the document is made, and mark every amount they write. At the end a **check** replays every printed amount through the reader and looks for it in the text of the PDF.

```
tariff + print/ model ──▶ build ──▶ HTML ──▶ pdf ──▶ PDF ──▶ check ──▶ "every amount agrees"
        (the reader answers every price)        (an engine)       (replay + text of the PDF)
```

If the supplier changes the tariff and prints again, the numbers follow. If a model contains an amount typed by hand, the check says so (rule P9).

## 2. What you need

- Node 22 or later, and the two repositories side by side: `spec` (the examples) and `tools` (the reader and the print tool).
- `cd tools/print && npm install` (once). Dependencies of the print tool: LiquidJS, markdown-it, pdf-lib, a QR code library.
- Google Chrome or Chromium for the PDF (set `OQF_CHROME` if it is not found), and `pdftotext` and `pdfinfo` (poppler) for the check.

Gotenberg (a conversion server over Chromium) and Paged.js (vendored in the tool) are optional engines; Chrome is the default.

## 3. Print an example in three commands

The examples of `spec/examples/` that carry a `print/` folder (a classic price list, a modern product sheet, a catalogue, in English and French) are the quickest way to see the chain work. Run these from `tools/reader`:

```
node bin/oqf.js print build ../../spec/examples/roller-shutter price-list --language en --out /tmp/shutters
node bin/oqf.js print pdf   /tmp/shutters --out /tmp/shutters/price-list.pdf
node bin/oqf.js print check ../../spec/examples/roller-shutter /tmp/shutters --pdf /tmp/shutters/price-list.pdf
```

1. **`build`** reads the package and the model, asks the reader for every amount, and writes `main.html`, the images and `report.json` in `--out`.
2. **`pdf`** turns the HTML into a PDF. The paper and the margins come from the CSS of the model (`@page`).
3. **`check`** replays every amount and compares it to the cent, looks for each amount in the text of the PDF, and ends with `check: OK`, or with the exit code 3 and the list of gaps.

Other models of the same package: `product-sheet`, `catalogue`. Other language: `--language fr`. Other paper: `--paper A3-landscape`, for a model whose manifest declares that paper in `formats` (rule P6; the pergola example declares A3 landscape, the roller-shutter does not).

Open `main.html` in a browser to see the screen version; `oqf print preview <package>` serves a live preview of Markdown pages while you write them.

## 4. Read the verdict

`report.json` and the output of `check` follow Part 3 §13.2. The check passes when these lists are empty: `replay.mismatches` (an amount that the reader no longer gives), `pdf.missing` (an amount that is not in the PDF, for example a grid cut by the engine), `unmarked` (a number with a currency symbol outside a mark), `links.broken`, `resources.remote` (an address outside the package, or a request blocked because the network is cut while the document is rendered, Part 3 §2.3), `hashes.bad` (a file of `print/` that is not the one listed in the package manifest) and `errors` (a visible error in the page).

| The check says | Usually |
|---|---|
| `mismatches` | the tariff changed since the HTML was built: build again |
| `missing` | a table is wider than the paper: use landscape, a named A3 page, or the `dense` style (Part 3 §8.5) |
| `unmarked` | an amount was typed in a template: use `{% price %}` or declare it with `{% manual %}` (Part 3 §7.4) |
| `hashes.bad` | a file of `print/` changed: list its new `sha256` in the manifest of the package (rule P3) |
| `resources.remote` | a style, an image or a script asks for something outside the folder of the document: put the file in `print/` |

## 5. Print everything the package offers

`oqf print validate <package>` checks the rules P1 to P9 of Part 3 §15 on the folder `print/`. To make every model of every example in both languages, with the check, use the script of the print tool:

```
node ../print/bin/render-examples.mjs /tmp/gallery --engines chrome --languages en,fr
```

The result is the [gallery](https://openquoteformat.org/print/gallery/) of this site: one PDF per example, model and language.

## 6. Print your own tariff

1. Copy the folder `print/` of the closest example into your package, and the model you like best. Pick a look in the [gallery](https://openquoteformat.org/print/gallery/).
2. In `print/manifest.json`, set `target.tariff` to the id of your tariff and `target.versions` to the versions it accepts (rule P7). The tariff must be in `EUR`: a print of another currency is refused.
3. Replace the products named in the templates (`vr_alu37`, …) with yours: the [function reference](https://openquoteformat.org/functions/) says what each tag takes.
4. Put your logo and fonts under `print/images/` and `print/fonts/`; they are files of the package, never addresses (rule P2).
5. List every file of `print/` with its `sha256` in `files` of the package manifest, and add `"modules": ["print"]` (Part 1 §1.1).
6. Run `oqf print validate`, then build, pdf and check as above.

Next: [write a print model](write-a-print-model.md), or [implement a print renderer](implementing-a-print-renderer.md) if you make software.

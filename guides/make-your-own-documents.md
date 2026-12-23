# Make your own documents from a supplier's tariff

> Guide, not normative. The rules are in [Part 5, Dealer edition](../spec/0.4/en/part-5-edition.md) (working draft 0.4).

For a **dealer** who has the OpenQuote Format tariff of a supplier and wants a price list of its own: its favourites, its names, its logo, its sale prices. Suppliers and networks will find what concerns them in sections 5 and 8.

## 1. How it works

You never change the tariff. You write your choices in **one file beside it**, `dealer-settings.json`, and the tool applies them. When the supplier publishes the next tariff, you give the same file again.

```
tariff of the supplier ─┐
                        ├──▶ build ──▶ HTML ──▶ pdf ──▶ PDF ──▶ check
dealer-settings.json ───┘
```

The file holds your discounts. **Keep it for yourself**: give your documents, not this file.

## 2. See it work

Install the tools as in [Print your tariff](print-your-tariff.md), section 2. The example [dealer-edition](../examples/dealer-edition/) makes three documents from one tariff. From `tools/reader`:

```
node bin/oqf.js print build ../../spec/examples/showcase --settings ../../spec/examples/dealer-edition/both.json --out /tmp/both
node bin/oqf.js print pdf   /tmp/both --out /tmp/both/document.pdf
node bin/oqf.js print check ../../spec/examples/showcase /tmp/both --pdf /tmp/both/document.pdf --settings ../../spec/examples/dealer-edition/both.json
```

`check: OK` means that every price printed is the sale price that the reader gives. Do it again with `supplier.json` and `white-label.json`, or with `--language fr` on `build` and on `check`.

## 3. Write your file

The viewer (`tools/viewer-html`) writes the favourites and the names for you: open the tariff, mark products with the star, open **My settings**, save. Then complete the file with your company and your conditions:

```json
{ "oqf": "0.4",
  "company": { "name": "Harbour Home", "address": "4 Quay Street\nAB1 2CD Exampleton", "phone": "+44 20 7946 0000",
               "legal": [ { "label": { "en": "Company number", "fr": "Numéro d’entreprise" }, "value": "00000000" } ] },
  "conditions": { "demo": [ { "oqf": "0.4", "layer": "dealer", "supplier": "demo",
                              "codes": { "*": { "discounts": ["40", "5"], "coefficient": "2.1" } } } ] },
  "editions": { "demo_shutters": { "oqf": "0.4", "tariff": { "id": "demo_shutters" },
      "marks": [ { "target": { "product": "vr_alu37" }, "uses": ["favorite"] } ],
      "names": { "en": { "products.vr_alu37.label": "Comfort shutter 37" },
                 "fr": { "products.vr_alu37.label": "Volet Confort 37" } },
      "identity": { "signature": "both" },
      "print": { "content": "favorites", "prices": "sale", "language": "en" } } } }
```

- `conditions` is by supplier (`supplier.id` of the tariff), `editions` by tariff (`tariff.id`). One file serves all your suppliers.
- The logo is written in the file, in `company.logo`, as a `data:` address in base64. On macOS or Linux: `echo "data:image/png;base64,$(base64 < logo.png | tr -d '\n')"`. 600 pixels wide is enough.
- Without conditions for the supplier, the tool prints the list prices, and the document says so.

## 4. Choose what is printed

| You want | Write |
|---|---|
| everything | `"content": "all"` |
| your favourites | `"content": "favorites"`, and marks with the use `favorite` |
| a selection for this document | `"content": "marked"`, and marks with the use `print` |
| a whole range | a mark whose target is `{ "range": "renovation" }` |
| an option or a value left out | a mark with `{ "property": "operation", "value": ["solar"] }` and the use `omit`. The document says that it exists |
| no price | `"prices": "none"` |

A charge that the supplier makes to you alone (a reinforced pallet, for instance) has no sale price: the tool leaves it out and tells you.

The model has options too: cover, table of contents, page breaks, title, introduction, terms. They go in `print.options`, and the texts by language in `print.texts`. The list is in `tools/print/models/dealer/settings.json`.

## 5. Choose who signs

| `signature` | The document bears |
|---|---|
| `both` | your name and the supplier's |
| `supplier` | the supplier alone |
| `dealer` | you alone (white label) |
| `neutral` | nobody |

`dealer` and `neutral` take the supplier out: **you need its agreement**. A supplier can write its decision in its tariff or in your conditions (`whiteLabel`: `forbidden`, `allowed` or `required`). When it has said nothing, you declare that you have the agreement, in your own name:

```json
"identity": { "signature": "dealer", "declaration": { "date": "2026-12-22", "company": "Harbour Home" } }
```

Without the right, the tool keeps both names and says so. Rename the tariff too (`tariff.label`): its title often holds the name of the supplier. The check looks for what remains of that name in the text; it cannot read a picture, so look at the pictures yourself.

## 6. Several languages

Give each name in each language of your documents. A name that you gave in one language only is used in the others too: a product keeps one identity. `--language` chooses the language of a document without changing the file.

## 7. When the tariff changes

Give the same file with the new tariff. The viewer tells you which products are new and which marked products are gone; your marks and names for those are kept, in case they come back. Print again: each page bears the version and a reference of the tariff it was made from.

## 8. A network and its branches

A network gives its look and lets each branch sign. It writes an edition with its logo (`identity.network`), its colours (`print.colors`) and what it fixes (`locked`), without a company and without a declaration, and puts it in the package as `edition/edition.json` (Part 5 §8.2). Each branch opens the package with its own settings file.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "identity": { "network": { "name": "Horizon Network" } },
  "print": { "colors": { "primary": "#1f5a43", "secondary": "#b8862b" } },
  "locked": ["identity.network", "print.colors"] }
```

A package that you give never holds conditions, agreements nor a settings file (rule E7).

## 9. What the tool may say

| Message | What to do |
|---|---|
| the signature "dealer" is blocked | get the agreement of the supplier, then add the declaration, with the exact name of your company |
| no sale conditions for this supplier | add `conditions` under the `supplier.id` of the tariff |
| nothing is left to print | mark products, or choose `"content": "all"` |
| not printed, a charge to the dealer | nothing: it is for you, not for your customer |
| a colour becomes another | nothing, or choose a darker colour: the text had to stay readable |
| `names_left` in the report | a name of the supplier remains: rename the text that holds it |

Next: [Print your tariff](print-your-tariff.md) for the verdict of the check, [Write a print model](write-a-print-model.md) for a layout of your own.

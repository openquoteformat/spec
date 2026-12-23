# Dealer edition: one tariff, three documents (Part 5)

A fictitious dealer, **Harbour Home**, sells the products of the [showcase tariff](../showcase/) (supplier **Example Openings Ltd**, fictitious too). It makes three documents from that one tariff, which is not touched. This folder holds no tariff: only what the dealer writes beside it.

| File | Who signs | Products | Prices | Also shows |
|---|---|---|---|---|
| `supplier.json` | the supplier alone (`supplier`) | the favourites | `list`: those of the tariff | what the supplier itself would print, with its logo (`supplier.media`) |
| `both.json` | the dealer, with the supplier (`both`) | the favourites: a range and two products | `sale` | one product renamed in three languages, a title and a subtitle per language, a new page for each range |
| `white-label.json` | the dealer alone (`dealer`) | those marked `print` | `sale` | the declaration of the dealer, its own names for the tariff and its products, its colours, a page of introduction, a motor left out and named (rule E5) |

A dealer keeps **one** settings file. There are three here only to compare three results: company and conditions are the same in each.

## Make them

From `tools/reader`, with `spec` and `tools` side by side:

```bash
node bin/oqf.js print build ../../spec/examples/showcase --settings ../../spec/examples/dealer-edition/both.json --out /tmp/both
node bin/oqf.js print pdf   /tmp/both --out /tmp/both/document.pdf
node bin/oqf.js print check ../../spec/examples/showcase /tmp/both --pdf /tmp/both/document.pdf --settings ../../spec/examples/dealer-edition/both.json
```

Add `--language fr` or `--language de` to `build` and to `check` for the other languages.

## What to see

The conditions are the same for every code: 40 % then 5 %, and a coefficient of 2.1. Each line is rounded to the cent after the discounts, then after the coefficient.

| Printed | List | Purchase | Sale |
|---|---|---|---|
| `rs_comfort`, 600 × 800 | 172.00 | 172.00 × 0.60 × 0.95 = 98.04 | 98.04 × 2.1 = **205.88** |
| `rs_comfort`, anthracite slats | 35.00 | 35.00 × 0.60 × 0.95 = 19.95 | 19.95 × 2.1 = **41.90** |
| `aw_comfort`, LED lighting | 340.00 | 340.00 × 0.60 × 0.95 = 193.80 | 193.80 × 2.1 = **406.98** |

- The purchase price is in none of the documents, nor in their source.
- `white-label.json`: the check looks for the name of the supplier in the text, the title and the properties, and finds none (`names_left` is empty). Take `declaration` out: the document names the supplier again, and the tool says why (rule E3).
- The extension brackets and the reinforced pallet are charges of the supplier to its dealer (`lineVisibility: "dealer"`). They are in `supplier.json`, with their list price, and in neither of the others: they have no sale price, and "included" would be a promise (Part 5 §9.3).
- The colour `#b8862b` is too light for a price on white: the tool darkens it for the text and says so (§9.5).

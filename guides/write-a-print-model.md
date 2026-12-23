# Write a print model

> Guide, not normative. The rules are in [Part 3, Print](../spec/0.4/en/part-3-print.md); every tag and filter is in the [function reference](../spec/0.4/en/annex-a-functions.md).

A **print model** is one way of printing a tariff: a price list, a product sheet, a catalogue. This guide builds one from nothing, with the fictitious roller-shutter example (`spec/examples/roller-shutter`).

## 1. Where a model lives

```
print/
  manifest.json                      the models, the paper, the rights
  models/price-list/
    settings.json                    style, paper, footer, what to show
    main.liquid                      the template (or pages/*.md for a Markdown model)
    style.css                        the look of this model
  shared/layouts/flow.liquid         an outer layout shared by models
  shared/theme.css                   colours and fonts shared by models
  locales/fr/…                       French variants of any file above
  data/spec.json                     tables to print with matrix, cell, price_text
  images/  fonts/  libs/             files of the package, never addresses
```

Everything in `print/` is a file of the package: it is listed with its `sha256` in `files` of the package manifest, and a change of one byte is a new version of the package (Part 3 §2.2).

## 2. Declare the model

In `print/manifest.json`, a model is one entry of `models`:

```json
{
  "id": "price-list",
  "label": { "en": "Price list (classic)", "fr": "Liste de prix (classique)" },
  "pattern": "price-list",
  "scopes": ["tariff"],
  "default": true,
  "path": "models/price-list/",
  "page": { "size": "A4", "orientation": "portrait" },
  "template": "main.liquid",
  "rights": ["price.compute", "tariff.read"]
}
```

- `pattern` says what the model is for: `price-list` (the whole tariff), `product-sheet` (one product), `catalogue` (pages), `dense-list`. It is a label for people and tools; the models of the gallery use it.
- `scopes` says what the model prints: the `tariff`, a `product`, a range.
- `template` is a Liquid file; a Markdown model uses `pages` instead (§5).
- `rights` lists what the template may call (`tariff.read`, `price.compute`, `forms.fill`, …). A template that calls a function whose right is not declared is refused (rule P8).

## 3. Write the template

The template is [LiquidJS](https://liquidjs.com/) (the language of Shopify and Jekyll, close to Twig). It extends a layout and fills its `body` block:

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <h1>{{ tariff.label }}</h1>

  <h2>{{ "vr_alu37" | product }}</h2>
  <p>{% from product: "vr_alu37" %}</p>

  {% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500" %}
  {% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
  {% example product: "vr_alu37", width: 2300, height: 2100, operation: "radio" %}
{% endblock %}
```

- A **filter** (`{{ "vr_alu37" | product }}`) finds or formats a value. A **tag** (`{% grid … %}`) writes a block of HTML. Both are listed, with their parameters and a worked example, in the [function reference](https://openquoteformat.org/functions/).
- Every amount comes from the reader. You cannot, and must not, type one: rule P1 refuses a template that holds a hand-written amount, and the check finds amounts outside a mark (P9).
- Names are English. The French aliases (`{% grille produit: "vr_alu37" %}`) give the same output; use either, even in the same file.
- What a template receives (`tariff`, `lang`, `paper`, `settings`, `data`, …) is in Part 3 §5.5.

### Style

`settings.json` gives the model its look. The classes `oqf-*` are the contract between the tags and the CSS (Part 3 §4.3); a model adds its own classes and style sheet:

```json
{
  "id": "price-list",
  "css": ["style.css"],
  "paper": "A4-portrait",
  "theme": { "--oqf-accent-color": "#1f4d3a" },
  "show": { "cover": true, "contents": true },
  "footer": { "left": "Aldermere", "right": "{pagination}" }
}
```

The same tags with another style sheet give a **classic** list (serif, rules, tables), a **modern** sheet (sans-serif, generous space, strong colours), an **inventive** magazine page (big photographs, asymmetric grids), a **catalogue** or a **dense list** (small type, many columns). The [gallery](https://openquoteformat.org/print/gallery/) shows each of them.

## 4. Languages

Print the same model in several languages in two steps:

1. The tags follow the language of the build: labels, number formats (`1 234,50 €` in French, `1,234.50 €` in English) and sentences generated from price forms.
2. The text you write follows `lang`, either inline (`{% if lang == "fr" %}Tarif{% else %}Price list{% endif %}`) or by a **variant file**: `print/locales/fr/models/price-list/main.liquid` replaces the base file when you build with `--language fr`. `fr-BE` is tried before `fr`, then the default language (Part 3 §6.6). A model that has no variant prints the base text.

`defaultLocale` and `locales` in the manifest say which languages the model offers.

## 5. A model written in Markdown

A **page model** is a folder of Markdown pages, one sheet each, in order of their file names. An author who is not a developer can write one. The tags have a short form (Part 3 §6.3):

```markdown
---
title: Roller shutters
paper: A4 portrait
---
# Alu 37 roller shutter

[grid vr_alu37 widths=800-1600 dividers=auto]

Starting at {price vr_alu37.base min}. With the radio operation: {price vr_alu37.operation.radio w1200 h1500}.

[options vr_alu37 operation columns=2]

::: note Good to know
Prices are in euros, excluding tax.
:::
```

In the manifest this model has `"pages": ["pages/01.md"]` (an array of the page files) instead of `"template"`, and its pages can have their own paper in the front matter (`paper: A3 landscape`): the printer merges them into one PDF.

## 6. Tables from `data/`

A table that is not a price grid, such as a colour supplement, is a file of `print/data/`, offered to templates as `data.<file>`:

```json
{ "matrix": { "groups": [{ "product": "win_basic", "table": "win_basic_price", "rows": "900-1500", "columns": "800-1500" }] } }
```

```liquid
{{ data.spec.matrix | matrix }}
```

`matrix` prints a table made of price grids, with a selection of rows and columns; `cell` and `price_text` print one value of a table, as a number or as `+8 %`. Each amount stays marked and is replayed by the check.

## 7. Check what you wrote

```
node tools/reader/bin/oqf.js print validate spec/examples/roller-shutter          # rules P1 to P9
node tools/reader/bin/oqf.js print build    spec/examples/roller-shutter price-list --out /tmp/out
node tools/reader/bin/oqf.js print pdf      /tmp/out --out /tmp/out/price-list.pdf
node tools/reader/bin/oqf.js print check    spec/examples/roller-shutter /tmp/out --pdf /tmp/out/price-list.pdf
```

`validate` reads your files; `check` reads the result. A model is finished when both are silent. The next steps: [print your tariff](print-your-tariff.md), and [implement a print renderer](implementing-a-print-renderer.md) if you want your own software to do it.

# OpenQuote Format 0.4 — Part 3: Print (working draft)

Status: **working draft 0.4**. This file is normative, in English. Its French mirror is [part-3-print.fr.md](../fr/part-3-print.fr.md); where they differ, this file wins.

Part 3 is an **optional module**. It says how a package is printed: how a price list, a product sheet or a catalogue is made from a tariff and from the folder `print/` of its package, as HTML for the screen and as PDF. A reader of Part 1 does not need it, ignores it, and stays conformant (Part 0 §4.5). The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

The module rests on one idea: **the tariff carries nothing for printing, and printing never copies a price**. Everything that decides the look of a document lives in `print/`, which points at the elements of the tariff; every amount that is printed is asked from a reader of Part 1 at the time of printing, and is marked so that it can be asked again afterwards.

Contents: 1 Scope and principles · 2 The `print/` folder · 3 The print manifest · 4 Model settings and style · 5 Templates · 6 Markdown pages · 7 Price tags and amounts · 8 Pages, paper and page breaks · 9 Media and images · 10 The end of the rendering · 11 Advanced functions · 12 Libraries in the package · 13 The check · 14 Styles and themes · 15 Rules of the print module · 16 Not in 0.4 · Annex A Function reference

---

## 1. Scope and principles

### 1.1 What this part defines

- the folder `print/` of a package and its files (§2);
- its manifest `print/manifest.json` and the settings of each model (§3, §4);
- the template language, the Markdown pages and their short syntax (§5, §6);
- the tags and filters that ask the reader for amounts, and how every amount is marked (§7);
- the paper, the named pages and the page breaks (§8);
- images, the end of the rendering, QR codes, links, PDF form fields (§9 to §11);
- libraries carried by the package (§12);
- the check that proves a document says what the tariff says (§13).

The names, the parameters and the HTML written by each template function are in Annex A, which is generated from the catalogue `print/0.4/functions.json` and is normative.

It does not define the PDF engine: a renderer MAY use any program that turns HTML and CSS Paged Media into PDF (§8.6).

### 1.2 Principles

1. **Separation.** A tariff document MUST NOT carry the print module under its own names: a member `print`, or a member whose name begins with `x-print`, at the root of the tariff is refused (rule P4). `print/` points at the elements of the tariff by their ids and paths (`products.vr_alu37`, `tables.alu37_base`), never the other way round.
2. **The reader ignores `print/`.** A package with no `print/`, or with a `print/` that a reader does not know, is priced exactly the same way. A module MUST NOT change the result of an evaluation (Part 0 §4.5).
3. **Everything is printable by default.** Without `print/`, a renderer MAY print the whole tariff in the order of the tariff, with its own default layout (§2.4). `print/` is there to choose, to arrange, to explain and to dress.
4. **One HTML source.** The same HTML serves the screen, the PDF and the paper. The specification fixes the HTML, the CSS and the data attributes that a document carries, never the engine that makes the PDF.
5. **A printed price is computed, never copied.** Every amount comes from the tariff, through a tag that asks a reader of Part 1, and carries `data-amount` (§7.2). A number written by hand is allowed only if it is declared (§7.4).
6. **Nothing from the network.** A document loads nothing from outside the package (§2.3, §12). A hyperlink may point outside; a resource may not.
7. **The levels of a model.** Level 1, the settings (colours, fonts, logo, margins); level 2, the choice and the assembly of pages; level 3, free CSS under the contract of §4.3; level 4, templates and scripts. Levels 1 and 2 are JSON and Markdown that a form or an assistant can edit; levels 3 and 4 are for people who write code.

### 1.3 Terms of this part

**print module** — the folder `print/` of a package and the program that makes documents from it. **print renderer** — a program that implements this part. **model** — one way to print a package (a price list, a product sheet, a catalogue); a folder of `print/` with settings and templates. **template** — a text in the template language (§5) that produces HTML. **tag** and **filter** — the two kinds of template function (§5.1). **page** — a unit of the document that starts on a new sheet (`oqf-page`, §8.4); a **Markdown page** is a file of §6. **named page** — a page with a paper format of its own (§8.3). **amount mark** — the attribute `data-amount` and the attributes that let it be asked again (§7.2). **check** — §13.

### 1.4 A complete small example

A package that prints the roller-shutter tariff of the examples, with one model:

```
demo_shutters/
  manifest.json            lists every file below, print/ included, with its hash
  tariff.json
  print/
    manifest.json
    models/price-list/
      settings.json
      main.liquid
    shared/layouts/flow.liquid
```

`print/models/price-list/main.liquid`:

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <h1>{{ tariff.label }}</h1>
  <p>Shutters {% from product: "vr_alu37" %}</p>
  {% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500" %}
{% endblock %}
```

The renderer asks the reader for every amount and writes, for the first one:

```html
<span class="oqf-from" data-oqf="from">from <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150.00 €</span></span>
```

If the supplier changes the grid of `tariff.json` and prints again without touching `print/`, the numbers follow the tariff. If the check (§13) replays the document against the new tariff, the document and the reader still agree.

![From the package to the checked PDF](../assets/build-chain.svg)


---

## 2. The `print/` folder

### 2.1 Layout

```
print/
  manifest.json             required: the print manifest (§3)
  libs/                     libraries of the package, each declared in `libs` (§12)
  models/<id>/              one folder per model
    settings.json           the settings of the model (§4)
    main.liquid             the template of a flow model (§6.5), or
    pages/*.md              the Markdown pages of a page model (§6)
    style.css               optional style of the model (§4.3)
    preview.png             optional preview
  shared/                   what several models share
    layouts/*.liquid        document layouts and page layouts (§5.2, §6.4)
    blocks/*.liquid         blocks (§5.3)
    components/*.liquid     components (§5.3)
    theme.css               optional style shared by the models
  data/*.json               data files read by the templates as `data.<name>` (§5.5), hashed like every file
  images/                   images reserved for printing (§9)
  fonts/                    fonts, when the document does not use the fonts of the system
  media.json                the media index (§9.2), optional
  locales/<tag>/            variants by language of pages and texts, same paths as above (§6.6)
```

A renderer MUST find a model by its `path` in the manifest, never by walking the folders. The names of the sub-folders under `models/` and `shared/` are conventions, except `libs/` and `manifest.json`: a manifest MAY name any path under `print/`.

### 2.2 Files and hashes

The files of `print/` are files of the package like the others: each is listed in `files` of the package manifest `manifest.json` (Part 1 §1.1) with its SHA-256, and a reader MUST reject the package if one hash does not match. A file of `print/` missing from that list makes the package invalid (rule P3).

The version of the package manifest and the version of the tariff are independent: a package manifest of 0.4 (with `modules`) MAY accompany a tariff whose `oqf` is `"0.1"`, and a reader of 0.4 reads that tariff. `print` in the print manifest is the version of Part 3 only.

Consequence, wanted: **a change in a template, a style or an image of `print/` is a new version of the package**, because its hash changes and so does its manifest. The tariff does not change: the new package keeps `tariff.version` when what computes is the same (`tariff.json` and the files of its `include`, Part 1 §1.1), an order that carries `tariff.contentSha256` still passes (Part 2 §2), and a program that publishes packages SHOULD give such a change a new package version in its own channel (a version of the print module, the member `version` of §3.1).

```json
{
  "oqf": "0.4",
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "modules": ["print"],
  "files": [
    { "path": "tariff.json", "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" },
    { "path": "print/manifest.json", "sha256": "60303ae22b998861bce3b28f33eec1be758a213c86c93c076dbe9f558c11c752" },
    { "path": "print/models/price-list/settings.json", "sha256": "fd61a03af4f77d870fc21e05e7e80678095c92d808cfb3b5c279ee04c74aca13" },
    { "path": "print/models/price-list/main.liquid", "sha256": "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3" }
  ]
}
```

The manifest of the package lists `print` in `modules` (Part 1 §1.1).

![Layout of a package with a print module](../assets/package-tree.svg)


### 2.3 Paths, resources and the network

Every path of `print/manifest.json`, of the settings and of the templates is relative to `print/`, MUST NOT start with `/` and MUST NOT contain `..` (as Part 1 §1.1 says for the package). A document built from `print/` MUST NOT load a resource from outside the package: no `http:`, `https:`, `ftp:`, `file:` or protocol-relative (`//`) address in `src`, in `<link rel="stylesheet">`, in `url()` or `@import` of a style, in a font, in a script, and no `fetch` or `XMLHttpRequest` of such an address (rule P2). `data:` addresses of images and fonts are allowed. A hyperlink (`<a href="https://example.org">`) is not a resource and MAY point outside; it is not followed by the renderer.

**Scripts and the network.** A page MAY carry a script (a `script` element, an event attribute `on…`, a library of `libs`), as in 0.2. The addresses written in the files do not say what a script will ask for, so the renderer MUST cut the network while it renders, to make the PDF and to check it: no name is resolved and no connection is opened, to another machine or to this one (`localhost`), by any means (a request, a WebSocket, WebRTC). It MUST also refuse to read a file outside the **folder of the document** (the folder of the HTML file that it renders, with its subfolders). Only these pass: `data:`, `blob:`, `about:`, and the files of the folder of the document. A blocked request is a visible error: the renderer lists its address in `resources.remote` of the report (§13.2) and the check fails (rule P2). A renderer whose engine cannot cut the network (a conversion server that runs elsewhere, for instance) MUST refuse a document that contains a script of the page, a `script` element or an event attribute `on…`, and SHOULD add to the document a content security policy that forbids scripts and connections.

### 2.4 Without `print/`

A package with no `print/` can still be printed: a renderer MAY offer its own price list of the whole tariff, one product per page, in the order of the tariff, with the tags of §7. Such a document has no model and no manifest; it is subject to the check (§13) like any other.

---

## 3. The print manifest

`print/manifest.json` describes the module: who it is for, which models it holds, which papers they use, which rights and libraries they need. It is the only file that a program reads to know what `print/` offers. It is validated by `schemas/0.4/print-manifest.schema.json`.

### 3.1 Members

| Member | Required | Meaning |
|---|---|---|
| `print` | yes | the version of this part: `"0.4"` (`"0.2"` and `"0.3"` are still accepted, for a module written for them) |
| `id`, `name`, `version` | yes | identity of the module; `name` is a text by language (Part 1 §2.3); `version` is its own and independent of `tariff.version` |
| `description` | no | a text by language |
| `defaultLocale`, `locales` | `defaultLocale` yes | the languages of the texts of the module (language tags, Part 1 §2.7); a text missing in a language falls back to `defaultLocale` |
| `target` | yes | `{ "tariff": id, "versions"?: range, "sha256"?: hash }`: the tariff the module prints. `tariff` MUST be the `tariff.id` of the package (rule P7); `versions` is a range such as `>=2026.1 <2027` (absent = all); `sha256` is the hash of `tariff.json`, to tie the module to one exact version |
| `page` | no | the default paper of the module (§3.3) |
| `models` | yes | the models (§3.2), at least one, an **explicit** list: a program does not walk the folders |
| `rights` | no | the rights the module needs, from the closed list of §3.4 |
| `libs` | no | the libraries of the package (§12) |
| `media` | no | the path of the media index (§9.2) |

Any other member MUST be named `x-...` and is ignored (Part 0 §4.4).

```json
{
  "print": "0.4",
  "id": "demo-shutters-print",
  "name": { "en": "Demo shutters: price list and product sheet", "fr": "Démo volets : liste de prix et fiche produit" },
  "version": "1.0.0",
  "defaultLocale": "en",
  "locales": ["en", "fr"],
  "target": { "tariff": "demo_shutters", "versions": ">=2026.1 <2027" },
  "page": { "size": "A4", "orientation": "portrait", "margin": "15mm", "formats": ["A4", "A3-landscape"] },
  "models": [
    { "id": "price-list", "label": { "en": "Price list", "fr": "Liste de prix" },
      "pattern": "price-list", "scopes": ["tariff", "range"], "default": true,
      "path": "models/price-list/", "template": "main.liquid",
      "page": { "named": { "grid": "A3-landscape" } } },
    { "id": "product-sheet", "label": { "en": "Product sheet", "fr": "Fiche produit" },
      "pattern": "product-sheet", "scopes": ["product"],
      "path": "models/product-sheet/", "pages": ["pages/sheet.md"],
      "page": { "size": "A4", "orientation": "portrait" } }
  ],
  "rights": ["tariff.read", "price.compute"],
  "libs": [
    { "id": "liquidjs", "role": "template-engine", "version": "10.31.0", "license": "MIT",
      "path": "libs/liquid.browser.min.js",
      "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" }
  ]
}
```

### 3.2 Models

A model is an entry of `models`:

| Member | Required | Meaning |
|---|---|---|
| `id` | yes | an identifier (Part 1 §2.1 form, with `-` allowed), unique in the manifest |
| `label` | yes | a text by language |
| `pattern` | no | the kind of document: `price-list`, `product-sheet`, `catalogue`, `options-list`, `dense-list`, `presentation`, or an `x-` name. Informative: it helps a program to offer the model; it changes nothing in the rendering |
| `scopes` | no | what the model can print: `tariff` (all the products), `range`, `product`, `options` (the options alone), `selection` (a configured item). The renderer passes the chosen scope to the templates (§5.5) |
| `default` | no | `true` for the model offered first; at most one model has it |
| `path` | yes | the folder of the model, ending with `/` |
| `settings` | no | the settings file, relative to `path`; `settings.json` by default (§4) |
| `template` | one of the two | a flow model: the main template, relative to `path` (§6.5) |
| `pages` | one of the two | a page model: the Markdown pages, in order, relative to `path` (§6.5) |
| `page` | no | the paper of the model (§3.3) |
| `rights` | no | the rights of this model, a subset of the `rights` of the module (§3.4) |
| `preview` | no | an image, relative to `path` |

A model has either `template` or `pages`, never both.

### 3.3 Paper

`page` is an object, in the manifest (for every model) and in a model (which overrides the manifest member by member):

| Member | Meaning |
|---|---|
| `size`, `orientation` | the default paper: `size` is one of `A0` to `A6`, `B4`, `B5`, `Letter`, `Legal`, `Tabloid`; `orientation` is `portrait` or `landscape`. Absent: `A4` portrait |
| `margin` | the margin of the pages, a CSS length (`15mm` by default) |
| `formats` | the papers offered to the user, as **paper tokens** (§8.1); the default paper MUST be in the list, and a `paper` parameter outside the list is refused (rule P6) |
| `named` | the named pages (§8.3): `{ "<name>": "<paper token>" }` |

```json
"page": { "size": "A4", "orientation": "portrait", "margin": "15mm",
          "formats": ["A4", "A3-landscape", "Letter"],
          "named": { "grid": "A3-landscape" } }
```

### 3.4 Rights

`rights` is a **closed** list. The module declares the **union** of the rights of its models; a model has only the rights it declares in its own `rights` (a model with no `rights` member has none), and each must be among those of the module. A renderer MUST refuse a template that calls a function whose rights are not all declared by its model (rule P8); Annex A gives the rights of each function. There is **no network right**: a print module cannot load anything from outside the package.

| Right | Allows |
|---|---|
| `tariff.read` | reading the tariff: products, labels, tables, option paths |
| `price.compute` | asking the reader for an amount (the tags and filters that compute a price) |
| `forms.fill` | writing form fields in the PDF (§11.3) |
| `pdf.script` | writing calculations as scripts in the PDF (§11.3); it is not available in PDF/A (§11.4) |

```json
"rights": ["tariff.read", "price.compute", "forms.fill"]
```

---

## 4. Model settings and style

### 4.1 `settings.json`

The settings of a model are JSON, validated by `schemas/0.4/print-settings.schema.json`. They are level 1 and 2 of §1.2: a form can edit them.

| Member | Meaning |
|---|---|
| `id`, `name` | identity and name of the settings (informative) |
| `extends` | the settings that this file inherits (§4.2): a path relative to `print/` (so it holds no `..`, §2.3) |
| `css` | style sheets of the model, relative to the folder of the file, added after the shared ones |
| `theme` | a map of CSS variables `--oqf-*` to values (§4.3) |
| `swatches` | a map from the id of a value to a CSS colour, for the tag `swatch` |
| `show` | a map of names to booleans: what the model shows (`cover`, `contents`, `notes`, …). A name that is absent is shown. The names are those the templates of the model read in `show` |
| `layout` | a free map of layout choices read by the templates (`"thumbnails": "cards"`, `"thumbnails": "table"`) |
| `paper` | the default paper of the model as a paper token (§8.1); the member `page` of the manifest wins over it |
| `footer` | `{ "left", "center", "right" }`: the three texts of the foot of the page; `{pagination}` stands for "page / pages" and is allowed in all three texts; in a page model (§6.5) one page is one sheet, and the count is that of the whole model |
| `logo` | an image of the package (§9) |
| `images` | rules that choose an image for a product or a value (§9.3) |
| `defaultInput` | values for the dimensions and choices that a table needs when a tag does not give them: `{ "<product or *>": { "<property>": value } }`; they are written in `data-input` and so are replayed |
| `format` | `{ "thousands", "euroSpace" }`: the separator of thousands and the space before the euro symbol, overriding §7.7 |
| `options`, `optionGroups`, `presets` | what the user of the model may change, declared like variables (Part 5 §7); a renderer that does not implement Part 5 uses the default values |

Any other member MUST be named `x-...`.

```json
{
  "id": "classic",
  "name": "Classic price list",
  "css": ["style.css"],
  "theme": {
    "--oqf-font": "Georgia, serif",
    "--oqf-size": "9.5pt",
    "--oqf-accent-color": "#7a1f1f",
    "--oqf-grid-head-bg": "#efe9df"
  },
  "swatches": { "white": "#f1f0ea", "grey": "#8b8c8d", "oak": "#8b5a2b" },
  "show": { "cover": true, "contents": true, "notes": true },
  "paper": "A4-portrait",
  "footer": { "left": "Prices excl. VAT, in euros", "right": "{pagination}" },
  "defaultInput": { "vr_alu37": { "width": 1200, "height": 1500 } }
}
```

### 4.2 Inheritance

`extends` names another settings file. The settings of the parent are read first; the child overrides them: objects are merged key by key, any other value (an array, a text, a number) is replaced as a whole. `css` lists add up, the parent's sheets first. The chain MUST NOT loop (rule P6). A model is a folder: `extends` MAY name a settings file of another model (a starter style) so that a supplier changes only what differs.

```json
{ "extends": "models/classic/settings.json",
  "theme": { "--oqf-accent-color": "#0b5aa2" },
  "logo": "images/logo.svg" }
```

### 4.3 The CSS contract

A document links three kinds of style, in this order: the style that the renderer supplies for the contract classes (below), then the shared sheets of the model (`shared/theme.css`, the sheets of `css` of the parents), then the sheets of the model. The renderer writes the `theme` variables in `:root`.

**Classes.** Every tag of Annex A writes the classes it lists there. The classes below are **stable across versions of the module**: a sheet written by a supplier does not break when the renderer changes. 

The list below is the whole contract: it is generated from the reference implementation, and a test fails when the engine writes an `oqf-*` class that is not in it. A class that does not start with `oqf-` is the author's own. The classes of the built-in models (`oqf-cover*`, `oqf-toc`, `oqf-pgref`, `oqf-pgtotal`, `oqf-product*`, `oqf-common`) are written by the models that a renderer supplies, not by the tags.

| Class | Element |
|---|---|
| `oqf-page` | a page: it starts on a new sheet (§8.4); written by the models and the Markdown pages |
| `oqf-keep` | a block that is not cut by a page break (§8.4) |
| `oqf-only-screen` | an element hidden in print |
| `oqf-only-print` | an element hidden on screen |
| `oqf-price` | any marked amount (§7.2) |
| `oqf-price--on-request` | a price on request |
| `oqf-from` | tag `from` |
| `oqf-manual` | a declared amount (tag `manual`) |
| `oqf-grid` | table of tag `grid` (and of filter `matrix`) |
| `oqf-grid--matrix` | table of filter `matrix` |
| `oqf-grid--large` | a wide table (size step 1) |
| `oqf-grid--xl` | a wide table (size step 2) |
| `oqf-grid--xxl` | a wide table (size step 3) |
| `oqf-grid--dense` | a dense grid (smaller type) |
| `oqf-grid__legend` | legend under a grid |
| `oqf-grid-figure` | the figure that holds a grid |
| `oqf-grid-figure--dense` | figure: dense grid |
| `oqf-grid-figure--zebra` | figure: striped rows |
| `oqf-grid-figure--duo` | figure: two grids side by side |
| `oqf-grid-figure__legend` | legend under a figure |
| `oqf-grid__corner` | corner cell of a grid |
| `oqf-grid__head` | column head |
| `oqf-grid__row` | row head |
| `oqf-grid__group` | group head of a matrix |
| `oqf-grid__cell` | price cell |
| `oqf-grid__cell--empty` | empty cell |
| `oqf-grid__cell--hl` | highlighted cell |
| `oqf-grid__sep-r` | thick rule on the right of a cell |
| `oqf-grid__sep-b` | thick rule under a cell |
| `oqf-grid__tint-c` | tinted column |
| `oqf-grid__tint-r` | tinted row |
| `oqf-grid__zone-<x>` | colour zone `a`, `b` or `c` |
| `oqf-fr-t` | frame: top rule |
| `oqf-fr-b` | frame: bottom rule |
| `oqf-fr-l` | frame: left rule |
| `oqf-fr-r` | frame: right rule |
| `oqf-legend-cells` | legend of the cells (tag `legend`) |
| `oqf-legend-cells__item` | an item of the legend |
| `oqf-legend-cells__sample` | its sample square |
| `oqf-options` | options (tag `options`) |
| `oqf-options-group` | a group of options |
| `oqf-options__note` | note under options |
| `oqf-option` | one option |
| `oqf-option__label` | its label |
| `oqf-option__price` | its price |
| `oqf-option__included` | text "included" |
| `oqf-option__form` | sentence generated from the price form (§7.6) |
| `oqf-example` | worked example (tag `example`) |
| `oqf-example__title` | its title |
| `oqf-example__lines` | its table of lines |
| `oqf-example__component` | a line of a component |
| `oqf-example__total` | its total line |
| `oqf-example__eco` | its eco-tax line |
| `oqf-explain` | explanation (tag `explain`) |
| `oqf-image` | image |
| `oqf-image--missing` | image missing (§9.3) |
| `oqf-swatch` | colour swatches (tag `swatch`) |
| `oqf-swatch__cell` | one cell |
| `oqf-swatch__dot` | its colour dot |
| `oqf-swatch__dot--neutral` | the neutral dot |
| `oqf-swatch__label` | its label |
| `oqf-banner` | banner |
| `oqf-banner--<x>` | banner colour |
| `oqf-dot` | dot |
| `oqf-dot--<x>` | dot colour |
| `oqf-new` | mark "new" |
| `oqf-noteref` | note reference |
| `oqf-star` | star |
| `oqf-arrow` | arrow |
| `oqf-qr` | QR code (tag `qrcode`) |
| `oqf-callout` | a `:::` block |
| `oqf-callout--<x>` | its name |
| `oqf-callout__title` | its title |
| `oqf-columns-md` | columns of `::: columns` |
| `oqf-error` | a visible error (§5.6) |
| `oqf-error--inline` | an error inside a line of text |
| `oqf-field` | form field (tag `field`) |
| `oqf-anchor` | the anchor that becomes the field in the PDF (§11.3) |
| `oqf-cover` | cover of the built-in models |
| `oqf-cover__logo` | its logo |
| `oqf-cover__title` | its title |
| `oqf-cover__sub` | its subtitle |
| `oqf-toc` | table of contents |
| `oqf-pgref` | page number written by the second pass |
| `oqf-pgtotal` | page total written by the second pass |
| `oqf-product` | a product section of the built-in models |
| `oqf-product__title` | its title |
| `oqf-product__range` | its range |
| `oqf-common` | common options of the built-in models |

**Variables.** The renderer supplies a default for each theme variable below, with no weight (`:where(:root)`): any `:root` rule, the theme first, wins. The variables are stable. A model MAY define others, named `--<its own prefix>-*`.

| Variable | Use | French alias |
|---|---|---|
| `--oqf-font`, `--oqf-size`, `--oqf-small-size`, `--oqf-grid-size`, `--oqf-title-size`, `--oqf-footer-size`, `--oqf-line-height` | fonts and sizes | `--oqf-police`, `--oqf-taille`, `--oqf-taille-petit`, `--oqf-taille-grille`, `--oqf-taille-titre`, `--oqf-taille-pied`, `--oqf-interligne` |
| `--oqf-text-color`, `--oqf-accent-color`, `--oqf-title-color`, `--oqf-footer-color` | colours | `--oqf-couleur-texte`, `--oqf-couleur-accent`, `--oqf-couleur-titre`, `--oqf-couleur-pied` |
| `--oqf-title-weight`, `--oqf-title-rule` | titles | `--oqf-titre-poids`, `--oqf-filet-titre` |
| `--oqf-margin-top`, `--oqf-margin-right`, `--oqf-margin-bottom`, `--oqf-margin-left`, `--oqf-footer-left`, `--oqf-footer-right`, `--oqf-footer-bottom`, `--oqf-gap` | page and spacing | `--oqf-marge-haut`, `--oqf-marge-droite`, `--oqf-marge-bas`, `--oqf-marge-gauche`, `--oqf-pied-gauche`, `--oqf-pied-droite`, `--oqf-pied-bas`, `--oqf-gap` |
| `--oqf-grid-rule`, `--oqf-grid-head-bg`, `--oqf-grid-empty`, `--oqf-zone-a`, `--oqf-zone-b`, `--oqf-zone-c` | tables and colour zones | `--oqf-grille-filet`, `--oqf-grille-fond-entete`, `--oqf-grille-vide`, `--oqf-zone-a`, `--oqf-zone-b`, `--oqf-zone-c` |

A renderer accepts the French aliases as names of the same variables.

Two variables are written inline by the engine, on an element, and are not theme variables: `--oqf-tint` (the tint of a column or a row of a grid) and `--oqf-columns` (the number of columns of a swatch list).

```css
/* style.css of a model: only the contract classes and variables */
.oqf-grid th { text-transform: uppercase; letter-spacing: .04em; }
.oqf-price { font-variant-numeric: tabular-nums; }
.oqf-callout--note { border-left: 3pt solid var(--oqf-accent-color); padding-left: 6pt; }
```

### 4.4 Colours of values

`swatches` (§4.1) gives the colour of a value by its id (`"grey": "#8b8c8d"`). A value that has none there takes the `color` or the `hex` member of the value in the tariff when it has one; otherwise the tag `swatch` writes a neutral dot, and that dot is not counted as a missing image.

---

## 5. Templates

### 5.1 The language

A template is written in **LiquidJS** (the JavaScript implementation of the Liquid language, version 10), restricted as follows so that a template can be run anywhere, even on a document that someone else wrote:

- **allowed**: output `{{ ... }}`; the tags `assign`, `capture`, `if`, `elsif`, `else`, `unless`, `case`, `when`, `for`, `break`, `continue`, `comment`, `raw`, `cycle`, `layout`, `block`, `render`, and the tags of Annex A; the standard filters of Liquid; the filters of Annex A.
- **not allowed**: `include` (it shares the variables of its caller; use `render`), `increment`, `decrement`, `echo` and `liquid`, each replaced by a visible error `tag-not-allowed`, `{% layout none %}` outside the layout mechanism, any tag that reads a file by a computed name, and any way to run script from a template.
- **limits**: a renderer MUST bound the time of a template (at least 30 seconds is recommended as the limit), the memory, the number of loop turns and the depth of `render` (the reference implementation stops at 24 levels; a renderer MUST allow at least 16), and MUST stop a template that goes beyond with an error (§5.6).

A tag has parameters written `name: value`, separated by commas; a value is a Liquid expression. A parameter written without a name is read as the first parameter in the order of Annex A (`{% option "vr_alu37.operation.radio" %}`). A tag or a filter has a French alias (Annex A); a model MAY use either name, and a renderer MUST accept both. Parameter names have French aliases too (`largeur` for `width`).

```liquid
{% assign p = "vr_alu37" | product %}
<h2>{{ p.label }}</h2>
{% if "vr_alu37.operation.radio" | exists %}
  <p>{% option "vr_alu37.operation.radio", width: 1200, height: 1500 %}</p>
{% endif %}
```

### 5.2 Layouts and blocks

`layout` and `block` work as `extends` and `block` do in Twig. A **layout** is a template with blocks; a child template says `{% layout "name" %}` and fills the blocks.

`shared/layouts/flow.liquid`:

```liquid
<!doctype html>
<html lang="{{ lang }}">
<head><meta charset="utf-8"><title>{{ tariff.label }}</title></head>
<body class="oqf-flow">
{% block body %}{% endblock %}
</body>
</html>
```

`models/price-list/main.liquid`:

```liquid
{% layout "layouts/flow" %}
{% block body %}
  <section class="oqf-page"><h1>{{ tariff.label }}</h1></section>
{% endblock %}
```

A layout MAY itself use `layout` (a chain), and MAY give default content in a `block`.

![Layouts, blocks and render](../assets/layout-block-render.svg)


### 5.3 Blocks and components with parameters

`render` includes another template and passes it **values**; the included template sees only those values and the global variables of §5.5. This is the `include ... with` of Twig.

`shared/components/product-card.liquid`:

```liquid
{% comment %} parameters: product, caption {% endcomment %}
<div class="product-card oqf-keep">
  <h3>{{ product | label }}</h3>
  <p>{% from product: product %}</p>
  {% if caption %}<p class="caption">{{ caption }}</p>{% endif %}
</div>
```

```liquid
{% render "components/product-card", product: "vr_alu37", caption: "Our best seller" %}
```

### 5.4 Where templates are looked for

A name given to `layout` or to `render` is looked up, in this order, in: the folder of the model and the folders of the models it extends (§4.2); `shared/`; and nowhere else. A template of the package is always found in the package: a renderer MUST NOT supply a template of its own under a name that the package may use (a package prints the same on every renderer). The extension `.liquid` is added when the name has none. A name with `..`, an absolute path or a scheme is refused.

### 5.5 What a template receives

| Variable | Content |
|---|---|
| `tariff` | the tariff, as an object **with no price**: `id`, `version`, `label`, `supplier`, `ranges` (the ranges that hold products, at every level of the tariff, in its order: each `id`, `label`, `products`), `products` (each `id`, `code`, `label`, `technical_label`, `price_kind` among `grid`, `branches`, `formula`, `has_grid`, `tables`, `width` and `height` as `{ min, max }`, `options`, `own_options`, `color`, `base`, `range`), `common` (properties whose values and prices are the same in at least three products: `id`, `label`, `product`, `count`) |
| `lang`, `market`, `tax` | the language of the document, the market, `excl` or `incl` (VAT shown) |
| `paper` | the paper token of the document (§8.1), and its parts `paper.size`, `paper.orientation`, `paper.css` |
| `model`, `scope`, `range`, `product`, `market`, `tax` | the model, the scope and what is chosen (`market`, `tax`: the market and `excl` or `incl`); `selection` for the scope `selection`. A command-line renderer takes them from options such as `--scope`, `--product`, `--range`, `--market`, `--tax` and `--selection` (informative) |
| `settings` | the merged settings of the model (§4) |
| `theme`, `show`, `footer`, `logo`, `format` | the members of the settings of the same name |
| `page`, `meta` | in a Markdown page, its front matter (§6.1) |
| `data` | the files `print/data/*.json` and `<model>/data/*.json`, by file name without extension (`data.spec` for `spec.json`); a file of the model wins over the file of `print/` of the same name, and the language fallback of §6.6 applies. They are what is given to `matrix`, `cell` and `price_text` (`{{ data.spec \| matrix }}`). They are never prices of the tariff: the amounts that `cell` and `price_text` write are declared (§7.5) |
| `report` | the report that is being filled (§13.2): a template MAY read `report.errors` |
| `options` | the value of each option that the model declares (Part 5 §7): that of the edition, else its default |
| `brand`, `company`, `source` | who signs the document, and where it comes from (Part 5 §9.2); without an edition, `brand.supplier` is true, `brand.dealer` false and `company` empty |

The object `tariff` carries no amount: a template gets amounts only from the tags and filters of §7.

### 5.6 Errors

An error (an unknown product, a dimension that the table does not contain, a path that does not exist, a missing right, a limit exceeded) MUST be **visible** in the document (the codes are `<kind>-<problem>`, for instance `product-unknown` and `article-unknown`), as an element `<span class="oqf-error" role="alert" data-oqf-error="CODE">…</span>` (or a block), and **counted** in the report (§13.2). A renderer MAY stop the output at the first error; it MUST never write a made-up amount in its place.

```html
<span class="oqf-error" role="alert" data-oqf-error="product-unknown"><strong>OQF error</strong> unknown product "vr_alu99" (did you mean "vr_alu37"?)</span>
```

---

## 6. Markdown pages

### 6.1 A page and its front matter

A Markdown page is a text file with a **front matter**: lines `key: value` between two lines `---`, then Markdown (CommonMark). The keys known by the renderer are:

| Key | Meaning |
|---|---|
| `layout` | a page layout (§6.4) that wraps the page |
| `title` | the title of the page |
| `page` | the name of a named page (§8.3), or a paper token (§8.1): the format of this page |
| `paper` | the paper of this document (§8.2) |
| `id`, `class` | the id and the class of the page element |

Any other key is passed to the template as `page.<key>`.

```markdown
---
layout: table-and-photo
title: Alu 37 roller shutter
page: grid
---
# Alu 37 roller shutter

From {price vr_alu37.base min}.

[grid vr_alu37 widths=800-1600 heights=1000-1500]

::: note Good to know
The price is read in the grid by height and width.
:::
```

### 6.2 The pipeline

A renderer makes a Markdown page into HTML in this order, so that nothing in the text can become an amount that the reader did not give:

1. the front matter is read;
2. the short syntax (§6.3) is translated into template tags;
3. the result is run as a template (§5), with the variables of §5.5 and `page`; the HTML written by the tags is **kept aside** under tokens;
4. the text is run through the Markdown engine, with raw HTML allowed;
5. the tokens are put back.

An error in the short syntax or in a tag gives a visible error element (§5.6), never a wrong number.

### 6.3 Short syntax

The short syntax is a shorter writing of the tags and of a few blocks, for authors who are not developers. It is translated to tags (§6.2, step 2); a model can mix both.

**Blocks `[name values]`.** A name between square brackets that is a tag of Annex A (or its French alias) is a call to that tag. Values are `key=value` (a value with spaces is in quotes) or without a name; the unnamed values are read in the order of the column "short" of Annex A (for `grid` and `options`: the product, then one choice). A `-` in a key is read as `_`.

```markdown
[grid vr_alu37 widths=800-1600 dividers=auto]
[options vr_alu37 operation columns=2]
[example vr_alu37 width=2300 height=2100 operation=radio]
[swatch slat_color product=vr_alu37]
[image media/window.svg width=40 caption="A window"]
[banner "NOTE" color=turquoise]
[legend] [new] [arrow] [dot pink] [noteref 1] [star 2]
```

The name of a block that is not a tag but a **page layout** (§6.4) is a call to `render` of that layout; `[grid ...]` gets, on its own, defaults suited to Markdown: `dividers: "auto"` and `zebra: true`. A name that is close to a known name (one letter wrong) is a visible error, not text; any other text between brackets stays text. A link `[text](url)` is a link.

**Prices `{price …}`.** A price in a sentence:

| Written | Translated to |
|---|---|
| `{price vr_alu37.base}` | `{% price product: "vr_alu37", price: "base" %}`: the base price |
| `{price vr_alu37.base w1200 h1500}` | `{% price product: "vr_alu37", width: 1200, height: 1500, price: "base" %}` |
| `{price vr_alu37.base min}` | `{% from product: "vr_alu37", text: "" %}`: the smallest price of an article, with no text before it |
| `{price vr_alu37.base grey}` | the product with the value `grey` of the property that has it |
| `{price vr_alu37.operation.radio w1200 h1500}` | `{% option "vr_alu37.operation.radio", display: "price", width: 1200, height: 1500 %}` |
| `{price vr_alu37.operation.radio w1200 h1500 \| + whole}` | the same, with the settings after `\|`: `+` writes the sign, `unit` the unit, `whole` no cents, `bare` the number without the symbol |
| `{price vr_alu37.operation.radio w1200 h1500 \| + whole bare unit}` | the settings combine: here a sign, no cents (rounded half up to the unit) and the number without the symbol; `bare` wins over `unit` when both are given |

A short name for a path MAY be declared in `variables.json` of the folder of the model (`{ "radio": "vr_alu37.operation.radio" }`), then used as `{price radio}`.

**Blocks `:::`.** A line `::: name Title`, text, a line `:::` is a coloured block: `<div class="oqf-callout oqf-callout--name"><p class="oqf-callout__title">Title</p>…</div>`. Common names: `note`, `warning`, `tip`; the model styles them. `::: columns` cuts the text in columns at every line `|||` and writes `<div class="oqf-columns-md"><div>…</div><div>…</div></div>`. `==text==` is highlighted (`<mark>`).

```markdown
::: warning Not available
Not available with the solar motor.
:::

::: columns
First column.
|||
Second column.
:::
```

### 6.4 Page layouts in one line

A **page layout** is a template of `shared/layouts/` (or of the model) that arranges parts of a page: a table next to a photo, two columns. It is called in a page by its name as a short block, or by `{% render "layouts/table-and-photo", product: "vr_alu37", photo: "media/window.svg" %}`. The template declares in a comment the order of its unnamed values:

```liquid
{% comment %} order: product, choice
  parameters: product, choice, photo, side (left|right, default right), photo_width (default 55mm) {% endcomment %}
```

and the page writes `[table-and-photo vr_alu37 photo=media/window.svg side=left]`. A front matter key `layout: table-and-photo` wraps the whole page instead. The starter layouts (`table-and-photo`, `two-columns`, `photo`, `product-page`) are published with the starter models (§14).

### 6.5 Flow mode and page mode

A model with `template` is a **flow model**: its main template writes one HTML document, which flows over as many sheets as it needs; `oqf-page` elements force a new sheet. A model with `pages` is a **page model**: every Markdown page is rendered to its own HTML, with its own paper (§8.2); the renderer joins them into one document. A page that has a paper that differs from the previous one starts a new series; a renderer that makes a PDF MAY convert each series apart and merge the PDFs (§8.3).

### 6.6 Variants by language

`print/locales/<tag>/` (a language tag of Part 1 §2.7) MAY hold the same paths as `print/`: Markdown pages, texts, other files of the model. To read a path for the language `L` of the document, a renderer takes, in this order: the file `print/locales/L/<path>`; then the same file for each language of the fallback chain of `L` (Part 1 §2.3: `fr-BE`, then `fr`, then the default language `defaultLocale`); then the base file `print/<path>`. The first that exists is used. Every file of `locales/` is a file of the package, hashed like the others (§2.2).

```
print/models/sheet/pages/sheet.md             base (any language)
print/locales/fr/models/sheet/pages/sheet.md  French variant
print/locales/fr-BE/models/sheet/pages/sheet.md  Belgian French variant
```

A document in `fr-BE` reads the third file; in `fr-CA` the second (`fr-CA`, then `fr`); in `de` the first, if `de` and the default language have no variant. The pages keep the same short syntax and tags; only the text changes, and every amount is still asked from the reader.

---

## 7. Price tags and amounts

### 7.1 The rule

A **price tag** is a tag or a filter of Annex A that writes an amount of the tariff. `price`, `from`, `option`, `options`, `swatch`, `grid`, `matrix`, `example`, `amount`, `minimum` and `surcharge` **ask a reader of Part 1** (an evaluation of the tariff, Part 1 §11) and write what the reader answers. A renderer MUST obtain every such amount from a reader and MUST NOT compute an amount itself, with two exceptions: the choice of the smallest of amounts the reader has already given ("from", `minimum`), and the sum of price lines the reader has given (the base price, §7.3.1), with the difference that a surcharge is (§7.2). `cell` and `price_text` do not ask the reader: they read a data file (§5.5), and the amounts they write are declared (§7.5). `explain` writes sentences from the price form of the tariff and asks for no amount (§7.6).

A tag that writes an amount marks it (§7.2). A document MUST NOT contain an amount that neither a tag marked nor a `manual` declared (rule P9).

### 7.2 The marking contract

Every amount written by a tag is an element with the class `oqf-price` and these attributes:

| Attribute | Content |
|---|---|
| `data-amount` | the exact amount, a decimal string as the reader writes it (`"199.00"`), never formatted |
| `data-product` | the id of the product that was evaluated |
| `data-input` | a JSON object: the values given to the evaluation (the dimensions and the choices that the tag gave, not the defaults of the tariff). In a grid cell, the table carries the fixed choices (`data-input`) and the cell carries `data-x` and `data-y`; in a matrix cell, `data-input` holds all the values |
| `data-line` | the id of the price line whose amount this is (`base`, `operation`, …); absent means the unit total (Part 1 §12). `from` and `minimum` mark the **unit total** and carry no `data-line`; the cells of `matrix` carry `data-line="base"`; the cells of `grid` and a `price` of the base price are the **base price** (§7.3.1) and carry no `data-line` |
| `data-versus` | on a surcharge that is the difference of two unit totals: the comparison input; the check evaluates both and subtracts |
| `data-versus-line` | with `data-versus`: the id of the line that the comparison input has for the same property; its amount is added back, so that the surcharge counts from the base price |
| `data-part` | `base` on a `price` of the base price alone |
| `data-includes` | on a base price or a grid: the choices that the author gave and that the amounts hold |
| `data-with` | on a grid cell: the choices added because the default choices cannot make the article |
| `data-price` | `total` on a grid whose cells are unit totals |
| `data-component` | on the line of a component: the id of the component; the check replays the unit total of that instance |
| `data-oqf` | the name of the tag that wrote it |
| `data-x` | grid cell: value on the first axis |
| `data-y` | grid cell: value on the second axis |
| `data-row` | grid cell: value of the row axis |
| `data-column` | grid cell: value of the column axis |
| `data-axes` | the axes of a table or of a cell, by comma |
| `data-axis-x` | the property of axis x |
| `data-axis-y` | the property of axis y |
| `data-axis-row` | the property of the rows |
| `data-axis-column` | the property of the columns |
| `data-via` | how the amount was produced (`filter`) |
| `data-oqf-function` | on an error: the function that failed |
| `data-oqf-error` | on an error: its code (§5.6) |
| `data-property` | the property of a swatch |
| `data-value` | the value of a swatch cell |
| `data-oqf-field` | a form field (§11.3) |
| `data-oqf-calc` | its calculation |
| `data-oqf-toc` | the table of contents to complete |
| `data-oqf-token` | internal: a placeholder that never reaches the output |
| `data-page` | a named page (§8.3) |

An amount that is not a price, such as a dimension, carries no mark. A price on request carries `oqf-price--on-request`, no `data-amount`, and the text of the message `price-on-request`.

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37"
      data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388.00 €</span>
```

A renderer MUST write enough to **ask again**: the check (§13.1) evaluates `data-product` with `data-input` and compares the amount of the line `data-line` (or the unit total) with `data-amount`, to the cent. With `data-versus` it evaluates the two inputs and compares the difference; with `data-component` it replays the unit total of the component instance.

### 7.3 The tags

| Tag | Prints |
|---|---|
| `price` | the price of a product for dimensions and choices |
| `from` | "from" and the smallest price of an article of a product |
| `option` | an option: its label and its surcharge |
| `options` | the table of the values of a property, with their surcharges |
| `grid` | the base price grid of a product, or a slice of it |
| `matrix` (filter) | a table made from one or several grids, with a selection of rows and columns |
| `example` | a worked example: lines and total, evaluated by the reader |
| `explain` | the sentences that explain a price (§7.6) |
| `swatch` | colour dots for the values of a choice, with surcharges |

The parameters of each tag, and the HTML it writes, are in Annex A. A grid cell that the tariff does not give (`null`, a combination that cannot be made) is written empty with the class `oqf-grid__cell--empty` and no `data-amount`; it is not an error.

```liquid
{% price product: "vr_alu37", width: 1200, height: 1500, options: "operation=radio" %}
{% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500" %}
{% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
```

#### 7.3.1 Base price, options and supplements

A document MUST NOT let a price hold an option without saying so, nor call "included" a value that is paid or that does not apply.

- **Base price.** The base price of an evaluation is the sum of its lines of kind `base`, plus the lines of the choices that the author of the template gave. A choice made by default is not in it, and neither is a component or a tax line.
- **Grids.** A cell of `grid` prints the base price, and the document says beside the grid what comes on top of it. When the default choices cannot make the article at these dimensions (a default not allowed there, a mandatory choice without value), the renderer asks the reader again with choices that can, and prints the base price of that article. A cell is left empty **only** when no choice makes the article at these dimensions. An author who wants the unit total asks for it (`price: "total"`), and the document says what it holds.
- **Supplements.** A supplement is counted from the base price, not from the configuration by default: a free value is "included" even when the default value is a paid one. A value that does not apply in the configuration shown is never "included": its price is written with its condition, or the document says that it depends on the dimensions or on another choice. A value limited to some sizes or choices, or fitted by default for some, carries a mention. When no single supplement can be given (a formula of a product with dimensions that the tag does not give, or of a configuration that the tag does not state; a choice that moves the base price from one smallest price to another), the value is written "article from" and the smallest price of an article that has it, never a sentence in the place of a price. A negative amount (a reduction sold as an article) is written alone, without "from". A value without a price of its own that is both the cheapest and unchanged in the reference article stays "included".
- **Smallest price.** `from` and `minimum` print the smallest unit total of an article that can be made, over the dimensions of the tables, the values of the choices, the components and the other numbers, down to the limits that the tariff sets on them (a choice allowed only from 1350 mm is priced at 1350 mm, not at the default width). The element carries the input of that article in `data-input` (for example `{"width":800,"height":1000,"trim":"essential"}`), so that the check can replay it. A renderer that cannot find it safely in a reasonable time MUST raise an error (§5.6) and MUST NOT print a price that may not be the smallest.

### 7.4 Declared amounts

A number that the tariff does not compute (a fee printed in a note, a price that the supplier gives on the cover) MAY be written by hand **only** with the tag `manual`: `{% manual "160 € excl. VAT" %}` writes `<span class="oqf-manual" data-oqf="manual">…</span>`. The check does not replay it and lists it in its report (§13.2). Any other hand-written amount is a violation of rule P1 (in the sources) and of rule P9 (in the output).

### 7.5 Filters that give amounts

A filter that produces an amount of the reader (`amount`, `surcharge`, `minimum`) returns the **decimal value** (`"199.00"`), usable in a comparison or a sum. To be printed, it goes through a format filter (`euros`, `number`, `per_m2`, `per_lm`, `mm`, `m`, `percent`), which writes a **marked element** (§7.2) exactly as a tag does: `{{ "vr_alu37" | amount: width: 1200, height: 1500 | euros }}` gives `<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500}' data-amount="199.00" data-via="filter">199.00 €</span>`. A raw decimal value printed without a format filter is not marked and so not replayed: a template SHOULD NOT print it; a number typed by hand and then formatted (`{{ 160 | euros }}`) is an unmarked amount (rule P9). `matrix` marks every cell it prints. `cell` and `price_text` read tables of the package without asking the reader (no product, no input): `cell` prints a raw table value, and `price_text` wraps an amount in currency in a declared element `<span class="oqf-manual">`, which the check lists but cannot replay. So every amount of the reader that is printed stays replayable, and every other amount is declared.

The only text that rule P9 does not look at is what the reader itself generates to explain a price: the elements of class `oqf-explain` (§7.6) and `oqf-option__form` (the sentence about the price form of an option). Amounts inside them are those of the tariff, written by the reader, and are not replayed. A renderer MUST count in `filters.amounts` of its report (§13.2) the amounts that were written by filters.

### 7.6 Sentences generated from price forms

The tags `explain` and the filter of the same name write a sentence from the **price form** of the tariff (Part 1 §9.2); they do not invent. When the form cannot be said in a sentence, they refer to an example. Amounts in a sentence are written with §7.7. The sentences, in English and in French:

| Price form | Sentence |
|---|---|
| a grid, `lookup: "ceil"` | The price is read in a table by *axis 1* and *axis 2*. A dimension between two values of the table takes the higher one. |
| a grid, `lookup: "floor"` | … takes the lower one. |
| a grid, exact lookup | … A dimension must be one of the values of the table. |
| `rate` with `quantityStep`, `minQuantity` | *R* € per *unit*, quantity rounded up to the next *step* *unit*, minimum charged *min* *unit*. |
| `percent` of `base` | *P* % of the base price. |
| `percent` of other lines | *P* % of the amount of "*label of the line*". |
| `minAmount` | Minimum charged: *M*. |
| `amount` constant | Fixed amount: *A*. |
| `onRequest` | On request. |
| an expression | Calculated by a formula: see the example. |

| Forme de prix | Phrase |
|---|---|
| une grille, `lookup: "ceil"` | Le prix se lit dans un tableau selon *axe 1* et *axe 2*. Une dimension comprise entre deux valeurs du tableau prend la valeur supérieure. |
| une grille, `lookup: "floor"` | … prend la valeur inférieure. |
| une grille, recherche exacte | … Une dimension doit être une des valeurs du tableau. |
| `rate` avec `quantityStep`, `minQuantity` | *R* € le *unité*, quantité arrondie au *pas* *unité* supérieur, minimum facturé *min* *unité*. |
| `percent` de `base` | *P* % du prix de base. |
| `percent` d'autres lignes | *P* % du montant de « *libellé de la ligne* ». |
| `minAmount` | Minimum facturé : *M*. |
| `amount` constant | Montant fixe : *A*. |
| `onRequest` | Sur demande. |
| une expression | Calculé par une formule : voir l'exemple. |

The axes are named by the label of the property of the same id as the axis (`Height`, `Width`); a unit code (Part 1 §2.5) is written as its sign (`MTK` as `m²`, `MTR` as `m`).

The **availability** of an option (Part 1 §5 and §10) is written as a sentence only for simple cases (`allowedWhen: width <= 3250` as "Up to 3.25 m wide"). When the condition is too complex for a sentence, a renderer MUST NOT invent one: it lists the values with the reader (it evaluates the availability of each value of the properties involved) and prints a **matrix** of availability.

### 7.7 Numbers, currency and units

The format filters of Annex A write numbers with the separators of the language of the document (`lang`):

| Language | Thousands | Decimal |
|---|---|---|
| `fr` and its variants | a narrow no-break space (U+202F) | `,` |
| every other language | `,` | `.` |

The symbol of the currency follows the number after a no-break space (U+00A0): `1,027.76 €` in English, `1 027,76 €` in French. `euros`, `per_m2`, `per_lm`, `mm`, `m`, `percent` write the units `€`, `€/m²`, `€/lm` (`€/ml` in French), `mm`, `m`, `%`. `settings.format` overrides the thousands separator and the space before the symbol. A tariff whose currency (`tariff.currency`) is not `EUR` is not printable (§16): a validator reports rule P7, and a print renderer MUST refuse to build a document of it, with or without `print/`.

---

## 8. Pages, paper and page breaks

### 8.1 Paper tokens

A **paper token** is a size, then optionally `-landscape` or `-portrait`, without a space: `A4`, `A3-landscape`, `Letter-portrait`. The sizes are `A0` to `A6`, `B4`, `B5`, `Letter`, `Legal` and `Tabloid`, in millimetres:

| Size | mm | Size | mm | Size | mm |
|---|---|---|---|---|---|
| A0 | 841 × 1189 | A4 | 210 × 297 | B5 | 176 × 250 |
| A1 | 594 × 841 | A5 | 148 × 210 | Letter | 216 × 279 |
| A2 | 420 × 594 | A6 | 105 × 148 | Legal | 216 × 356 |
| A3 | 297 × 420 | B4 | 250 × 353 | Tabloid | 279 × 432 |

No orientation means portrait. A renderer MAY also accept the spaced forms `A4 portrait` and `A3 landscape` on a command line.

### 8.2 Which format applies

For a page, the first of these that exists decides, from the most specific to the least:

1. the format of the **named page** the page belongs to (§8.3): nothing overrides it;
2. the `paper` parameter chosen by the user, which replaces the formats below it;
3. the `paper` of the front matter of the document (§6.1);
4. the paper of the model (`page.size` and `page.orientation`), then of the manifest;
5. `A4` portrait.

The document writes its paper in CSS, always: `@page { size: A3 landscape; margin: … }`. **The format is chosen in the CSS of the document, never in the parameters of the PDF engine** (§8.6): without `@page size`, engines print on Letter.

```css
@page { size: A4 portrait; margin: 15mm; }
@page grid { size: A3 landscape; margin: 12mm; }
.oqf-page[data-page="grid"] { page: grid; }
```

### 8.3 Named pages

`page.named` gives names to formats: `"named": { "grid": "A3-landscape" }`. A page element that carries `data-page="grid"` (or whose front matter has `page: grid`) is printed on that format, whatever the user's `paper`: a folding A3 grid in an A4 document. A renderer writes one `@page` rule per name and one `page:` rule per name.

![Named pages and mixed formats](../assets/named-pages.svg)


An engine that does not mix formats in one run (a page cut off, a table pushed to the next page) is not a limit of this specification: the renderer MAY convert **series of pages of the same format** and merge the PDFs, in which case it writes the page numbers itself (§8.5).

### 8.4 Page breaks

The renderer supplies, and a model MUST NOT remove, these rules:

```css
.oqf-page            { break-after: page; }
.oqf-page:last-child { break-after: auto; }          /* no blank page at the end */
.oqf-grid thead      { display: table-header-group; } /* the header repeats on every page */
.oqf-grid tr         { break-inside: avoid; }         /* a row is never cut */
h2, h3               { break-after: avoid; }          /* a title is never alone at the bottom */
.oqf-keep            { break-inside: avoid; }
p                    { orphans: 3; widows: 3; }
```

`break-before` and `break-after` with `recto` or `verso` behave as `page`: no blank page is inserted; a renderer that wants recto pages adds them itself. A block taller than a page is cut anyway. The column of row headers of a table is not repeated.

### 8.5 Numbers, contents and wide grids

- **"Page X / Y"**: CSS margin boxes (`@page { @bottom-right { content: "Page " counter(page) " / " counter(pages) } }`); `@page :first { @bottom-right { content: none } }` removes it from the cover. The footer of the settings uses it (`{pagination}`).
- **A contents with page numbers** cannot rely on `target-counter()`. A renderer makes **two passes**: a first PDF; the page of each target that the contents links to is read from it (the destinations of the PDF); the second pass writes these numbers in the HTML. The links of the contents stay active.
- **A grid too wide** for the paper is cut without a warning by the engines. A renderer MUST NOT leave it: it counts the amounts in the PDF (§13.1) and fails the check if some are missing. Four treatments are possible: reducing the type (`dense`, readable to about 0.7 of the size); landscape; a named A3 landscape page (§8.3); two tables with the row header repeated.

### 8.6 PDF engines

A renderer makes the PDF with an engine that implements CSS Paged Media: a headless Chromium, directly or through a conversion server, or any other. The engine MUST read the size and the margins from the CSS (`preferCSSPageSize`, or an engine that does it by nature), wait for the end of the rendering (§10.1), print the backgrounds, and print the **print** media (`emulatedMediaType=print`). It renders with the network cut (§2.3). It MUST NOT reduce the content silently to fit another paper. The result is the same HTML on every engine that follows these rules; the specification does not name one.

**Capabilities of three tested engines (informative).** A reference implementation prints one document that uses every capability with each engine, and checks the PDF capability by capability. The free engines tested are a headless Chrome or Chromium (the default), Gotenberg (a conversion server over Chromium) and Paged.js (a library that paginates in the page, then printed through Chrome).

| Capability | Chrome | Gotenberg | Paged.js, then Chrome |
|---|---|---|---|
| Mixed paper formats and named pages | yes | yes | no: every page takes the first size; filled by a series of documents merged |
| Table of contents with page numbers | yes (two passes) | yes (two passes) | yes, in one pass (`target-counter`) |
| Running headers and footers (margin boxes) | yes | yes | yes |
| "page n / N" | yes | yes | yes |
| Long tables, header row repeated | yes | yes | no |
| Images | yes | yes | yes |
| Internal links | yes | yes | yes |
| QR code (vector) | yes | yes | yes |
| PDF form fields and calculations | yes (post-processing, the same for every engine) | yes | yes |
| Fonts (embedded, accents and symbols extracted) | yes | yes | yes |
| Series of documents merged | yes | yes | yes |

On the price list of the showcase example (546 amounts, run in English and in French), Chrome and Gotenberg gave 7 pages and Paged.js gave 8; the three engines gave every amount in the text of the PDF (546 of 546). Paged.js is worth using only to get a table of contents in one pass.

---

## 9. Media and images

### 9.1 Where images come from

An image is a **file of the package**: a medium of the tariff (`media/…`, Part 1 §2.4), or a file under `print/images/`. The renderer copies each image that the document uses next to the output, and writes a relative address (`images/window.svg`). A file that is not in the package is not an image of the document.

### 9.2 The media index

`print/media.json`, or the file that the manifest names by `media` (optional), lets a model ask for an image by what it shows, not by its name:

```json
{ "images": [
  { "id": "window-front", "file": "media/window.svg", "category": "product-photo",
    "range": "windows", "product": "vr_alu37", "words": ["window", "front"], "code": "VR37" },
  { "id": "round-box", "file": "media/round-box.svg", "category": "pictogram", "words": ["box"] }
] }
```

`file` is a path of the package. `category` is free (`product-photo`, `pictogram`, `dimension-drawing`, `colour-chart`, …). The index is validated by `schemas/0.4/print-settings.schema.json#/$defs/mediaIndex`.

### 9.3 Looking for an image

`img` and `image` (Annex A) look for an image in this order: a path of the package; a file of `print/images/`; an entry of the index by `product`, by `code`, by `range` and `category`, then by `words` (the entry that shares most words). The `images` setting (§4.1) gives **explicit rules** and wins over the search:

```json
"images": { "rules": [
  { "product": "vr_alu37", "file": "media/window.svg" },
  { "value": "vr_alu37.operation.radio", "file": "media/round-box.svg" }
] }
```

A rule aims at a `product` or at a `value`; its `file` is looked for in `print/images/`, then as a path of the package. A rule that resolves nothing is listed in `report.images.rules_unresolved` (§13.2) and raises the visible error `image-rule-unresolved` (§5.6).

Nothing is guessed from a page of another document. When nothing matches, the renderer writes a **visible** picture "image missing" (`oqf-image--missing`) and counts it in the report (§13.2): it never leaves a hole and never takes an unrelated image.

---

## 10. The end of the rendering

### 10.1 `window.oqfReady`

A page that builds its pages by script MUST set `window.oqfReady = true` when **all the pages are built and the images are loaded**. An engine waits for this value (`window.oqfReady === true`) before it prints. A page built statically that carries a script sets it at once; a page with no script has nothing to set, and an engine does not wait for the value.

```html
<script>
  Promise.all(images.map((i) => i.decode().catch(() => {}))).then(() => { window.oqfReady = true; });
</script>
```

### 10.2 Static and client rendering

The templates MAY run in the page (**client** rendering) or before, in the renderer, which then writes a finished HTML file (**static** rendering). Both MUST give the same HTML. A static rendering is the way for an engine without script, for archiving, and for a file that is opened later.

---

## 11. Advanced functions

### 11.1 QR codes

`qrcode` (tag and filter) writes a **vector** QR code inline (an `svg`), of a side given in millimetres and an error correction level `L`, `M`, `Q` or `H`. It needs a QR library in the package (`libs`, role `qrcode`, §12); it never calls a service. The content is UTF-8; a card of contact (a vCard) is a valid content.

```liquid
{% qrcode "https://example.org/configure/vr_alu37", size: 20, ecc: "Q", label: "Open the configurator" %}
```

### 11.2 Links

Links are active in the HTML and in the PDF: internal (`#id`: contents, references to an annex, "see page") and external (a configurator, a product page online). An external link is a hyperlink (§2.3), not a resource. The check lists the links and fails when an internal one points to an id that does not exist (§13.1).

```html
<a href="#p-vr_alu37">Alu 37 roller shutter</a> · <a href="https://example.org/configure">Configure online</a>
```

### 11.3 PDF form fields and calculations

The tag `field` (Annex A) writes an `input` on the screen and an **anchor** in the document: a link whose address is `oqf-field:<name>`. After the PDF is made, a post-processing step reads the position of each anchor in the PDF, removes it and puts in its place a real field of the PDF form (text, area, list, check box, radio group) with the name, the initial value and the options of the tag. Nothing is sent anywhere: the form is filled and saved in the PDF.

A field MAY carry a **calculation** `calc`: an expression over the names of other fields (`+ - * /`, `round2`, `min`, `max`), for instance a quantity field times another field. The result is written in the French or English format of the document. A `calc` holds no number that stands for a price: a price is the initial value of a field written by a marked tag, and a number typed in `calc` as a price is a hand-written amount (§7.4).

Use needs the rights **`forms.fill`** (any field) and **`pdf.script`** (any `calc`): a module that declares neither cannot call `field`, or can call it only without `calc` (§3.4, rule P8).

```liquid
{% field name: "qty1", type: "number", w: 20 %}
{% field name: "qty2", type: "number", w: 20 %}
{% field name: "total_qty", type: "number", w: 20, readonly: true, calc: "qty1 + qty2" %}
{% field name: "boxes", type: "number", w: 20, readonly: true, calc: "round2(qty1 * qty2)" %}
```

### 11.4 PDF/A

A PDF/A document (the archive profile, ISO 19005) cannot carry script. A renderer that offers a PDF/A mode MUST refuse a `calc` and any JavaScript in the document, with an error (the reference implementation does so with the option `--pdfa`), and MUST NOT claim that its output is a complete PDF/A file unless it is. PDF/A and the right `pdf.script` are mutually exclusive for a given output.

### 11.5 Free HTML

A model MAY write HTML in its templates and in its Markdown pages, and CSS in its sheets. It is bounded by §2.3 (no remote resource), by §7 (no hand-written amount), and by the contract classes of §4.3 when it styles the output of a tag.

---

## 12. Libraries in the package

A template engine, a Markdown engine, a QR library, a PDF form library: each is a **file of the package** (under `print/libs/`), declared in `libs` of the print manifest, and **never a URL**:

| Member | Meaning |
|---|---|
| `id` | an identifier, unique in `libs` |
| `role` | `template-engine`, `markdown`, `qrcode`, `pdf-forms`, or `other` |
| `version` | the version of the library |
| `license` | an SPDX identifier |
| `path` | the file, relative to `print/`, MUST NOT be a URL (rule P2) |
| `sha256` | the hash of the file, which MUST equal the one in the package manifest (rule P5) |

```json
"libs": [
  { "id": "liquidjs", "role": "template-engine", "version": "10.31.0", "license": "MIT",
    "path": "libs/liquid.browser.min.js",
    "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" },
  { "id": "qrcode-generator", "role": "qrcode", "version": "1.4.4", "license": "MIT",
    "path": "libs/qrcode.min.js",
    "sha256": "60303ae22b998861bce3b28f33eec1be758a213c86c93c076dbe9f558c11c752" }
]
```

A renderer that runs templates itself MAY use its own engine instead of the library of the package, if the output is the same; a renderer that runs the templates in the page uses the libraries of the package. A library whose hash does not match is refused, and so is a script that is not in `libs`.

---

## 13. The check

The check proves that a document says what the tariff says. A print renderer MUST offer it, and a document that fails it MUST NOT be presented as a result of this module.

### 13.1 What is checked

1. **Replay.** Every element with `data-amount` is evaluated again by a reader of Part 1 from `data-product` and `data-input` (§7.2), and its amount is compared to the cent. A grid cell is evaluated with the fixed choices of its table, its `data-x` and `data-y` on the two axes named by `data-axis-x` and `data-axis-y`, and its `data-with`; its amount is compared to the base price (§7.3.1), or to the unit total when the grid has `data-price="total"`. An empty cell is a mismatch when a choice makes the article there. A matrix cell is evaluated with all its `data-input`. A value written "included" is evaluated too: it must add nothing. Zero difference is required.
2. **Text of the PDF.** Each marked amount, as it is printed, is found in the text of the PDF, as many times as it is printed. A grid cut by the engine fails here.
3. **No amount outside a mark** (rule P9): no text of the output looks like an amount (a number followed by a currency symbol or code) outside a marked element, a `manual`, or the explanatory zones of §7.5 (`oqf-explain`, `oqf-option__form`).
4. **Links.** Every internal link points to an id of the document; the external ones are listed.
5. **Pages.** The number of pages and the size of every page agree with the paper and the named pages (`pdfinfo` or an equal tool): a page whose size is none of the papers of the document (its `@page` rules, or the `papers` the caller gives) is listed in `pages.mismatch`.
6. **Raw ids.** No raw identifier of the tariff is printed where a label should be (a value id, a property id): each one found is listed in `raw_ids`.
7. **Hashes and resources.** The files of `print/` are those of the package manifest (§2.2), the libraries have their hashes (§12), and the document loads nothing from outside (§2.3): every `src`, `href` of a resource, `url()` and `@import` that is not local, and every request blocked while the document was rendered (§2.3), is listed in `resources.remote`.
8. **Errors and images.** The count of visible errors (§5.6) is zero; the images that are missing are counted and reported.

### 13.2 The report

A renderer writes a report as JSON, with at least:

```json
{
  "ok": true,
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "model": "price-list",
  "replay": { "amounts": 128, "tables": 3, "mismatches": [] },
  "pdf": { "expected": 128, "missing": [] },
  "unmarked": [],
  "manual": [ { "text": "160 € excl. VAT", "page": 2 }, { "text": "199.00 €", "page": 11, "kind": "documentation" } ],
  "filters": { "amounts": 12 },
  "links": { "internal": 14, "broken": [], "external": 2 },
  "pages": { "count": 12, "sizes": ["210x297", "210x297", "420x297"], "mismatch": [] },
  "images": { "placed": 9, "distinct": 7, "missing": 1, "rules_unresolved": [] },
  "hashes": { "checked": 22, "bad": [] },
  "raw_ids": [],
  "resources": { "remote": [] },
  "errors": []
}
```

An entry of `manual` has `kind: "documentation"` when the amount is in documentation code (rules P1 and P9): it is listed but is neither a violation nor replayed.

`ok` is the verdict of §13.3. The step that builds the document writes a shorter report of its own, `report.json` beside the HTML, which the check completes: `package` (the tariff id), `model`, `paper` (the paper token), `amounts` (the number of marked amounts), `images` (`placed`, `distinct`, `missing`), `errors`, and `pages`, a list of `{ id, paper, amounts }`, one per page or part.

A renderer MAY let its user choose how strictly the rights of §3.4 are enforced (for instance an option `--rights enforce|warn|off` of a command line). This is informative: rule P8 is required for conformance, and a validator reports it whatever the option.

### 13.3 Verdict

The check **passes** (`ok` is `true`) when `replay.mismatches`, `pdf.missing`, `unmarked`, `links.broken`, `pages.mismatch`, `hashes.bad`, `raw_ids`, `resources.remote` and `errors` are empty. A program SHOULD signal a failure by a non-zero exit code, and SHOULD show the verdict of the check next to the document.

---

## 14. Styles and themes

This section is **informative**. A style is a settings file (§4) and a sheet (§4.3), put in a folder that a model extends (§4.2); the starters are published in `print/0.4/starters/` (`classic`, `modern`, `inventive`, `catalogue`, `dense-list`, with the page layouts `table-and-photo`, `two-columns`, `photo` and `product-page`), free to copy and to change: each starter folder holds `settings.json`, `main.liquid` (a generic template) and `style.css`; the layouts (`table-and-photo.liquid`, `two-columns.liquid`, `photo.liquid`, `product-page.liquid`, `layouts.css`, in `starters/layouts/`) are copied into `print/shared/layouts/`. Copy the folder of a starter into `print/models/<name>/` of a package, and `extends: "models/classic/settings.json"` reads it. A copied starter MUST get a model id that is unique in the manifest (for example `starter-classic` when the package already has a model `classic`). Five are described.

| Style | Look | Settings that make it |
|---|---|---|
| `classic` | a paper price list: a serif, a title with a thin rule, close tables with light borders, a quiet footer | `--oqf-font: Georgia, serif`, `--oqf-title-rule: 1px solid #999`, `--oqf-grid-head-bg: #efe9df` |
| `modern` | airy: a sans-serif font, frank colours, generous margins, flat table heads | `--oqf-font: "Inter", sans-serif`, `--oqf-accent-color: #0b5aa2`, `--oqf-margin-left: 22mm`, `--oqf-grid-rule: 0` |
| `inventive` | a magazine: a visual grid, large photos, a colour band by range, brand colours | `layout.thumbnails: "cards"`, `show.images: true`, `--oqf-title-size: 28pt`, `--oqf-accent-color: #d1495b`, a sheet with a thick border by range |
| `catalogue` | commercial: a title in a colour band, large images, the prices under the thumbnails | `--oqf-title-color: #fff`, `layout.thumbnails: "cards"`, `show.thumbnail_price: true` |
| `dense-list` | a long price list in small type: no images, tight tables | `--oqf-size: 7.4pt`, `--oqf-grid-size: 6.8pt`, `show.images: false`, small margins |

Two illustrative renderings of a price list of the roller-shutter example, in the classic and in the modern style. Every amount shown is one the reader gives.

![The classic style](../assets/render-classic.png)

![The modern style](../assets/render-modern.png)

```json
{
  "id": "modern",
  "extends": "models/classic/settings.json",
  "theme": {
    "--oqf-font": "Inter, Helvetica, Arial, sans-serif",
    "--oqf-size": "9.5pt",
    "--oqf-accent-color": "#0b5aa2",
    "--oqf-title-rule": "0",
    "--oqf-grid-rule": "0",
    "--oqf-grid-head-bg": "#e8f0f8",
    "--oqf-margin-left": "22mm",
    "--oqf-margin-right": "22mm"
  },
  "layout": { "thumbnails": "cards" }
}
```

A fictitious supplier brand adds its logo, its colours and its fonts the same way: `extends` a style, one `logo`, some `theme` variables, a sheet in `css`.

---

## 15. Rules of the print module

A package that carries `print/` conforms to this part when the documents of `print/` match their schemas and these rules hold. A validator MUST report a violation with the number of the rule. The rules of Part 1 §15 do not change.

| # | Rule |
|---|---|
| P1 | No template, Markdown page, settings file or style contains a hand-written amount (a number with a currency symbol or code) outside a declared `manual` (§7.4). An amount written in documentation code (`<pre>`, `<code>`, a `{% raw %}` block, a fenced Markdown block or inline code) is not a hand-written amount |
| P2 | No resource, library or style is addressed from outside the package: no `http:`, `https:`, `ftp:`, `file:` or protocol-relative address in `libs`, `src`, `url()`, `@import`; and no request is blocked while the document is rendered with the network cut (§2.3, §12) |
| P3 | Every file of `print/` is listed in `files` of the package manifest, with its hash (§2.2) |
| P4 | The tariff document carries no information for printing: no member `print`, no member whose name begins with `x-print` (§1.2) |
| P5 | The hash of every library of `libs` equals the one listed for the file in the package manifest (§12) |
| P6 | The manifest and the settings are valid: unique model ids, at most one `default`, one of `template` or `pages` per model, the default paper in `formats`, every token of `named` and `formats` a paper token, no loop in `extends`, a `paper` outside `formats` refused (§3, §4) |
| P7 | `target.tariff` is the `tariff.id` of the package, its `tariff.version` is in `target.versions`, `target.sha256`, when given, is the SHA-256 of `tariff.json`, and `tariff.currency` is `EUR` (§3.1, §7.7) |
| P8 | Every function that a template of a model calls has its rights declared in the `rights` of that model, and these are in the `rights` of the module (§3.4, Annex A). Checked by static analysis; a call built dynamically is not covered |
| P9 | The output has no amount outside a marked element, a `manual`, documentation code (as in P1) or an explanatory zone (`oqf-explain`, `oqf-option__form`) (§7.1, §7.5, §13.1) |

The rules that a schema can check (P2 for `libs`, P4, P6 in part) have their wrong documents in the list of `schemas/0.4/check.mjs`. The others have fixtures in `conformance/0.2/print/`, which later versions keep, completed by `conformance/0.3/print/` for what 0.3 adds to P2 and P7. In the suite of 0.2, `valid/` holds conforming packages, and `invalid/` holds one package per rule (`rule-P1-…`, `rule-P3-…`, `rule-P5-…`, two for P7, `rule-P8-…`, `rule-P9-…`). Rule P8 is checked by static analysis of the templates: a call built dynamically (a tag name computed at run time) is not covered.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "modules": ["print"],
  "files": [ { "path": "print/manifest.json", "sha256": "…" } ] }
```

---

## 16. Not in 0.4

Left for later versions: the entry page `print/index.html` with its parameters in the fragment of the address (`model`, `scope`, `range`, `product`, `selection`, `paper`, `lang`, `market`, `tax`), the member `entry` of the print manifest, and dealer conditions read by a template (the right `conditions.read`; sale prices are printed by Part 5 §9.3); a reference implementation MAY offer such a page, as an informative convenience that 0.4 does not define; dealer layers and buying-group layers that move, add or replace pages of the supplier's models without touching its package; documents and presentation pages bound to a product, a range or a chosen value (data sheets, installation notices, page images), with their category and their `print` setting; a tariff increase announced as an adjustment document applied before the dealer conditions; free-text explanations written by the author with variables read in the tariff (`explain.json`); tariffs in a currency other than the euro; right-to-left and vertical writing; a check of other outputs than HTML and PDF (Part 5 §9.7); a visual editor and its preview protocol; automatic choice of the treatment of a wide grid; an engine-independent test of the PDF. The function reference is Annex A; the supplier order form is not part of this module: it is the `factory` module of Part 4 ([part-4-factory.md](part-4-factory.md)).

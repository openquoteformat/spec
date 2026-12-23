# OpenQuote Format 0.4 — Annex A: Function reference (working draft)

Status: **working draft 0.4**. This annex is normative, in English. Its French mirror is [annex-a-functions.fr.md](../fr/annex-a-functions.fr.md); where they differ, this file wins. It is generated from `print/0.4/functions.json` (licence CC0-1.0) by `guides/tools/make-function-reference.mjs`: do not edit it by hand.

This annex lists every tag and filter that a print renderer MUST provide to the templates of Part 3 (§5), with its parameters, the HTML it writes, the rights it needs (Part 3 §3.4) and at least one example with its expected output. The names are English; each has a French alias, and a renderer MUST accept both (Part 3 §5.1). A parameter has an English name and a French alias too.

The functions of the category "Form templates" (A.5.10) are the ones that a factory renderer MUST provide to the templates of the forms of Part 4 (§8), besides the functions of Part 3 that Part 4 §8.7 allows; they read the filling plan, never the tariff or the order, and they write no amount.

Contents: A.1 Conventions · A.2 Index · A.3 Number formats · A.4 Value sources · A.5 Functions

---

## A.1 Conventions

- A **tag** is written `{% name parameter: value, … %}`; a **filter** is written `{{ value | name: parameter, … }}` (Part 3 §5.1).
- A parameter written without its name is read as the parameter whose position is given in the table (position 0 is the value of a filter).
- "Required" means that the function gives a visible error without it (Part 3 §5.6). A default is the value used when the parameter is absent.
- Examples run on the package named in each example (`examples/…` of this repository), with the amounts that the reference reader gives. The outputs are compared as DOM, not as text: the order of attributes and the white space between elements do not count. An output that is a list of fragments ("contains") is true when each fragment is found in the result.
- In the French rendering of an example the language of the document is `fr`; the texts and the number formats follow Part 3 §7.7.

## A.2 Index

| Function | French alias | Kind | Category | Rights |
|---|---|---|---|---|
| [`product`](#fn-filter-product) | `produit` | filter | Finding things in the tariff | `tariff.read` |
| [`article`](#fn-filter-article) | `article` | filter | Finding things in the tariff | `tariff.read` |
| [`label`](#fn-filter-label) | `libelle` | filter | Finding things in the tariff | `tariff.read` |
| [`exists`](#fn-filter-exists) | `existe` | filter | Finding things in the tariff | `tariff.read` |
| [`amount`](#fn-filter-amount) | `montant` | filter | Amounts | `tariff.read`, `price.compute` |
| [`minimum`](#fn-filter-minimum) | `minimum` | filter | Amounts | `tariff.read`, `price.compute` |
| [`surcharge`](#fn-filter-surcharge) | `valeur` | filter | Amounts | `tariff.read`, `price.compute` |
| [`price`](#fn-tag-price) | `prix` | tag | Amounts | `tariff.read`, `price.compute` |
| [`from`](#fn-tag-from) | `depuis` | tag | Amounts | `tariff.read`, `price.compute` |
| [`euros`](#fn-filter-euros) | `euros` | filter | Number and unit formats | none |
| [`per_m2`](#fn-filter-per_m2) | `au_m2` | filter | Number and unit formats | none |
| [`per_lm`](#fn-filter-per_lm) | `par_ml` | filter | Number and unit formats | none |
| [`mm`](#fn-filter-mm) | `mm` | filter | Number and unit formats | none |
| [`m`](#fn-filter-m) | `m` | filter | Number and unit formats | none |
| [`percent`](#fn-filter-percent) | `pourcent` | filter | Number and unit formats | none |
| [`number`](#fn-filter-number) | `nombre` | filter | Number and unit formats | none |
| [`explain`](#fn-filter-explain) | `explication` | filter | Explanations and worked examples | `tariff.read` |
| [`explain`](#fn-tag-explain) | `explication` | tag | Explanations and worked examples | `tariff.read` |
| [`example`](#fn-tag-example) | `exemple` | tag | Explanations and worked examples | `tariff.read`, `price.compute` |
| [`option`](#fn-tag-option) | `option` | tag | Options | `tariff.read`, `price.compute` |
| [`options`](#fn-tag-options) | `options` | tag | Options | `tariff.read`, `price.compute` |
| [`swatch`](#fn-tag-swatch) | `nuancier` | tag | Options | `tariff.read`, `price.compute` |
| [`grid`](#fn-tag-grid) | `grille` | tag | Tables | `tariff.read`, `price.compute` |
| [`matrix`](#fn-filter-matrix) | `matrice` | filter | Tables | `tariff.read`, `price.compute` |
| [`cell`](#fn-filter-cell) | `cellule` | filter | Tables | none |
| [`price_text`](#fn-filter-price_text) | `texte_prix` | filter | Tables | none |
| [`img`](#fn-filter-img) | `img` | filter | Images | none |
| [`image`](#fn-tag-image) | `image` | tag | Images | none |
| [`banner`](#fn-tag-banner) | `bandeau` | tag | Small marks and notes | none |
| [`legend`](#fn-tag-legend) | `legende` | tag | Small marks and notes | none |
| [`dot`](#fn-tag-dot) | `pastille` | tag | Small marks and notes | none |
| [`new`](#fn-tag-new) | `nouveau` | tag | Small marks and notes | none |
| [`noteref`](#fn-tag-noteref) | `renvoi` | tag | Small marks and notes | none |
| [`star`](#fn-tag-star) | `etoile` | tag | Small marks and notes | none |
| [`arrow`](#fn-tag-arrow) | `fleche` | tag | Small marks and notes | none |
| [`manual`](#fn-tag-manual) | `libre` | tag | Small marks and notes | none |
| [`qrcode`](#fn-tag-qrcode) | `qrcode` | tag | Document functions (QR code, PDF fields) | none |
| [`qrcode`](#fn-filter-qrcode) | `qrcode` | filter | Document functions (QR code, PDF fields) | none |
| [`field`](#fn-tag-field) | `champ` | tag | Document functions (QR code, PDF fields) | `forms.fill` |
| [`slot`](#fn-tag-slot) | `zone` | tag | Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes) | `forms.fill` |
| [`tick`](#fn-tag-tick) | `coche` | tag | Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes) | `forms.fill` |
| [`pick`](#fn-tag-pick) | `choix` | tag | Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes) | `forms.fill` |
| [`rows`](#fn-tag-rows) | `lignes` | tag | Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes) | none |
| [`codes`](#fn-tag-codes) | `codes` | tag | Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes) | none |

## A.3 Number formats

`euros`, `per_m2`, `per_lm`, `mm`, `m`, `percent`, `number`.

## A.4 Value sources

| source | |
|---|---|
| `products` | Ids, article codes and labels of the products of the tariff. |
| `article-codes` | Every known article code: products (`orderCode`) and values (`code`). |
| `properties` | Properties of a product (depends on `product`). |
| `values` | Values of a chosen property (depends on `product` and on the property). |
| `option-paths` | Every path "product.property.value" of the tariff. |
| `dimensions` | Values of the width and of the height of the price table of the product (depends on `product`). |
| `assignments` | Pairs "property=value" possible for a product. |
| `formats` | Formats of an amount: euros, per_m2, per_lm, mm, m, percent, number. |
| `css-classes` | The `oqf-*` classes of the contract (Part 3 §4.3) and the classes the model declares. |

## A.5 Functions

### A.5.1 Finding things in the tariff

#### `product` (filter) <a id="fn-filter-product"></a>

French alias: `produit` · Rights: `tariff.read`

Finds a product of the tariff by its id, its article code or its label. Printed alone, it writes its label. It gives an object: `id`, `code`, `label`, `technical_label`, `dimensions`, `ranges`, `properties`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product` | yes |  | source `products` | What is looked for (text). |

Position: 0: `value`

**Writes**: The product object; printed, its label (level `simple`). (kind: `object`)

**Examples**

The label of a product. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | product }}
```

Output:

```html
Roller shutter for an existing window, 37 mm slats
```

Fields of the object, found by its article code. (Package: `examples/roller-shutter`)

```liquid
{% assign p = "VR37" | product %}{{ p.id }}
```

Output:

```html
vr_alu37
```

#### `article` (filter) <a id="fn-filter-article"></a>

French alias: `article` · Rights: `tariff.read`

Finds an item by its ARTICLE CODE: a product (the literal part of its `orderCode`, before the first placeholder) or a value of a property (its `code`). A code of the form "CODE-WIDTHxHEIGHT" also gives the dimensions. It gives an object: `type`, `code`, `label`, `product`, `property`, `value`, `width`, `height`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `code` | `code` | `article-code` | yes |  | source `article-codes` | The article code. |

Position: 0: `code`

**Writes**: The article object; printed, its label. (kind: `object`)

**Examples**

The label of a product from its code. (Package: `examples/roller-shutter`)

```liquid
{{ "VR37" | article }}
```

Output:

```html
Roller shutter for an existing window, 37 mm slats
```

The dimensions read in the code. (Package: `examples/roller-shutter`)

```liquid
{% assign a = "VR37-1200x1500" | article %}{{ a.width }} x {{ a.height }}
```

Output:

```html
1200 x 1500
```

#### `label` (filter) <a id="fn-filter-label"></a>

French alias: `libelle` · Rights: `tariff.read`

The readable label of a product, of an article or of an option path "product.property.value", in the language of the document (level `simple`).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product-or-option` | yes |  | source `option-paths` | Product, article code or option path. |

Position: 0: `value`

**Writes**: The label. (kind: `text`)

**Examples**

The label of a value. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.operation.radio" | label }}
```

Output:

```html
Motor with a remote control
```

#### `exists` (filter) <a id="fn-filter-exists"></a>

French alias: `existe` · Rights: `tariff.read`

True when the product, the article code or the option path exists in the tariff (for an `{% if %}`).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` | yes |  |  | What is looked for. |

Position: 0: `value`

**Writes**: `true` or `false`. (kind: `boolean`)

**Examples**

A test of existence. (Package: `examples/roller-shutter`)

```liquid
{% if "vr_alu37.operation.radio" | exists %}yes{% else %}no{% endif %}
```

Output:

```html
yes
```

### A.5.2 Amounts

#### `amount` (filter) <a id="fn-filter-amount"></a>

French alias: `montant` · Rights: `tariff.read`, `price.compute`

The price of a product (its unit total, Part 1 §12) for dimensions and choices, computed by the reader. Alone it is the decimal text ("388.00"), usable in a comparison or a sum; formatted by `euros`, `number` or another format filter it becomes a MARKED element (`data-amount`, `data-product`, `data-input`, `data-via="filter"`) that the check replays and counts in `filters.amounts`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |

Position: 0: `product`, 1: `width`, 2: `height`, 3: `options`

**Writes**: A decimal text ("388.00"); formatted, a marked `<span class="oqf-price" data-oqf="filter">`. (kind: `text`)

**Examples**

The decimal text of the price. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | amount: width: 1200, height: 1500 }}
```

Output:

```html
199.00
```

With a choice, formatted. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | amount: width: 1200, height: 1500, operation: "radio" | euros }}
```

Output:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00" data-via="filter">388.00 €</span>
```

#### `minimum` (filter) <a id="fn-filter-minimum"></a>

French alias: `minimum` · Rights: `tariff.read`, `price.compute`

The smallest price of a product, the one of "from": the smallest unit total of an article that can be made. Fixing a dimension or a choice narrows the search. When it cannot be computed safely, an error. Formatted by a format filter it is a marked element, replayed by the check (as for `amount`).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |

Position: 0: `product`, 1: `width`, 2: `height`, 3: `options`

**Writes**: A decimal text ("388.00"); formatted, a marked `<span class="oqf-price" data-oqf="filter">`. (kind: `text`)

**Examples**

The smallest price of an article of the product. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | minimum }}
```

Output:

```html
150.00
```

With the width fixed at 2000. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | minimum: width: 2000 | euros }}
```

Output:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":2000,"height":1000}' data-amount="226.00" data-via="filter">226.00 €</span>
```

#### `surcharge` (filter) <a id="fn-filter-surcharge"></a>

French alias: `valeur` · Rights: `tariff.read`, `price.compute`

The surcharge of an option "product.property.value" (the amount of its line) for dimensions and choices. Alone a decimal text; formatted by a format filter, a marked element replayed by the check (as for `amount`).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `option-path` | yes |  | source `option-paths` | Path "product.property.value" (first value, without a name, or `path:`). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |

Position: 0: `path`, 1: `width`, 2: `height`, 3: `options`

**Writes**: A decimal text ("388.00"); formatted, a marked `<span class="oqf-price" data-oqf="filter">`. (kind: `text`)

**Examples**

A fixed surcharge. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.operation.radio" | surcharge: width: 1200, height: 1500 | euros }}
```

Output:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation" data-via="filter">189.00 €</span>
```

A surcharge that is a percentage of the base price. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.slat_color.grey" | surcharge: width: 1200, height: 1500 | euros }}
```

Output:

```html
<span class="oqf-price" data-oqf="filter" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"grey"}' data-amount="15.92" data-line="slat_color" data-via="filter">15.92 €</span>
```

#### `price` (tag) <a id="fn-tag-price"></a>

French alias: `prix` · Rights: `tariff.read`, `price.compute`

Prints the price of a product for dimensions and choices, computed by the reader, and marks it (`data-amount`): its unit total, or with `price: "base"` its base price alone (the lines `base` and those of the choices given), for a product with or without a price table. An amount that has no price (a dimension that cannot be made, a refused choice) becomes a visible error.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Another way to name the product: its article code, with the dimensions when it has the form "CODE-WIDTHxHEIGHT" ("VR37-1200x1500"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `components` | `composants` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices made inside the components of a composite product, "front_wheel.rim=carbon,rear_wheel.tyre.model=road": the first instance of each component; a component named alone ("front_wheel=wheel") chooses its product. They travel in `data-input` under the key `components`. |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format of the amount. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |
| `price` | `price` | `choice` |  |  | one of `base`, `total` | Which price: "total" (default) the unit total, "base" the base price alone. |

**Writes**: A `span` carrying `data-amount`, `data-product` and `data-input`. Classes: `oqf-price`. (kind: `inline`)

**Examples**

A shutter with a radio motor. (Package: `examples/roller-shutter`)

```liquid
{% price product: "vr_alu37", width: 1200, height: 1500, options: "operation=radio" %}
```

Output:

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="388.00">388.00 €</span>
```

By article code, with the dimensions in the code. (Package: `examples/roller-shutter`)

```liquid
{% price article: "VR37-1200x1500" %}
```

Output:

```html
<span class="oqf-price" data-oqf="price" data-product="vr_alu37" data-input='{"width":1200,"height":1500}' data-amount="199.00">199.00 €</span>
```

#### `from` (tag) <a id="fn-tag-from"></a>

French alias: `depuis` · Rights: `tariff.read`, `price.compute`

Prints "from" followed by the smallest price of the product: the smallest unit total of an article that can be made, over the dimensions of the tables, the choices, the components and the other numbers. When it cannot be computed safely in a reasonable time, an error: never a price that may not be the smallest. The element carries the input of that article, so that the check can replay it.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Another way to name the product: its article code, with the dimensions when it has the form "CODE-WIDTHxHEIGHT" ("VR37-1200x1500"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format of the amount. |
| `text` | `texte` | `text` |  | `"from"` |  | Text before the amount ("from" in English, "à partir de" in French). |
| `detail` | `detail` | `boolean` |  | `false` |  | Adds, in brackets, the dimensions of the cheapest cell. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |

**Writes**: A `span` with the text and a marked amount. Classes: `oqf-from`, `oqf-price`. (kind: `inline`)

**Examples**

A "from" price. (Package: `examples/roller-shutter`)

```liquid
{% from product: "vr_alu37" %}
```

Output:

```html
<span class="oqf-from" data-oqf="from">from <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150.00 €</span></span>
```

With the dimensions of the cheapest cell. (Package: `examples/roller-shutter`)

```liquid
{% from product: "vr_alu37", detail: true %}
```

Output:

```html
<span class="oqf-from" data-oqf="from">from <span class="oqf-price" data-product="vr_alu37" data-input='{"width":800,"height":1000}' data-amount="150.00">150.00 €</span> (800 × 1,000 mm)</span>
```

### A.5.3 Number and unit formats

#### `euros` (filter) <a id="fn-filter-euros"></a>

French alias: `euros` · Rights: none

An amount in euros, with the separators of the language of the document and a no-break space before the symbol.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |
| `short` | `court` | `boolean` |  | `false` |  | "790 €" instead of "790.00 €" when the cents are zero. |

Position: 0: `value`, 1: `short`

**Writes**: The formatted text. (kind: `text`)

**Examples**

A thousand separator. (Package: `examples/roller-shutter`)

```liquid
{{ 1027.76 | euros }}
```

Output:

```html
1,027.76 €
```

Short form without cents. (Package: `examples/roller-shutter`)

```liquid
{{ 790 | euros: true }}
```

Output:

```html
790 €
```

#### `per_m2` (filter) <a id="fn-filter-per_m2"></a>

French alias: `au_m2` · Rights: none

An amount per square metre.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |
| `short` | `court` | `boolean` |  | `false` |  | "790 €" instead of "790.00 €" when the cents are zero. |

Position: 0: `value`, 1: `short`

**Writes**: The formatted text. (kind: `text`)

**Examples**

A rate per m². (Package: `examples/roller-shutter`)

```liquid
{{ 38 | per_m2 }}
```

Output:

```html
38.00 €/m²
```

#### `per_lm` (filter) <a id="fn-filter-per_lm"></a>

French alias: `par_ml` · Rights: none

An amount per linear metre ("€/lm" in English, "€/ml" in French).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |
| `short` | `court` | `boolean` |  | `false` |  | "790 €" instead of "790.00 €" when the cents are zero. |

Position: 0: `value`, 1: `short`

**Writes**: The formatted text. (kind: `text`)

**Examples**

A rate per linear metre. (Package: `examples/roller-shutter`)

```liquid
{{ 12.5 | per_lm }}
```

Output:

```html
12.50 €/lm
```

#### `mm` (filter) <a id="fn-filter-mm"></a>

French alias: `mm` · Rights: none

A length in millimetres.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |

Position: 0: `value`

**Writes**: The formatted text. (kind: `text`)

**Examples**

Millimetres. (Package: `examples/roller-shutter`)

```liquid
{{ 1200 | mm }}
```

Output:

```html
1,200 mm
```

#### `m` (filter) <a id="fn-filter-m"></a>

French alias: `m` · Rights: none

Millimetres converted to metres.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |

Position: 0: `value`

**Writes**: The formatted text. (kind: `text`)

**Examples**

Metres. (Package: `examples/roller-shutter`)

```liquid
{{ 1200 | m }}
```

Output:

```html
1.2 m
```

#### `percent` (filter) <a id="fn-filter-percent"></a>

French alias: `pourcent` · Rights: none

A percentage, with only the decimals it needs.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |

Position: 0: `value`

**Writes**: The formatted text. (kind: `text`)

**Examples**

A percentage. (Package: `examples/roller-shutter`)

```liquid
{{ 12.5 | percent }}
```

Output:

```html
12.5 %
```

#### `number` (filter) <a id="fn-filter-number"></a>

French alias: `nombre` · Rights: none

A number with the separators of the language, and a number of decimals.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `number` | yes |  |  | The number to format (decimal text of the reader, or a number). |
| `decimals` | `decimales` | `integer` |  | `2` |  | Number of decimals. |

Position: 0: `value`, 1: `decimals`

**Writes**: The formatted text. (kind: `text`)

**Examples**

Two decimals. (Package: `examples/roller-shutter`)

```liquid
{{ 1242.5 | number: 2 }}
```

Output:

```html
1,242.50
```

### A.5.4 Explanations and worked examples

#### `explain` (filter) <a id="fn-filter-explain"></a>

French alias: `explication` · Rights: `tariff.read`

A plain sentence that explains how the price of a product or of an option is formed, written from the price forms of the tariff (Part 3 §7.6). Text without markup.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `product-or-option` | yes |  | source `option-paths` | Product, article code or option path. |

Position: 0: `value`

**Writes**: The sentence. (kind: `text`)

**Examples**

How the base price is formed. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37" | explain }}
```

Output:

```html
The price is read in a table by height and width. A dimension between two values of the table takes the higher one.
```

How a rate per area is applied. (Package: `examples/roller-shutter`)

```liquid
{{ "vr_alu37.insect_screen" | explain }}
```

Output:

```html
38.00 € per m², area rounded up to the next 0.5 m², minimum charged 1 m².
```

#### `explain` (tag) <a id="fn-tag-explain"></a>

French alias: `explication` · Rights: `tariff.read`

The explanation of a price in a paragraph block: the sentences of `explain`, one paragraph each. When the price form is a formula, the tag does not invent a sentence: it refers to an example.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `product-or-option` |  |  | source `option-paths` | Product, article code or option path (first value, or `product:`). |
| `product` | `produit` | `product` |  |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

Position: 0: `path`

**Writes**: A `div` with the paragraphs. Classes: `oqf-explain`. (kind: `block`)

**Examples**

The explanation of the base price. (Package: `examples/roller-shutter`)

```liquid
{% explain "vr_alu37" %}
```

Output:

```html
<div class="oqf-explain" data-oqf="explain"><p>The price is read in a table by height and width. A dimension between two values of the table takes the higher one.</p></div>
```

#### `example` (tag) <a id="fn-tag-example"></a>

French alias: `exemple` · Rights: `tariff.read`, `price.compute`

A worked example: the price lines and the total, evaluated by the reader for a given input, never written by hand. Lines of kind `eco` come after the total (Part 1 §9.7). A composite product shows one row per component, after its own lines (the total of the instance, marked with `data-component`), so that the rows add up to the total.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Another way to name the product: its article code, with the dimensions when it has the form "CODE-WIDTHxHEIGHT" ("VR37-1200x1500"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `components` | `composants` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices made inside the components of a composite product, "front_wheel.rim=carbon,rear_wheel.tyre.model=road": the first instance of each component; a component named alone ("front_wheel=wheel") chooses its product. They travel in `data-input` under the key `components`. |
| `input` | `saisie` | `object` |  |  | source `assignments` (depends on `product`) | A complete input: text "width=1200,height=1500,…" or a Liquid object. |
| `title` | `titre` | `text` |  |  |  | Caption or title (by default derived from the product). |
| `total` | `total` | `text` |  | `"Total excl. VAT"` |  | Label of the total row. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |

**Writes**: A `div` with a table of lines. Classes: `oqf-example`, `oqf-example__title`, `oqf-example__lines`, `oqf-example__total`, `oqf-example__component`, `oqf-example__eco`, `oqf-price`. (kind: `block`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `product`.

**Examples**

A shutter with a radio motor, a remote control, grey slats and an insect screen. (Package: `examples/roller-shutter`)

```liquid
{% example product: "vr_alu37", width: 2300, height: 2100, operation: "radio", remote: "five", slat_color: "grey", insect_screen: true %}
```

Output:

```html
<div class="oqf-example" data-oqf="example"><p class="oqf-example__title">Example of a calculation</p><table class="oqf-example__lines"><tbody><tr><td>Roller shutter, alu 37 slats</td><td class="oqf-price" data-amount="416.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="base">416.00 €</td></tr><tr><td>Operation: Radio motor</td><td class="oqf-price" data-amount="189.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="operation">189.00 €</td></tr><tr><td>Remote control: 5 channels</td><td class="oqf-price" data-amount="39.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="remote">39.00 €</td></tr><tr><td>Curtain colour: Anthracite grey</td><td class="oqf-price" data-amount="33.28" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="slat_color">33.28 €</td></tr><tr><td>Built-in insect screen</td><td class="oqf-price" data-amount="190.00" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="insect_screen">190.00 €</td></tr><tr class="oqf-example__total"><td>Total excl. VAT</td><td class="oqf-price" data-amount="867.28" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}'>867.28 €</td></tr><tr class="oqf-example__eco"><td>Eco-contribution</td><td class="oqf-price" data-amount="2.10" data-product="vr_alu37" data-input='{"width":2300,"height":2100,"operation":"radio","remote":"five","slat_color":"grey","insect_screen":true}' data-line="eco">2.10 €</td></tr></tbody></table></div>
```

### A.5.5 Options

#### `option` (tag) <a id="fn-tag-option"></a>

French alias: `option` · Rights: `tariff.read`, `price.compute`

Prints an option: its label, and its surcharge over the base price computed by the reader when the dimensions are given (or when the price is a constant). A free value is written "Included" without an amount; a value that does not apply there is said so, never "Included"; a value limited to some sizes or choices, or fitted by default for some, carries a mention.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `path` | `chemin` | `option-path` | yes |  | source `option-paths` | Path "product.property.value" (first value, without a name, or `path:`). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `display` | `affichage` | `list` |  | `"full"` | one of `full`, `label`, `price` | What is written. |
| `format` | `format` | `format` |  | `"euros"` | source `formats` | Format of the amount. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

Position: 0: `path`

**Writes**: A `span` with the label and a marked surcharge. Classes: `oqf-option`, `oqf-option__label`, `oqf-option__price`, `oqf-price`. (kind: `inline`)

**Examples**

The label and the surcharge of a motor. (Package: `examples/roller-shutter`)

```liquid
{% option "vr_alu37.operation.radio", width: 1200, height: 1500 %}
```

Output:

```html
<span class="oqf-option" data-oqf="option"><span class="oqf-option__label">Motor with a remote control</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189.00 €<small class="oqf-option__limit"> (fitted by default for some sizes or choices)</small></span></span>
```

Only the surcharge. (Package: `examples/roller-shutter`)

```liquid
{% option "vr_alu37.operation.radio", width: 1200, height: 1500, display: "price" %}
```

Output:

```html
<span class="oqf-option" data-oqf="option"><span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189.00 €<small class="oqf-option__limit"> (fitted by default for some sizes or choices)</small></span></span>
```

#### `options` (tag) <a id="fn-tag-options"></a>

French alias: `options` · Rights: `tariff.read`, `price.compute`

A table of all the values of a property of the product (label, surcharge over the base price computed by the reader when the dimensions are given; "Included" and the mentions are those of `option`). Without `property`, all the surcharges of the product.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `property` | `propriete` | `property` |  |  | source `properties` (depends on `product`) | The property (id or label). Absent: all the surcharges of the product. |
| `include` | `inclure` | `list-of-values` |  |  |  | Properties to keep (without `property`). |
| `exclude` | `exclure` | `list-of-values` |  |  |  | Properties to leave out. |
| `columns` | `colonnes` | `integer` |  |  |  | Number of columns of text. |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `title` | `titre` | `text` |  |  |  | Caption or title (by default derived from the product). |
| `limit` | `limite` | `integer` |  |  |  | Maximum number of lines. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

**Writes**: A `table` of rows label / surcharge. Classes: `oqf-options`, `oqf-option__label`, `oqf-option__price`, `oqf-option__included`, `oqf-price`. (kind: `block`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `product`, `choice`.

**Examples**

The ways to operate the shutter, with their surcharge. (Package: `examples/roller-shutter`)

```liquid
{% options product: "vr_alu37", property: "operation", width: 1200, height: 1500 %}
```

Output:

```html
<table class="oqf-options" data-oqf="options"><caption>How to open the shutter</caption><tbody><tr><td class="oqf-option__label">Strap to pull</td><td class="oqf-option__included" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"strap"}' data-property="operation">Included<small class="oqf-option__limit"> (not for every size or choice)</small></td></tr><tr><td class="oqf-option__label">Handle to turn</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"crank"}' data-amount="45.00" data-line="operation">+ 45.00 €</td></tr><tr><td class="oqf-option__label">Motor with a switch</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"wired"}' data-amount="129.00" data-line="operation">+ 129.00 €</td></tr><tr><td class="oqf-option__label">Motor with a remote control</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"radio"}' data-amount="189.00" data-line="operation">+ 189.00 €<small class="oqf-option__limit"> (fitted by default for some sizes or choices)</small></td></tr><tr><td class="oqf-option__label">Solar motor, no cable to run</td><td class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"operation":"solar"}' data-amount="349.00" data-line="operation">+ 349.00 €<small class="oqf-option__limit"> (not for every size or choice)</small></td></tr></tbody></table>
```

#### `swatch` (tag) <a id="fn-tag-swatch"></a>

French alias: `nuancier` · Rights: `tariff.read`, `price.compute`

Colour dots for the values of a choice property, each with its surcharge when the dimensions are given. The colour of a value comes from `swatches` of the theme (value id to colour), or from the `color` or `hex` of the value in the tariff; a neutral dot otherwise.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `property` | `propriete` | `property` | yes |  | source `properties` (depends on `product`) | A property of the product (id or label). |
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `width` | `largeur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Width in millimetres. A dimension between two values of the table takes the higher one when the table says so. |
| `height` | `hauteur` | `integer-mm` |  |  | source `dimensions` (depends on `product`) | Height in millimetres. |
| `columns` | `colonnes` | `integer` |  | `4` |  | Number of columns of text. |
| `limit` | `limite` | `integer` |  |  |  | Maximum number of lines. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

Position: 0: `property`

**Writes**: A `ul` of cells. Classes: `oqf-swatch`, `oqf-swatch__cell`, `oqf-swatch__dot`, `oqf-swatch__label`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `property`.

**Examples**

The colours of the curtain, with their surcharge for 1200 × 1500. (Package: `examples/roller-shutter`)

```liquid
{% swatch "slat_color", product: "vr_alu37", width: 1200, height: 1500, columns: 3 %}
```

Output:

```html
<ul class="oqf-swatch" data-oqf="swatch" data-product="vr_alu37" data-property="slat_color" style="--oqf-columns:3"><li class="oqf-swatch__cell" data-value="white"><i class="oqf-swatch__dot" style="background:#f1f0ea"></i><span class="oqf-swatch__label">White</span> <span class="oqf-option__included" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"white"}' data-property="slat_color">Included</span></li><li class="oqf-swatch__cell" data-value="grey"><i class="oqf-swatch__dot" style="background:#8b8c8d"></i><span class="oqf-swatch__label">Anthracite grey</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"grey"}' data-amount="15.92" data-line="slat_color">+ 15.92 €</span></li><li class="oqf-swatch__cell" data-value="oak"><i class="oqf-swatch__dot" style="background:#8b5a2b"></i><span class="oqf-swatch__label">Golden oak</span> <span class="oqf-option__price oqf-price" data-product="vr_alu37" data-input='{"width":1200,"height":1500,"slat_color":"oak"}' data-amount="24.88" data-line="slat_color">+ 24.88 €</span></li></ul>
```

### A.5.6 Tables

#### `grid` (tag) <a id="fn-tag-grid"></a>

French alias: `grille` · Rights: `tariff.read`, `price.compute`

The base price grid of a product: whole, a slice of dimensions, or for fixed choices. Each cell is the base price computed by the reader (the lines `base`, and those of the choices given in `options`), never an option included without saying so; the grid says what comes on top. A cell stays empty only when no choice makes the article at these dimensions. `price: "total"` prints the unit total with the default choices instead, and says what it holds.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `product` | `produit` | `product` | yes |  | source `products` | A product of the tariff: its id, its article code or its label ("vr_alu37", "VR37"). |
| `article` | `article` | `article-code` |  |  | source `article-codes` | Another way to name the product: its article code, with the dimensions when it has the form "CODE-WIDTHxHEIGHT" ("VR37-1200x1500"). |
| `widths` | `largeurs` | `range` |  |  | source `dimensions` (depends on `product`) | Columns to keep: a range "800-1500" or a list "800,900,1000" of values of the table. |
| `heights` | `hauteurs` | `range` |  |  | source `dimensions` (depends on `product`) | Rows to keep: a range or a list. |
| `dividers` | `traits` | `list-of-values` |  |  |  | Thick separating line AFTER these dimension values ("1000,1500"; "w1000" only for the width, "h1500" only for the height; "auto": every 500 mm). |
| `highlight` | `surligner` | `list-of-dimensions` |  |  |  | Highlights the cell used for these dimensions "widthxheight" ("1200x1500"; several separated by ";"). It is the cell the tariff reads (the higher value). |
| `title` | `titre` | `text` |  |  |  | Caption or title (by default derived from the product). |
| `unit` | `unite` | `list` |  | `"number"` | one of `number`, `euros` | How amounts are written in the cells: `number` (short number) or `euros`. |
| `empty` | `vide` | `text` |  | `""` |  | Text of a cell that cannot be made. |
| `legend` | `legende` | `boolean` |  | `false` |  | Adds under the table the sentence that explains how to read the dimensions. |
| `zebra` | `zebre` | `boolean` |  | `false` |  | Light stripes on the rows. |
| `dense` | `dense` | `boolean` |  | `false` |  | A tight table (small type, for big grids). |
| `options` | `options` | `assignments` |  |  | source `assignments` (depends on `product`) | Choices as "property=value,property=value" ("operation=radio,slat_color=grey"). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |
| `<property>` | `<propriété>` | `assignment` |  |  | source `values` (depends on `product`, `property`); any property of the product | Any property of the product can be given by its own name ("operation: \"radio\""). |
| `price` | `price` | `choice` |  |  | one of `base`, `total` | What a cell prints: "base" (default) the base price, "total" the unit total with the default choices. |

**Writes**: A `figure` with a `table`; every price cell carries `data-amount`, `data-x`, `data-y`; the table carries `data-product`, `data-input` (the fixed choices), `data-axis-x`, `data-axis-y` and `data-line`. Classes: `oqf-grid-figure`, `oqf-grid`, `oqf-grid--dense`, `oqf-grid__corner`, `oqf-grid__head`, `oqf-grid__row`, `oqf-grid__cell`, `oqf-grid__cell--empty`, `oqf-grid__cell--hl`, `oqf-grid__sep-r`, `oqf-grid__sep-b`, `oqf-grid__legend`, `oqf-price`. (kind: `block`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `product`, `choice`.

**Examples**

A slice of the grid, one cell highlighted, thick lines after the width 1200 and the height 1000. (Package: `examples/roller-shutter`)

```liquid
{% grid product: "vr_alu37", widths: "800-1600", heights: "1000-1500", highlight: "1200x1500", dividers: "w1200,h1000" %}
```

Output:

```html
<figure class="oqf-grid-figure" data-oqf="grid"><table class="oqf-grid" data-product="vr_alu37" data-input='{}' data-axis-x="width" data-axis-y="height"><caption>Roller shutter for an existing window, 37 mm slats</caption><thead><tr><th class="oqf-grid__corner">Height × Width</th><th class="oqf-grid__head">800</th><th class="oqf-grid__head oqf-grid__sep-r">1,200</th><th class="oqf-grid__head">1,600</th></tr></thead><tbody><tr><th class="oqf-grid__row oqf-grid__sep-b">1,000</th><td class="oqf-price oqf-grid__cell oqf-grid__sep-b" data-amount="150.00" data-x="800" data-y="1000">150</td><td class="oqf-price oqf-grid__cell oqf-grid__sep-r oqf-grid__sep-b" data-amount="172.00" data-x="1200" data-y="1000">172</td><td class="oqf-price oqf-grid__cell oqf-grid__sep-b" data-amount="198.00" data-x="1600" data-y="1000">198</td></tr><tr><th class="oqf-grid__row">1,500</th><td class="oqf-price oqf-grid__cell" data-amount="171.00" data-x="800" data-y="1500">171</td><td class="oqf-price oqf-grid__cell oqf-grid__cell--hl oqf-grid__sep-r" data-amount="199.00" data-x="1200" data-y="1500">199</td><td class="oqf-price oqf-grid__cell" data-amount="231.00" data-x="1600" data-y="1500">231</td></tr></tbody></table></figure>
```

#### `matrix` (filter) <a id="fn-filter-matrix"></a>

French alias: `matrice` · Rights: `tariff.read`, `price.compute`

A ready-to-print table read from one or several `grid` tables of the package: groups side by side, colour zones, empty rows left out, and a selection of rows and columns (a sub-range of an axis). It reads the tables and asks the reader for each price: it does not read a price written in the table.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | yes |  |  | An object `{ "groups": [ { "product", "table", "fixed"?, "rows"?, "columns"?, "zones"? } ], "corner"? }`: `product` and `table` name the grid, `fixed` the choices that stay fixed, `rows` and `columns` a range ("1000-1500") or a list of values of the axes, `zones` colours of areas of the table, `corner` the text of the corner cell. |

Position: 0: `spec`

**Writes**: A `table`; every price cell carries `data-amount`, `data-product`, `data-input`, `data-axes` and `data-line`. Classes: `oqf-grid`, `oqf-grid--matrix`, `oqf-grid__corner`, `oqf-grid__head`, `oqf-grid__row`, `oqf-grid__cell`, `oqf-grid__cell--empty`, `oqf-price`. (kind: `block`)

**Examples**

Two rows and two columns of the base grid. (Package: `examples/roller-shutter`)

```liquid
{{ spec | matrix }}
```

Output:

```html
<table class="oqf-grid oqf-grid--matrix" data-oqf="matrix"><thead><tr><th class="oqf-grid__corner">Height × Width</th><th class="oqf-grid__head">800</th><th class="oqf-grid__head">1,200</th></tr></thead><tbody><tr><th class="oqf-grid__row">1,000</th><td class="oqf-price oqf-grid__cell" data-amount="150.00" data-product="vr_alu37" data-input='{"height":1000,"width":800}' data-axes="height,width" data-line="base">150</td><td class="oqf-price oqf-grid__cell" data-amount="172.00" data-product="vr_alu37" data-input='{"height":1000,"width":1200}' data-axes="height,width" data-line="base">172</td></tr><tr><th class="oqf-grid__row">1,500</th><td class="oqf-price oqf-grid__cell" data-amount="171.00" data-product="vr_alu37" data-input='{"height":1500,"width":800}' data-axes="height,width" data-line="base">171</td><td class="oqf-price oqf-grid__cell" data-amount="199.00" data-product="vr_alu37" data-input='{"height":1500,"width":1200}' data-axes="height,width" data-line="base">199</td></tr></tbody></table>
```

#### `cell` (filter) <a id="fn-filter-cell"></a>

French alias: `cellule` · Rights: none

The value of a cell of a `rows` table of the package (pages of data written by hand): `{ table, key, column, package? }`. It prints what the table holds; it is not a price.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | yes |  |  | An object `{ table, key, column }`: the table, the value of its key column, the column. |

Position: 0: `spec`

**Writes**: The value of the cell. (kind: `text`)

**Examples**

The surcharge percentage of a colour. (Package: `examples/roller-shutter`)

```liquid
{{ spec | cell }}
```

Output:

```html
8
```

#### `price_text` (filter) <a id="fn-filter-price_text"></a>

French alias: `texte_prix` · Rights: none

Writes a cell of a `rows` table as a surcharge: "+ 8 %", "+ 257.00 €", "- 80.00 €". Members: `table`, `key`, `column`, `format` (`euro`, `pct`, `euro_lm`), `plus` (write the sign), `unit`, `suffix`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `spec` | `valeur` | `object` | yes |  |  | An object `{ table, key, column, format, plus, unit, suffix }`. |

Position: 0: `spec`

**Writes**: The text. (kind: `text`)

**Examples**

A percentage with its sign. (Package: `examples/roller-shutter`)

```liquid
{{ spec | price_text }}
```

Output:

```html
+ 8 %
```

### A.5.7 Images

#### `img` (filter) <a id="fn-filter-img"></a>

French alias: `img` · Rights: none

The address of an image of the package: a file name (a path of the package, then the images of the model) or words to look for in the media index. The image is copied next to the output; the address is relative. When nothing matches, the address of a visible "missing image" pictogram, counted in the report.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` | yes |  |  | A file name, or words to look for. |

Position: 0: `value`

**Writes**: A relative address. (kind: `text`)

**Examples**

A file of the package. (Package: `examples/showcase`)

```liquid
{{ "media/window.svg" | img }}
```

Output:

```html
images/window.svg
```

#### `image` (tag) <a id="fn-tag-image"></a>

French alias: `image` · Rights: none

Places an image in a `figure`: a file, or a search in the media index by category, range, product, words or code. When nothing matches, a visible placeholder.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `file` | `fichier` | `text` |  |  |  | A name or a path (first value). |
| `product` | `produit` | `product` |  |  | source `products` | A product of the tariff whose picture is looked for. |
| `category` | `categorie` | `text` |  |  |  | Category of the media index (product-photo, pictogram, dimension-drawing, colour-chart…). |
| `range` | `gamme` | `text` |  |  |  | Range of the media index. |
| `words` | `mots` | `text` |  |  |  | Words to look for. |
| `width` | `largeur` | `text` |  |  |  | Width: a number is millimetres, otherwise a CSS length. |
| `height` | `hauteur` | `text` |  |  |  | Height, same rule. |
| `caption` | `legende` | `text` |  |  |  | Caption. |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

Position: 0: `file`

**Writes**: A `figure` with an `img`. Classes: `oqf-image`, `oqf-image--missing`. (kind: `block`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `file`.

**Examples**

A captioned image, 40 mm wide. (Package: `examples/showcase`)

```liquid
{% image "media/window.svg", width: 40, caption: "A window" %}
```

Output:

```html
<figure class="oqf-image" style="width:40mm"><img src="images/window.svg" alt="A window"><figcaption>A window</figcaption></figure>
```

### A.5.8 Small marks and notes

#### `banner` (tag) <a id="fn-tag-banner"></a>

French alias: `bandeau` · Rights: none

A full-width banner for a title or a note.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` |  |  |  | The text (first value). |
| `color` | `couleur` | `text` |  |  |  | turquoise, pink, grey, yellow, blue, green, red, or the colour of a range (`color.<name>` of the theme). |
| `class` | `classe` | `css-class` |  |  | source `css-classes` | CSS class or classes added to the element, for the style of the model ("house big"). |

Position: 0: `text`

**Writes**: A `div`. Classes: `oqf-banner`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `text`.

**Examples**

A turquoise banner. (Package: `examples/roller-shutter`)

```liquid
{% banner "NOTE", color: "turquoise" %}
```

Output:

```html
<div class="oqf-banner oqf-banner--turquoise">NOTE</div>
```

#### `legend` (tag) <a id="fn-tag-legend"></a>

French alias: `legende` · Rights: none

The legend of the greyed and tinted cells of the grids.

**Parameters**

This function has no parameter.

**Writes**: A `div`. Classes: `oqf-legend-cells`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: none.

**Examples**

The legend. (Package: `examples/roller-shutter`)

```liquid
{% legend %}
```

Output:

```html
<div class="oqf-legend-cells"><span class="oqf-legend-cells__item"><i class="oqf-legend-cells__sample oqf-grid__cell--empty"></i> Cannot be made</span><span class="oqf-legend-cells__item"><i class="oqf-legend-cells__sample oqf-grid__cell--hl"></i> Cell read for the given dimensions</span></div>
```

#### `dot` (tag) <a id="fn-tag-dot"></a>

French alias: `pastille` · Rights: none

A coloured dot in the text (pink, yellow, blue, turquoise, green, red, grey).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | The colour. |

Position: 0: `value`

**Writes**: A `span`. Classes: `oqf-dot`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `value`.

**Examples**

A pink dot. (Package: `examples/roller-shutter`)

```liquid
{% dot "pink" %}
```

Output:

```html
<span class="oqf-dot oqf-dot--pink"></span>
```

#### `new` (tag) <a id="fn-tag-new"></a>

French alias: `nouveau` · Rights: none

The mention "New", in the text.

**Parameters**

This function has no parameter.

**Writes**: A `span`. Classes: `oqf-new`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: none.

**Examples**

The mention. (Package: `examples/roller-shutter`)

```liquid
{% new %}
```

Output:

```html
<span class="oqf-new">New</span>
```

#### `noteref` (tag) <a id="fn-tag-noteref"></a>

French alias: `renvoi` · Rights: none

A note reference "(1)".

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | The number. |

Position: 0: `value`

**Writes**: A `sup`. Classes: `oqf-noteref`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `value`.

**Examples**

Note 1. (Package: `examples/roller-shutter`)

```liquid
{% noteref 1 %}
```

Output:

```html
<sup class="oqf-noteref">(1)</sup>
```

#### `star` (tag) <a id="fn-tag-star"></a>

French alias: `etoile` · Rights: none

One to four asterisks, as a note reference.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `integer` |  |  |  | The number of asterisks (1 to 4). |

Position: 0: `value`

**Writes**: A `sup`. Classes: `oqf-star`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `value`.

**Examples**

Two asterisks. (Package: `examples/roller-shutter`)

```liquid
{% star 2 %}
```

Output:

```html
<sup class="oqf-star">**</sup>
```

#### `arrow` (tag) <a id="fn-tag-arrow"></a>

French alias: `fleche` · Rights: none

An arrow in the text.

**Parameters**

This function has no parameter.

**Writes**: A `span`. Classes: `oqf-arrow`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: none.

**Examples**

The arrow. (Package: `examples/roller-shutter`)

```liquid
{% arrow %}
```

Output:

```html
<span class="oqf-arrow">→</span>
```

#### `manual` (tag) <a id="fn-tag-manual"></a>

French alias: `libre` · Rights: none

An amount written by hand, DECLARED: the check does not replay it and lists it in its report. It is the only way to print a number that the tariff does not compute (Part 3 §7.4).

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `value` | `valeur` | `text` |  |  |  | The text ("160 € excl. VAT"). |

Position: 0: `value`

**Writes**: A `span` with `data-oqf="manual"`. Classes: `oqf-manual`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `value`.

**Examples**

A declared amount. (Package: `examples/roller-shutter`)

```liquid
{% manual "160 € excl. VAT" %}
```

Output:

```html
<span class="oqf-manual" data-oqf="manual">160 € excl. VAT</span>
```

### A.5.9 Document functions (QR code, PDF fields)

#### `qrcode` (tag) <a id="fn-tag-qrcode"></a>

French alias: `qrcode` · Rights: none

A vector QR code, inline (size in mm, error correction level L, M, Q or H). It needs the QR library declared in `libs` of the manifest (Part 3 §12); no network.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` | yes |  |  | The content (first value). |
| `size` | `size` | `integer` |  | `30` |  | Side in mm. |
| `ecc` | `ecc` | `list` |  | `"M"` | one of `L`, `M`, `Q`, `H` | Error correction level. |
| `label` | `label` | `text` |  |  |  | Alternative text. |

Position: 0: `text`

**Writes**: An `svg`. Classes: `oqf-qr`. (kind: `inline`)

**Short syntax.** In the short syntax of Part 3 §6.3, the unnamed values are read in this order: `text`.

**Examples**

A QR code of 20 mm. (Package: `examples/roller-shutter`)

```liquid
{% qrcode "https://example.org", size: 20 %}
```

The output contains:

- `<svg class="oqf-qr"`
- `width="20mm"`
- `height="20mm"`
- `role="img"`

#### `qrcode` (filter) <a id="fn-filter-qrcode"></a>

French alias: `qrcode` · Rights: none

The vector QR code of a text.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `text` | `texte` | `text` | yes |  |  | The content. |
| `size` | `size` | `integer` |  | `30` |  | Side in mm. |

Position: 0: `text`, 1: `size`

**Writes**: An `svg`, to print without escaping. Classes: `oqf-qr`. (kind: `text`)

**Examples**

A QR code of 20 mm. (Package: `examples/roller-shutter`)

```liquid
{{ "https://example.org" | qrcode: 20 }}
```

The output contains:

- `<svg class="oqf-qr"`
- `width="20mm"`

#### `field` (tag) <a id="fn-tag-field"></a>

French alias: `champ` · Rights: `forms.fill`

A form field: an `input` on screen, and an anchor that the post-processing of the PDF turns into a real field (text, area, list, check box, radio), with an optional calculation. It needs the rights `forms.fill` (and `pdf.script` for `calc`), Part 3 §11.3.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `name` | `name` | `text` | yes |  |  | Name of the field (letters, digits, `_`, `-`). |
| `type` | `type` | `list` |  | `"text"` | one of `text`, `number`, `textarea`, `select`, `checkbox`, `radio` | Type. |
| `w` | `w` | `integer` |  | `40` |  | Width in mm. |
| `h` | `h` | `integer` |  | `7` |  | Height in mm. |
| `size` | `size` | `number` |  |  |  | Font size of the text in points; it wins over the size given to the post-processing of the PDF (`fontSize`). Without it, that size applies, and one line of text is 10 pt by default. |
| `value` | `value` | `text` |  |  |  | Initial value. |
| `options` | `options` | `text` |  |  |  | Choices "a\|b\|c" (type `select`). |
| `group` | `group` | `text` |  |  |  | Group of radio buttons. |
| `readonly` | `readonly` | `boolean` |  |  |  | Read only. |
| `calc` | `calc` | `text` |  |  |  | Calculation "qty1*120.5" over the names of other fields: `+ - * /`, `round2`, `min`, `max`. |

**Writes**: A `span` with the `input` and the anchor. Classes: `oqf-field`, `oqf-anchor`. (kind: `inline`)

**Examples**

A text field of 60 mm. (Package: `examples/roller-shutter`)

```liquid
{% field name: "client", type: "text", w: 60 %}
```

Output:

```html
<span class="oqf-field" data-oqf-field='{"name":"client","type":"text","readonly":false}' style="width:60mm;height:7mm"><input type="text" name="client" value=""><a class="oqf-anchor" href="oqf-field:client" tabindex="-1" aria-hidden="true"></a></span>
```

### A.5.10 Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes)

#### `slot` (tag) <a id="fn-tag-slot"></a>

French alias: `zone` · Rights: `forms.fill`

The value of a slot of the filling plan, written as a form field whose initial value is the one of the plan (Part 4 §8.2). Inside `rows` it reads the cell of the current row; elsewhere it reads `common`, `totals` or, for a form of layout `sheet`, the current entry. The field can be edited by hand unless `readonly` is set. A cell in the state `todo` gives an empty, highlighted field with its hint as `title`; a cell in the state `empty` gives an empty field. It needs the right `forms.fill`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `name` | `nom` | `text` | yes |  |  | The slot of the plan (a slot declared in `mapping.json` of the form). |
| `w` | `w` | `number` |  | `20` |  | Width in mm. |
| `h` | `h` | `number` |  | `7` |  | Height in mm. |
| `type` | `type` | `list` |  |  | one of `text`, `number`, `textarea` | Type of the field; by default the type of the slot. A slot of type `check` or `choice` is drawn with `tick` or `pick`. |
| `readonly` | `readonly` | `boolean` |  | `false` |  | Read only. A field is editable by default. |

Position: 0: `name`

**Writes**: A `span` like the one of `field`, with `data-slot` (the slot) and `data-state` (`filled`, `empty` or `todo`). The name of the field is derived: `<form>__s<n>__r<m>__<slot>` for an entry (`r1` for a sheet), `<form>__s<n>__c__<slot>` for `common` and `<form>__s<n>__t__<slot>` for `totals`. Classes: `oqf-field`, `oqf-anchor`, `oqf-slot`, `oqf-slot--todo`. (kind: `inline`)

**Examples**

A slot that the plan fills with a code. (Package: `examples/window`)

```liquid
{% slot "glass", w: 12 %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "row": {
    "n": 1
  },
  "entry": {
    "units": [
      "1"
    ],
    "cells": {
      "glass": {
        "state": "filled",
        "value": "D1",
        "origin": {
          "kind": "table",
          "table": "glass_code",
          "key": {
            "glass": "dg_4_16_4"
          },
          "column": "code",
          "unit": "1"
        }
      }
    }
  }
}
```

The output contains:

- `oqf-slot`
- `data-slot="glass"`
- `data-state="filled"`
- `value="D1"`
- `href="oqf-field:window-reno__s1__r1__glass"`
- `width:12mm`

A slot that the plan leaves to complete: empty, highlighted, with its hint. (Package: `examples/window`)

```liquid
{% slot "glass" %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "row": {
    "n": 1
  },
  "entry": {
    "units": [
      "1"
    ],
    "cells": {
      "glass": {
        "state": "todo",
        "value": null,
        "origin": {
          "kind": "table",
          "table": "glass_code",
          "key": {
            "glass": "dg_4_16_4"
          },
          "column": "code",
          "unit": "1"
        },
        "reason": "table-miss",
        "hint": "glass absent from the table glass_code"
      }
    }
  }
}
```

The output contains:

- `oqf-slot--todo`
- `data-state="todo"`
- `value=""`
- `title="glass absent from the table glass_code"`

#### `tick` (tag) <a id="fn-tag-tick"></a>

French alias: `coche` · Rights: `forms.fill`

A tick box for a slot of type `check`: ticked when the value of the plan is `true`. The state is in the plan; the template writes no condition (Part 4 §8.3). A cell in the state `todo` gives a box that is not ticked and is highlighted. It needs the right `forms.fill`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `slot` | `zone` | `text` | yes |  |  | The slot of the plan, of type `check`. |
| `image` | `image` | `text` |  |  |  | A pictogram of the package (`images/`) drawn beside the box. |
| `label` | `libelle` | `text` |  |  |  | A text written beside the box. |
| `w` | `w` | `number` |  | `5` |  | Side of the box in mm. |

Position: 0: `slot`

**Writes**: A `span` with a check box field (the anchor of `field`, type `checkbox`), initially ticked as the plan says, with `data-slot` and `data-state`; `oqf-tick--on` when ticked. The name of the field is derived as for `slot`. Classes: `oqf-field`, `oqf-anchor`, `oqf-tick`, `oqf-tick--on`. (kind: `inline`)

**Examples**

A box ticked by the plan, with a label. (Package: `examples/entrance-door`)

```liquid
{% tick slot: "has_fanlight", label: "Fanlight" %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "filled",
        "value": "left",
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "hand",
          "valueId": "left"
        }
      }
    }
  }
}
```

The output contains:

- `oqf-tick--on`
- `data-slot="has_fanlight"`
- `data-state="filled"`
- `type="checkbox"`
- `checked`
- `href="oqf-field:door-sheet__s1__r1__has_fanlight"`
- `Fanlight`

#### `pick` (tag) <a id="fn-tag-pick"></a>

French alias: `choix` · Rights: `forms.fill`

One box of a group of choices (a radio button) for a slot of type `choice`: ticked when the value of the plan is equal to `value`. All the boxes of a slot form one group (Part 4 §8.4). When the plan has no value, or the cell is in the state `todo`, no box is ticked and the group is reported. It needs the right `forms.fill`.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `slot` | `zone` | `text` | yes |  |  | The slot of the plan, of type `choice`. |
| `value` | `valeur` | `text` | yes |  |  | The value that this box stands for. |
| `image` | `image` | `text` |  |  |  | A pictogram of the package (`images/`) drawn beside the box. |
| `label` | `libelle` | `text` |  |  |  | A text written beside the box. |
| `w` | `w` | `number` |  | `5` |  | Side of the box in mm. |

Position: 0: `slot`

**Writes**: A `span` with a radio field (the anchor of `field`, type `radio`, the group being the derived name of the slot), `oqf-pick`, with `data-slot`, `data-state` and `data-value`; `checked` when the value of the plan is `value`. Classes: `oqf-field`, `oqf-anchor`, `oqf-pick`. (kind: `inline`)

**Examples**

The box `left` of a group, ticked because the plan says `left`. (Package: `examples/entrance-door`)

```liquid
{% pick slot: "hand", value: "left", label: "Left" %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "filled",
        "value": "left",
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "hand",
          "valueId": "left"
        }
      }
    }
  }
}
```

The output contains:

- `oqf-pick`
- `data-slot="hand"`
- `data-value="left"`
- `type="radio"`
- `checked`
- `Left`

The same box when the plan leaves the choice to make. (Package: `examples/entrance-door`)

```liquid
{% pick slot: "hand", value: "left" %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "door-sheet",
    "layout": "sheet",
    "slots": {
      "has_fanlight": {
        "type": "check",
        "scope": "entry"
      },
      "hand": {
        "type": "choice",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0
  },
  "entry": {
    "units": [
      "5"
    ],
    "cells": {
      "has_fanlight": {
        "state": "filled",
        "value": true,
        "origin": {
          "kind": "choice",
          "unit": "5",
          "property": "fanlight",
          "valueId": "yes",
          "test": "fanlight == 'yes'"
        }
      },
      "hand": {
        "state": "todo",
        "value": null,
        "reason": "source-todo",
        "hint": "hand to confirm",
        "origin": {
          "kind": "none"
        }
      }
    }
  }
}
```

The output contains:

- `oqf-pick`
- `data-slot="hand"`
- `data-state="todo"`
- `type="radio"`

#### `rows` (tag) <a id="fn-tag-rows"></a>

French alias: `lignes` · Rights: none

The paginated grid of lines (Part 4 §8.5). A block tag: it repeats its content for each entry of the current sheet of the plan, then for each blank line of the sheet (`sheet.blank`). The number of lines is the one of the plan (`entries.perPage`): a template never writes it. Inside the block, `row.n` is the rank of the line in the page from 1, `row.blank` is true for a blank line, `row.units` lists the units of the entry and `row.class` is `oqf-row`, followed by `oqf-row--blank` for a blank line; `entry` is the entry of the line (null for a blank line). It is meaningful for a form of layout `table` only: for a form of layout `sheet` it gives the visible error `rows-not-table`. It needs no right.

**Parameters**

This function has no parameter.

**Writes**: The content of the block, once per entry and once per blank line; the tag writes no mark-up of its own. Classes: `oqf-rows`, `oqf-row`, `oqf-row--blank`. (kind: `block`)

**Examples**

One entry and one blank line. (Package: `examples/window`)

```liquid
{% rows %}<tr class="{{ row.class }}"><td>{% slot "mark", w: 30 %}</td></tr>{% endrows %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      },
      "mark": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 1,
    "entries": [
      {
        "units": [
          "1"
        ],
        "cells": {
          "mark": {
            "state": "filled",
            "value": "Living room",
            "origin": {
              "kind": "item",
              "field": "mark",
              "units": [
                "1"
              ]
            }
          }
        }
      }
    ]
  }
}
```

The output contains:

- `<tr class="oqf-row">`
- `<tr class="oqf-row oqf-row--blank">`
- `value="Living room"`
- `href="oqf-field:window-reno__s1__r1__mark"`
- `href="oqf-field:window-reno__s1__r2__mark"`

#### `codes` (tag) <a id="fn-tag-codes"></a>

French alias: `codes` · Rights: none

The legend of the codes of a table of `factory/tables/` (Part 4 §8.6): one line per code, with its label. By default only the codes that the plan writes in the current page are listed (`used`), in the order of the table. It reads a table of the package, like `cell` reads `data`, and writes no amount: it needs no right. A fixed sentence of a table is a text, not an amount.

**Parameters**

| Parameter | French alias | Type | Required | Default | Values | |
|---|---|---|---|---|---|---|
| `table` | `table` | `text` | yes |  |  | The table (its id in the manifest of the module). |
| `column` | `column` | `text` |  | `"code"` |  | The column of the codes. |
| `label` | `label` | `text` |  | `"label"` |  | The column of the labels. |
| `used` | `utilises` | `boolean` |  | `true` |  | List only the codes that appear in the page (or in the form with `scope: "form"`). |
| `scope` | `scope` | `list` |  | `"page"` | one of `page`, `form` | The extent searched for the codes used: the current page or the whole form. |

Position: 0: `table`

**Writes**: A `div` `oqf-codes` with one `div` `oqf-codes__item` per code, holding the code and its label. Classes: `oqf-codes`, `oqf-codes__item`. (kind: `block`)

**Examples**

The legend of the glazing codes written in the page. (Package: `examples/window`)

```liquid
{% codes "glass_code" %}
```

Variables given to the template:

```json
{
  "form": {
    "form": "window-reno",
    "layout": "table",
    "slots": {
      "glass": {
        "type": "text",
        "scope": "entry"
      }
    }
  },
  "sheet": {
    "n": 1,
    "of": 1,
    "blank": 0,
    "entries": [
      {
        "units": [
          "1"
        ],
        "cells": {
          "glass": {
            "state": "filled",
            "value": "D1",
            "origin": {
              "kind": "table",
              "table": "glass_code",
              "key": {
                "glass": "dg_4_16_4"
              },
              "column": "code",
              "unit": "1"
            }
          }
        }
      }
    ]
  }
}
```

The output contains:

- `class="oqf-codes"`
- `oqf-codes__item`
- `D1`

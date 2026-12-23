# OpenQuote Format in one read: the brief for an AI model

> Guide, not normative. The normative text is [the specification](../spec/0.4/en/oqf-0.4.md); where this brief and the specification differ, the specification wins.

This document is given to a model that must **write a tariff that is right the first time**. Every document you write says `"oqf": "0.3"` (0.4, the current version, adds nothing to a tariff: marked 0.3, it is read by the programs of 0.3 and of 0.4 alike). It is short on purpose. Every JSON example in it is checked by the reference reader (`node guides/tools/check-ai-brief.mjs`), so you can copy them.

Five rules before anything else:

1. **The proof decides.** What you write is accepted only when `oqf validate` accepts it and the conformance cases give the expected prices (section 6).
2. **Never invent a number.** A price, a limit, a step comes from a source. Mark it with `"x-source"`. What you do not know, you leave out and report.
3. **A number is a JSON number** (`71.67`), never a text (`"71.67"`). Amounts of grid cells and of cases are decimal strings (`"155.00"`).
4. **A name in an expression** is lower-case ASCII: letters, digits, `_`. It must resolve. Nothing resolves silently to zero.
5. **Copy the shapes below.** Do not invent members: an unknown member is an error.

## 1. What a tariff is, and the shape of a package

A tariff describes **configurable products and their prices**: what can be chosen, what is refused, what it costs. It does not describe screens. Any program that reads it computes the same price to the cent.

- A **product** has **properties** (what the user chooses or enters), **rules** (messages), **lines** (the price) and, possibly, **components** (other products placed inside it).
- A property is a `choice` (list of values), a `number` (dimension), a `boolean` (yes/no) or a `text`.
- A **line** is an amount with a **discount code**. The price of a product is the sum of its lines, plus the totals of its components.
- A **table** is a price grid (`grid`, one to eight axes) or a data table (`rows`).
- A **block** is a bundle of definitions shared by several products (`use`).
- An **expression** is a small formula in a string (`"width > 2000"`). It decides visibility, allowed values, defaults, prices, rules.
- **Ranges** are a browsing tree (range > category > products). They never change a price.
- Evaluation is a pure function: tariff + input (the user's choices) = result (values, messages, lines, total). Decimal arithmetic, no rounding surprises.
- A **conformance case** is an input plus the result expected by the supplier. Cases ship with the tariff and prove it.

A tariff is a **package**: a directory (or a `.oqf` ZIP).

```
my-tariff/
  manifest.json          required: version of the format, tariff id and version, SHA-256 of the other files
  tariff.json            required: the tariff document
  conformance/*.json     the conformance cases
  translations/*.json    optional: translation catalogues, declared by tariff.translations (3.22)
  media/**               optional: images and documents
  print/**, factory/**   optional modules: printing (Part 3), supplier order forms (Part 4)
```

<!-- check: manifest -->
```json
{
  "oqf": "0.3",
  "tariff": { "id": "demo_shutters", "version": "1" },
  "files": [
    { "path": "conformance/cases.json", "sha256": "0000000000000000000000000000000000000000000000000000000000000000" }
  ]
}
```

Never compute the hashes yourself: `node ../agent-kit/tools/make_manifest.mjs my-tariff` (the `agent-kit` repository) writes `manifest.json`, with the `id` and `version` of `tariff.json`. (`make-manifest.js` of the reader writes a 0.1 manifest.) What computes in a published version (`tariff.json` and its included files) is never modified: a correction of it is a new version. `print/`, `factory/`, media and translation catalogues may change without a new version. For a first trial, `oqf validate tariff.json` accepts a single document without manifest.

A package is refused when:

- a file is not listed in `manifest.json` (files that the system adds, such as names starting with `.`, are ignored): keep no note or backup there;
- it holds a symbolic link, or a ZIP has two entries with the same path;
- a path is not relative with `/`, or has `..`;
- a JSON object has two members with the same name.

## 2. The minimal complete skeleton

This tariff is valid. Every example of section 3 is added to it (they read `width`, `height` and the line `base`). Start from it.

<!-- check: skeleton -->
```json
{
  "oqf": "0.3",
  "tariff": {
    "id": "demo_shutters", "version": "1", "label": "Demo shutters",
    "currency": "EUR", "defaultLanguage": "en", "defaultDiscountCode": "std"
  },
  "supplier": { "id": "demo", "name": "Demo Supplier" },
  "discountCodes": [ { "id": "std", "label": "Standard" }, { "id": "motor", "label": "Motors" } ],
  "ranges": [
    { "id": "shutters", "label": "Shutters",
      "ranges": [ { "id": "roller", "label": "Roller shutters", "products": ["shutter"] } ] }
  ],
  "products": {
    "shutter": {
      "label": "Roller shutter",
      "properties": [
        { "id": "width", "type": "number", "label": "Width", "unit": "MMT", "integer": true,
          "min": 600, "max": 3000, "default": 1200, "required": true },
        { "id": "height", "type": "number", "label": "Height", "unit": "MMT", "integer": true,
          "min": 600, "max": 2500, "default": 1500, "required": true }
      ],
      "lines": [
        { "id": "base", "kind": "base", "label": "Roller shutter",
          "price": { "grid": "base_price", "at": ["height", "width"] } }
      ]
    }
  },
  "tables": {
    "base_price": {
      "type": "grid",
      "axes": [ { "id": "height", "values": [1000, 1500, 2500] },
                { "id": "width", "values": [1000, 1500, 2000, 3000] } ],
      "values": [
        ["100.00", "120.00", "140.00", "180.00"],
        ["130.00", "155.00", "180.00", "230.00"],
        ["190.00", "225.00", "260.00", null]
      ]
    }
  }
}
```

Reading it: required members are `oqf`, `tariff` (`id`, `version`, `currency`, `defaultLanguage`), `supplier` (`id`, `name`) and `products`. `currency` is the ISO 4217 code of the amounts of the source: take it from the source, never convert; a result carries it. **Every line ends up with a discount code**: here from `defaultDiscountCode`. The defaults (1200 x 1500) fall on the grid cell for width 1500, height 1500: 155.00.

The case that proves it (the conformance file is `{ "oqf": "0.3", "cases": [ ... ] }`):

<!-- check: case -->
```json
{
  "id": "defaults",
  "description": "Nothing entered: the defaults give the 1200 x 1500 cell, which is the 1500 x 1500 cell of the grid.",
  "input": { "product": "shutter" },
  "expect": {
    "status": "ok", "unitTotal": "155.00",
    "lines": [ { "id": "base", "kind": "base", "amount": "155.00", "discountCode": "std" } ],
    "messages": []
  }
}
```

## 3. Every common construction: an example and the rule not to forget

### 3.1 Ranges: range > category > products

<!-- check: tariff -->
```json
{
  "ranges": [
    { "id": "doors", "label": "Doors",
      "ranges": [ { "id": "garage", "label": "Garage doors", "products": ["garage_door"] } ] }
  ],
  "products": { "garage_door": { "label": "Garage door" } }
}
```

A range is `{ id, label, description?, media?, display?, products?, ranges? }`, nested as deep as needed: there are no named levels, a "category" is a range inside a range. A range holds **either** products **or** ranges, never both (a range with `products` and `ranges` is invalid). `display` is a hint for the program that shows the range (`list`, `images`, `grid`); it changes no calculation. A product id in `products` must exist. Range ids are unique in the whole tree. A product may appear in no range (a product sold only inside another one).

### 3.2 Product, block, constants, computed values

<!-- check: tariff -->
```json
{
  "blocks": {
    "common": {
      "computed": [ { "id": "area", "expr": "width * height / 1000000", "label": "Area (m2)" } ],
      "rules": [
        { "id": "max_area", "when": "area > max_area", "effect": "forbid", "on": "width",
          "message": "Maximum area {max_area} m2 for this model." }
      ]
    }
  },
  "products": {
    "shutter": { "use": ["common"], "constants": { "max_area": 6, "colours": ["white", "grey"] } }
  }
}
```

A block has the same members as a product (no `label`, `description`, `profile`, `orderCode`); it may define `measures` and `visual`. `use` lists the blocks, in order. Products of one range differ by their `constants`, so the block reads `max_area` and each product gives its value. Constants are numbers, texts, booleans, `null`, or lists of scalars; **a list is usable only on the right of `in`**. A computed value is a named expression, with no state. Names of properties, computed values, constants and components must be unique together in a product, once its blocks are merged.

### 3.3 Number property (dimension)

<!-- check: property -->
```json
{ "id": "drop", "type": "number", "label": "Drop length", "unit": "MMT",
  "integer": true, "min": 0, "max": "height", "step": 50, "default": 0 }
```

`min` and `max` are numbers or expressions. `step`: the value minus `min` must be a multiple of it. `unit` is a UN/ECE code (`MMT` millimetre, `MTR` metre, `MTK` square metre, `C62` piece). Lengths are in millimetres. A value outside the bounds is kept as entered and gives the error message `out-of-range`: nothing is clamped. Give `required: true` to a dimension the price needs. A `default` of the right type (a JSON number here, never `"1200"`).

### 3.4 Choice property (list) and its values

<!-- check: property -->
```json
{ "id": "operation", "type": "choice", "label": "Operation", "semantic": "operation",
  "required": true, "discountCode": "motor",
  "default": [ { "when": "width > 2000", "value": "radio" }, "strap" ],
  "values": [
    { "id": "strap", "label": "Strap", "code": "SA", "semantic": "operation.strap" },
    { "id": "radio", "label": "Radio motor", "code": "MR", "semantic": "operation.motor.radio",
      "data": { "torque": 20 }, "price": "129.00" }
  ] }
```

A value has an `id` (unique in the property, any text), a `label`, an optional supplier `code`, `semantic`, `data` (keys `code` and `label` are forbidden), `price`, `media`. **The value of a choice is always the id of a value, a text.** `default` is one candidate or an ordered array of candidates: a scalar (a value id), `{ "value", "when" }`, `{ "expr", "when" }` or `{ "first": true, "when" }` (first allowed value). The first candidate that applies wins; a candidate naming an unknown or not-allowed value just does not apply, without any error (section 5, silent traps). A price on a value gives one line when that value is selected; its line has the id of the **property**. Semantic codes come from `profiles/vocabulary.json`; use one only when it fits, never invent one.

### 3.5 A value allowed only under a condition (`allowedWhen`)

<!-- check: property -->
```json
{ "id": "operation", "type": "choice", "label": "Operation", "default": { "first": true }, "discountCode": "motor",
  "values": [
    { "id": "strap", "label": "Strap", "allowedWhen": "width <= 2000" },
    { "id": "radio", "label": "Radio motor", "price": "129.00" }
  ] }
```

`allowedWhen` is an expression (default `true`). A value that is not allowed is not offered; if the user had chosen it, the result reports it in `rejected` and the default applies. `allowedWhen` removes a value; to refuse a pair of options without removing anything, use a combination (3.16).

### 3.6 Yes/no, text

<!-- check: product -->
```json
{
  "properties": [
    { "id": "insect_screen", "type": "boolean", "label": "Insect screen", "price": "45.00" },
    { "id": "mark", "type": "text", "label": "Customer mark", "maxLength": 30 }
  ]
}
```

A boolean is `false` without input. A boolean with a `price` gives one line when it is `true`. A text has `maxLength` (default 255).

### 3.7 Sub-option: a property that exists only when another is chosen (`visibleWhen`)

<!-- check: product -->
```json
{
  "properties": [
    { "id": "operation", "type": "choice", "label": "Operation", "default": "strap", "discountCode": "motor",
      "values": [ { "id": "strap", "label": "Strap" }, { "id": "radio", "label": "Radio motor", "price": "129.00" } ] },
    { "id": "remote", "type": "choice", "label": "Remote", "discountCode": "motor",
      "visibleWhen": "operation == 'radio'", "default": "one",
      "values": [ { "id": "one", "label": "1 channel" }, { "id": "five", "label": "5 channels", "price": "39.00" } ] }
  ]
}
```

A property that is not visible has the value `null`, produces no line and no message; an input for it is kept silently. **Declare a property after the ones it reads** (here `remote` after `operation`): the validator warns otherwise.

### 3.8 Groups

<!-- check: product -->
```json
{
  "groups": [ { "id": "extras", "label": "Extras" } ],
  "properties": [ { "id": "alarm", "type": "boolean", "label": "Alarm contact", "group": "extras", "price": "30.00" } ]
}
```

A group is only for presentation. Declare it in `groups`, then name it in `group`.

### 3.9 A list taken from a data table (`valuesFrom`, `rows`)

<!-- check: tariff -->
```json
{
  "tables": {
    "colors": {
      "type": "rows",
      "columns": [ { "id": "ref", "type": "text" }, { "id": "name", "type": "text" }, { "id": "surcharge", "type": "number" } ],
      "key": "ref",
      "rows": [ ["white", "White", 0], ["grey", "Grey", 12], ["oak", "Golden oak", 20.5] ]
    }
  },
  "products": {
    "shutter": {
      "properties": [
        { "id": "colour", "type": "choice", "label": "Colour", "default": { "first": true },
          "valuesFrom": { "table": "colors", "id": "ref", "label": "name", "code": "ref",
                          "where": "row.ref != 'oak' or width <= 2000", "price": "row.surcharge" } }
      ],
      "computed": [ { "id": "colour_surcharge", "expr": "lookup(colors, colour, surcharge)" } ]
    }
  }
}
```

A `rows` table needs `columns` (`id`, `type`: `text`, `number` or `boolean`), `key` (unique, never null) and `rows` (each row as long as `columns`, each cell of its column's type). `valuesFrom` gives one value per row, in table order; inside `where` and `price`, `row.<column>` reads the row. A choice has `values` **or** `valuesFrom`, never both, never neither. `lookup(table, key, column)` reads a cell: table and column are bare names.

### 3.10 Prices: fixed, grid

A **fixed price** is a string expression (or a number) on a line, a property or a value. Use a decimal string for money: `"129.00"`.

<!-- check: line -->
```json
{ "id": "delivery", "kind": "fee", "label": "Delivery", "price": "35.00" }
```

A **grid** line: `{ "grid": table, "at": [one expression per axis, in the order of the axes] }`. On each axis, `lookup` is `ceil` (default: the next higher axis value, the usual "upper step"), `floor` or `exact`. Outside the grid, or on a `null` cell, the amount is unavailable: the item gets the error message `price-unavailable` (no extrapolation). A grid whose first axis is a **text** axis depends on a choice as well:

<!-- check: tariff -->
```json
{
  "tables": {
    "price_by_operation": {
      "type": "grid",
      "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"] },
                { "id": "height", "values": [1000, 2500] },
                { "id": "width", "values": [1000, 3000] } ],
      "values": [ [ ["100.00", "180.00"], ["190.00", "260.00"] ],
                  [ ["210.00", "290.00"], ["300.00", null] ] ]
    }
  },
  "products": {
    "shutter": {
      "properties": [
        { "id": "operation", "type": "choice", "label": "Operation", "default": "strap",
          "values": [ { "id": "strap", "label": "Strap" }, { "id": "radio", "label": "Radio" } ] }
      ],
      "lines": [ { "id": "extra", "kind": "fee", "label": "Operation set",
                   "price": { "grid": "price_by_operation", "at": ["operation", "height", "width"] } } ]
    }
  }
}
```

Axis values are strictly increasing JSON numbers (a text axis: distinct texts, lookup `exact`). `values` is nested one level per axis and its sizes equal the axis sizes. A cell is a decimal string, a number, or `null` (not made). A line `kind` is `base` (first), `fee` (default) or `eco` (an eco-contribution, which needs a `scheme`, see 3.20); a property line has the kind `option`.

### 3.11 Per square metre, per metre (`rate`)

<!-- check: property -->
```json
{ "id": "screen_mesh", "type": "boolean", "label": "Mesh screen",
  "price": { "rate": 38.00, "quantity": "width * height / 1000000", "unit": "MTK",
             "quantityStep": 0.5, "minQuantity": 1 } }
```

Amount = `rate` x quantity, the quantity being rounded **up** to a multiple of `quantityStep`, then raised to `minQuantity`. Per metre: `"quantity": "width / 1000"`. `unit` is for display. A `quantityStep` that is 0 or less, or a `null` operand, makes the amount unavailable.

### 3.12 Percentage (`percent` + `of`), minimum (`minAmount`), reduction

<!-- check: product -->
```json
{
  "lines": [
    { "id": "paint", "kind": "fee", "label": "Special paint", "price": { "percent": 8, "of": "base", "minAmount": 20 } },
    { "id": "promo", "kind": "fee", "label": "Launch reduction", "price": "-10.00" }
  ]
}
```

`of` is `"base"` (all lines of kind `base`), `"previous"` (every line before this one), `"lower"` (own lines of a lower `level`) or a list of earlier line ids (`["base", "paint"]`). A `base` line cannot be a percentage of `base`; a listed line must come before. Each amount is rounded before it is summed or used. `minAmount` raises an amount that is lower. A reduction is a negative amount, never a discount code. The percentage of a value inside a `valuesFrom` or `values` works the same way (`"price": { "percent": 8, "of": "base" }`).

### 3.13 On request, and the message when a price is missing

<!-- check: product -->
```json
{
  "properties": [
    { "id": "finish", "type": "choice", "label": "Finish", "default": "standard",
      "values": [ { "id": "standard", "label": "Standard" },
                  { "id": "special", "label": "Special colour", "price": { "onRequest": true } } ] }
  ],
  "lines": [
    { "id": "frame", "kind": "fee", "label": "Frame",
      "price": { "grid": "base_price", "at": ["height", "width"], "unavailable": "Dimensions not available" } }
  ]
}
```

`{ "onRequest": true }` is alone in its object: no amount, the status becomes `on-request`, the totals are `null`. Never write a made-up amount for "on request". `unavailable` customises the text of the `price-unavailable` message; it goes on an object price form (`{ "amount": e, "unavailable": ... }` for a plain expression).

### 3.14 Net, discount code, order stage, dealer line

<!-- check: product -->
```json
{
  "properties": [
    { "id": "drain_side", "type": "choice", "label": "Drain side", "stage": "order", "required": true,
      "values": [ { "id": "left", "label": "Left" }, { "id": "right", "label": "Right" } ] },
    { "id": "pallet", "type": "boolean", "label": "Reinforced pallet", "stage": "order",
      "lineVisibility": "dealer", "price": "25.00" }
  ],
  "lines": [
    { "id": "transport", "kind": "fee", "label": "Transport", "price": "40.00", "net": true, "discountCode": "std" }
  ]
}
```

The discount code of a line is the first defined among: the line (or value), the property, the product, `tariff.defaultDiscountCode`; it must be one of `discountCodes`. A **net** line is not touched by the dealer's discounts. An `order`-stage property is only needed to manufacture, and is required only when the input says `"stage": "order"`. Dependencies go one way: **a quote-stage definition never reads an order-stage property** (error otherwise); an order-stage property that produces a line must be `lineVisibility: "dealer"`.

### 3.15 Component: a product inside a product

<!-- check: tariff -->
```json
{
  "products": {
    "mesh_panel": {
      "label": "Mesh panel",
      "properties": [
        { "id": "width", "type": "number", "label": "Width", "unit": "MMT", "min": 300, "max": 3000, "default": 1000, "required": true },
        { "id": "height", "type": "number", "label": "Height", "unit": "MMT", "min": 300, "max": 2500, "default": 1000, "required": true }
      ],
      "lines": [ { "id": "base", "kind": "base", "label": "Mesh panel",
                   "price": { "rate": 40, "quantity": "width * height / 1000000", "unit": "MTK" } } ]
    },
    "shutter": {
      "properties": [ { "id": "with_mesh", "type": "boolean", "label": "With mesh panel" } ],
      "components": [
        { "id": "panel", "label": "Mesh panel", "accepts": ["mesh_panel"], "presentWhen": "with_mesh",
          "bind": { "width": { "expr": "width", "locked": true },
                    "height": { "expr": "height - 100", "locked": true } } }
      ]
    }
  }
}
```

Use a component when the thing has its own options or limits, or is also sold alone; a simple accessory is an option (a property with a price). `accepts` lists product ids (at least one, no cycle). Who decides the instances: **without `presentWhen` the user places** between `min` (default 0) and `max` (default 1) instances (**`"max": null` means no maximum**; a `min` above the `max` that is not written, as `"min": 2` alone, is an error: write `"max": null` or a number); **with `presentWhen` the tariff decides**: one instance when the expression is true, and then `min` is 0 or absent and `max` 1 or absent. `bind` gives values to properties of the child, **computed in the parent**: `locked: true` forbids the user to change it; without it, the value is the child's first default, which the user may override. The child reads its parent with `parent.<name>`. The total of an item includes its instances. **One article, not two products:** when the source prices separately two things that are made and delivered together as one article (a window and its built-in roller shutter, a pergola and its side screens), write ONE product with a component, `bind` for the sizes, and `"assembly": "integrated"` (built into the parent) or `"supplied"` (delivered with it, fitted on site); if the source does not say which, leave `assembly` out and ask. `assembly` changes no price; programs show the instances under their parent, never as articles of their own.

**Several identical places** (the four sides): `"positions": ["left", "right"]` makes `panel_left`, `panel_right` (ids `<id>_<position>`, and the name `position` inside `bind`). `count(panel)`, `present(panel)` and the aggregates `sum_of(panel, width)`, `count_of`, `any_of`, `all_of`, `min_of`, `max_of` accept the base id; `panel_left.width` reads one place.

<!-- check: tariff -->
```json
{
  "products": {
    "mesh_panel": {
      "label": "Mesh panel",
      "properties": [ { "id": "width", "type": "number", "label": "Width", "min": 300, "max": 3000, "default": 1000, "required": true } ],
      "lines": [ { "id": "base", "kind": "base", "label": "Mesh panel", "price": "60.00" } ]
    },
    "shutter": {
      "components": [
        { "id": "panel", "label": "Side panel", "accepts": ["mesh_panel"], "positions": ["left", "right"],
          "bind": { "width": { "expr": "if position == 'left' then 800 else 1000" } } }
      ],
      "lines": [
        { "id": "panel_fitting", "kind": "fee", "label": "Panel fitting", "when": "count(panel) > 0", "price": "15.00 * count(panel)" }
      ],
      "rules": [
        { "id": "panels_wide", "effect": "warn", "when": "sum_of(panel, width) > 1500",
          "message": "The panels together are {panel_left.width} + {panel_right.width} mm wide." }
      ]
    }
  }
}
```

**The property definitions of a parent** (`visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`, a component's `presentWhen`, `visibleWhen`, `bind`) **must not read the children** (`panel_left.width`, aggregates); they may use `count` and `present`. **Rules, lines and `orderCode` of the parent may.** A limit of the parent that depends on a child is a rule.

### 3.16 Rules: `forbid`, `warn`, `info`, `request`, and combinations

<!-- check: product -->
```json
{
  "properties": [
    { "id": "operation", "type": "choice", "label": "Operation", "default": "strap", "discountCode": "motor",
      "values": [ { "id": "strap", "label": "Strap" }, { "id": "solar", "label": "Solar motor", "price": "349.00" } ] },
    { "id": "slat", "type": "choice", "label": "Slat", "default": "pvc",
      "values": [ { "id": "pvc", "label": "PVC" }, { "id": "alu", "label": "Aluminium" } ] }
  ],
  "rules": [
    { "id": "too_wide", "effect": "forbid", "when": "width > 2800", "on": "width",
      "message": "Width {width} mm is not made." },
    { "id": "strap_heavy", "effect": "warn", "when": "operation == 'strap' and width * height > 4000000", "on": "operation",
      "showOnQuote": true, "message": "Above 4 m2 a motor is advised." },
    { "id": "lead_time", "effect": "info", "when": "slat == 'alu'", "message": "Aluminium slats: 3 weeks." },
    { "id": "ask_us", "effect": "request", "when": "height > 2400", "on": "height",
      "message": "Above 2.4 m high: consult the supplier." },
    { "id": "solar_pvc", "effect": "forbid", "on": "slat",
      "combination": { "of": ["slat", "operation"], "forbidden": [ ["pvc", "solar"] ] },
      "message": "The solar motor is not mounted with PVC slats." }
  ]
}
```

Effects: `forbid` (error: cannot be ordered, status `blocked`), `warn`, `info`, `request` (consult the supplier, status `on-request`). A rule has `id`, `effect`, `message` and **either** `when` **or** `combination`. `on` names the property, component or line concerned. A `combination` has `of` (two or more distinct properties) and **either** `forbidden` **or** `allowed`: tuples with one scalar per property, in order, `null` meaning "any value"; the message appears only when every property of `of` has a value. A combination never removes a value from a list: that is `allowedWhen`.

### 3.17 Messages, order code, labels simple/technical, media

<!-- check: product -->
```json
{
  "label": { "en": { "simple": "Shutter for an existing window", "technical": "Renovation roller shutter" } },
  "orderCode": "SH-{width}x{height}",
  "properties": [
    { "id": "box", "type": "choice", "label": { "en": { "simple": "Where the shutter rolls up", "technical": "Box" } },
      "default": "small",
      "values": [
        { "id": "small", "label": { "en": "Small box" }, "media": [ { "path": "media/box-small.jpg", "role": "photo" } ] },
        { "id": "large", "label": "Large box", "code": "BX2" }
      ] }
  ]
}
```

A **label** is a text, or an object keyed by language tag whose values are a text or `{ "simple", "technical" }` (technical = the trade wording, simple = the end customer's). A message may contain placeholders `{width}`, `{operation.code}`, `{box.label}`: **every placeholder must resolve** (an unknown name is an error), and a text without a typed argument has no escape for `{`; section 3.22 gives the ICU forms (`plural`, `select`, `number`), the languages, the countries and the catalogues. Put the languages in `tariff.languages` when there are several. `orderCode` is a message label. A `media` path is relative to the package (`media/x.jpg`, no `..`, no leading `/`); `role` is `photo`, `icon`, `drawing` or `document`. Media never change a price.

### 3.18 `x-source`, `x-assumption`, `x-note`

<!-- check: product -->
```json
{
  "x-sources": { "max_area": "price list p. 4, 'maximum 6 m2'" },
  "constants": { "max_area": 6 },
  "properties": [
    { "id": "grille", "type": "boolean", "label": "Ventilation grille", "price": { "rate": 12.5, "quantity": "width / 1000", "unit": "MTR" },
      "x-source": "price list p. 7, table 3",
      "x-assumption": "the paper says 'per m' without saying which length: the width was taken",
      "x-note": "the paper also says 'while stocks last', which the format cannot say" }
  ]
}
```

Any object with a fixed list of members accepts members starting with `x-`: a reader ignores them, they never change a result. `x-source` says where a number comes from (file, page, table); `x-assumption` marks a reading you had to guess (and you also report it as a question); `x-note` keeps a remark the format cannot express. A constant is a bare value and cannot carry a member: use `x-sources` on the product or block. Names chosen by the author (`constants`, `data`, `bind`...) are not extension spaces.

### 3.19 Conformance cases

<!-- check: case -->
```json
{
  "id": "wide-high",
  "description": "1800 x 2200: the ceiling of the grid is 2000 x 2500, so 260.00.",
  "input": { "product": "shutter", "values": { "width": 1800, "height": 2200 } },
  "expect": { "status": "ok", "unitTotal": "260.00",
              "lines": [ { "id": "base", "amount": "260.00", "discountCode": "std" } ], "messages": [] }
}
```

`input`: `product` (required), `stage` (`quote` or `order`), `quantity`, `language`, `values` (only what the user chose), `components` (`{ "panel": [ { "product": "mesh_panel", "values": { } } ] }`). In `expect`, whatever is absent is not checked; what is present is compared **with no tolerance**. `lines` are exactly the own lines, in order (amounts as decimal strings with the decimals of the rounding step: `"260.00"`, not `"260"`); `messages` are exactly these, in any order; `properties` can check `value`, `visible`, `origin`, `allowed`; `components` are compared recursively. **Expected values come from a priced example of the supplier, never from your own computation or from `oqf eval`**: a case you computed proves nothing.

### 3.20 Measures, eco-contribution per scheme, descriptions, visual

<!-- check: product -->
```json
{
  "description": { "default": "Renovation roller shutter.", "simple": "A shutter that fits on your existing window.", "factory": false },
  "measures": { "weight": { "unit": "KGM", "label": "Weight", "value": "width * height / 1000000 * 4.5 + 3" } },
  "lines": [
    { "id": "eco_pmcb", "kind": "eco", "scheme": "FR-REP-PMCB", "taxCategory": "standard", "label": "Eco-contribution",
      "price": { "rate": "0.02", "quantity": "measure.weight", "unit": "KGM" } }
  ],
  "visual": { "type": "roller-shutter/external", "supplier": "acme", "width": "width", "height": "height" }
}
```

- A **measure** is a computed quantity that is not a price (weight, area, volume): `{ unit, value }`, the unit being a UN/ECE code (`KGM`, `MTK`); a measure id has the same unit everywhere in the tariff. The value of the item itself is written; the totals of its components are added by the format. Read it with `measure.weight` in lines, rules and messages (not in a property definition, a component member or another measure; `measure` is a reserved word).
- An **eco-contribution** is a line of kind `eco` with a `scheme` (capital letters, digits, hyphens: `FR-DEEE`). It is **not in `unitTotal` or `total`**, it is always net (no dealer discount), it is never part of a percent base, and the result lists it per scheme in `eco`. Write one eco line per scheme and per rule; amounts come from rules, tables and measures, never from outside the tariff. The dealer conditions pass an eco line on at exactly the same amount (no discount, no coefficient).
- Every amount is exclusive of tax (VAT never included, eco-contributions too); `taxCategory` (`standard`, `reduced`, `exempt`) on any line is only copied into the result; the tariff states no tax rate.
- A **description** is a text, or variants `{ "default", "simple", "detailed", "factory", "supplier" }` (a variant is a text, `false` for "none on purpose", or `null` for "use `default`"); an object without `default` is a text keyed by language. It is never in a result.
- In `visual`, `type` is a path `family/kind/variant` of lower-case tokens, a literal text (not an expression); `supplier` and `model` too. Every other member is a free parameter, and a string is an expression. The recommended members of each type (`window/...`, `roller-shutter/...`, `pergola/...`, `door/entrance`...) are in `profiles/<profile>.md`, section "Visual descriptor": use those names, with the colours as `{ "ral": "7016" }` or `{ "hex": "#383e42" }`. A component has its own `visual` (it MAY carry `mount`).

### 3.21 Performances and certifications

<!-- check: product -->
```json
{
  "properties": [
    { "id": "glass", "type": "choice", "label": "Glazing", "default": "double",
      "values": [ { "id": "double", "label": "Double" }, { "id": "triple", "label": "Triple", "price": "60.00" } ] }
  ],
  "performances": {
    "uw":       { "label": "Uw", "unitText": "W/(m²·K)", "standard": "EN ISO 10077-1", "value": "if glass == 'triple' then 0.9 else 1.4" },
    "acoustic": { "label": "Rw+Ctr", "unit": "2N", "value": "if width > 2000 then 30 else 33" },
    "aev":      { "label": "Air, water, wind", "standard": "EN 12207, EN 12208, EN 12210", "value": "'A*4 E*7B V*A2'" }
  },
  "certifications": [
    { "id": "ce", "scheme": "CE", "label": "CE marking", "reference": "EN 14351-1" },
    { "id": "nf", "scheme": "NF", "when": "width <= 2000" }
  ],
  "rules": [
    { "id": "uw_high", "when": "performance.uw > 1.3", "effect": "warn", "on": "glass", "message": "Uw {performance.uw} is above 1.3." }
  ]
}
```

<!-- check: case -->
```json
{
  "id": "performances-defaults",
  "description": "Double glazing: Uw 1.4 (above 1.3, so the rule warns), 33 dB, the class text; CE and NF apply (the width 1200 is at most 2000). The performances change no price: the 155.00 of the skeleton.",
  "input": { "product": "shutter" },
  "expect": {
    "status": "ok", "unitTotal": "155.00",
    "performances": [ { "id": "uw", "value": 1.4, "unitText": "W/(m²·K)" }, { "id": "acoustic", "value": 33, "unit": "2N" }, { "id": "aev", "value": "A*4 E*7B V*A2" } ],
    "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 14351-1" }, { "id": "nf", "scheme": "NF" } ],
    "messages": [ { "code": "rule", "rule": "uw_high", "severity": "warning", "on": "glass" } ]
  }
}
```

- A **performance** is a stated characteristic of the configured product (a thermal transmittance, a solar factor, an acoustic insulation in dB, a class such as `A*4 E*7B V*A2` or `RC2`, a load): `{ value, unit?, unitText?, standard? }`. It is a member of its own, **never an option, a line or a free text**. The `value` is an expression that gives a number, a text (written between quotes: `"'RC2'"`) or `null`; it may depend on a choice or on a table by size. `unit` is a UN/ECE code when one exists (`2N` for the decibel); otherwise write the unit in `unitText` (`W/(m²·K)`), and never invent a code. A performance id has the same unit everywhere in the tariff. Rules, lines, messages (`{performance.uw}`) and the order code read it with `performance.uw`; a property, a component member or a measure does not. Nothing is added up: each component instance reports its own.
- A **certification** is a mark or a certificate: `{ id, scheme, label?, reference?, level?, validTo?, media?, url?, when? }`, `scheme` in capital letters, digits and hyphens (`CE`, `NF`, `ACOTHERM`, `ISO-9001`, `QUALICOAT`). On a product or a block it applies when its `when` is true (absent: always); on the `supplier` and on a range it is static (no `when`). A logo is a `media` entry with the role `icon`.
- **Write a value or a mark only when the source states it.** Never infer an Uw from the glazing, a class from the product family, or a mark from the supplier's reputation. A performance the source gives for some configurations only is a table or a `match`; the others stay `null`. Performances and certifications change no price and no total.

A certification scheme in lower case is refused:

<!-- check: product error="capital letters" -->
```json
{ "certifications": [ { "id": "ce", "scheme": "ce" } ] }
```

### 3.22 Languages, countries, translations, markets

Three kinds of code, each written one way only (Part 1 §2.7). **Lower case is a language, upper case is a country, both with a hyphen is a language as used in a country.**

| Code | Designates | Standard | Case | Examples |
|---|---|---|---|---|
| language | a language | ISO 639-1 (two letters) | lower | `fr`, `nl`, `de` |
| country | a country (a **market**) | ISO 3166-1 alpha-2 | UPPER | `BE`, `FR`, `CH`, `GB` |
| locale tag | a language as used in a country | `<language>-<COUNTRY>` (optional script `Hant`) | `fr-BE`, `zh-Hant-TW` | `fr-BE`, `nl-BE`, `de-CH`, `fr-CA` |

Refused: `fr_BE` (underscore), `FR-be` and `Fr` (wrong case), `BEL` and `056` (alpha-3, numeric), `EU` (not a country), `UK` (the United Kingdom is `GB`), `419` (a region), `xx` (not assigned). A text is keyed by a language or a locale tag, **never by a country alone**; a market is a country code alone (`BE`), never a language. Language and market are independent: `nl-BE` with market `BE`, or `fr-BE` with market `BE` (same rules, other words).

**One language only: do nothing more.** Set `tariff.defaultLanguage` (`"fr"` or `"fr-BE"`) and write every text as a plain string. `languages`, object keys and catalogues are not needed. A plain string is always in the default language.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "fr" },
  "products": { "shutter": { "label": "Volet roulant",
    "rules": [ { "id": "wide", "effect": "info", "when": "width > 2000", "message": "Largeur {width} mm : prévoir un moteur." } ] } } }
```

**Several languages.** List them in `tariff.languages` (the default one included), and give the other texts inline, as an object keyed by tag, or in catalogues. A lookup for `fr-CH` tries `fr-CH`, then `fr`, then the default language; every language other than the default one needs at least one text.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "fr", "languages": ["fr", "fr-BE", "nl-BE"] },
  "products": { "shutter": { "label": { "fr": "Volet roulant", "fr-BE": "Volet", "nl-BE": "Rolluik" } } } }
```

**Catalogues** keep the other languages out of `tariff.json`: one file `translations/<tag>.json` per locale, declared in `tariff.translations`, with the keys of the document made of ids (never indices): `products.shutter.label`, `products.shutter.properties.box.values.small.label`, `blocks.<block>.…`, `products.shutter.rules.wide.message`, `.description`, `.description.simple`. A catalogue entry wins over the inline text of the same tag; a `fr-BE` catalogue holds only what differs from `fr`. A catalogue may exist for the default language too (long descriptions). Texts that the paper gives in another language, or for another country, go in a catalogue; never invent a translation, and mark a machine translation `"review": "machine"`.

<!-- check: tariff -->
```json
{ "tariff": { "defaultLanguage": "en", "languages": ["en", "nl-BE"], "translations": { "nl-BE": "translations/nl-BE.json" } } }
```

```json
{ "oqf": "0.3", "language": "nl-BE", "review": "machine",
  "messages": { "products.shutter.label": "Rolluik", "products.shutter.rules.wide.message": "Breedte {width} mm" } }
```

**Messages with arguments** (rule messages, `orderCode`) may be ICU MessageFormat: `{n, plural, =0 {none} one {# shutter} other {# shutters}}`, `{c, select, red {…} other {…}}`, `{w, number}`. `other` is required; the plural rules are those of the language of the text (in French 0 is `one`). A text without a typed argument keeps the plain `{width}` reading.

<!-- check: rule -->
```json
{ "id": "count", "effect": "info", "when": "true", "message": "{width, plural, one {# mm} other {# mm wide}}" }
```

**Markets** (countries). `tariff.markets` lists the countries where the tariff is sold; the input has a `market`; in expressions `market` is `'BE'` or `null`. An eco-contribution or an option that exists in one country only: `when: "market == 'FR'"`, or, with no expression, `markets` on a range, product, component, value or line: `{ "only": ["FR"] }` or `{ "except": ["BE"] }`, with `mode` `hide` (invisible), `block` (visible, not orderable, the default) or `warn` (orderable with a warning), and an optional `message`. A paper that says « non disponible en Belgique » is `"markets": { "except": ["BE"] }`: ask the user which mode when it is unclear.

<!-- check: tariff -->
```json
{ "tariff": { "markets": ["FR", "BE"], "defaultMarket": "FR" },
  "products": { "shutter": {
    "properties": [ { "id": "finish_x", "type": "choice", "default": "plain",
      "values": [ { "id": "plain" }, { "id": "marine", "markets": { "except": ["BE"], "mode": "hide" } } ] } ],
    "lines": [ { "id": "eco_fr", "kind": "eco", "scheme": "FR-REP-PMCB", "when": "market == 'FR'", "price": "0.50" } ] } } }
```

Wrong examples and their real messages:

<!-- check: tariff error="use a hyphen, not an underscore" -->
```json
{ "tariff": { "defaultLanguage": "fr_BE" } }
```

<!-- check: tariff error="not a country" -->
```json
{ "tariff": { "markets": ["FR", "EU"] } }
```

<!-- check: product error="exactly one of 'only' and 'except'" -->
```json
{ "lines": [ { "id": "fee", "kind": "fee", "price": "1", "markets": { "only": ["FR"], "except": ["BE"] } } ] }
```

The messages are `'fr_BE': use a hyphen, not an underscore`, `'EU': not a country …` and `'markets' has exactly one of 'only' and 'except'`. A message with a plural and no `other` branch:

<!-- check: rule error="needs an 'other' branch" -->
```json
{ "id": "bad", "effect": "info", "when": "true", "message": "{width, plural, one {# mm}}" }
```

### 3.23 Charges over the whole quote or order: `basketLines` and `basketRules`

A fee due **once per order**, a fee in tiers by the number of pieces of the order, a carriage that is free above an amount, a discount above a surface in total: no product can carry them, because they read **all the items**. They are `basketLines` (priced like lines, never multiplied by a quantity) and `basketRules` at the root of the tariff. They read only `market` and the aggregates over the name `items`; the second argument of an aggregate is read in the scope of each item (its properties, `quantity`, `measure.x`, plus `item.product` and `item.total`). An item whose product has no such name reads `null`, which never counts. **Do not add a manual input such as `order_value` to a product for this.**

<!-- check: tariff -->
```json
{
  "basketLines": [
    { "id": "set_up_fee", "label": "Set-up (once per order)", "net": true,
      "price": { "grid": "set_up", "at": ["sum_of(items, if width > 2000 then quantity else 0)"] } },
    { "id": "carriage", "label": "Carriage (free from 1500.00)",
      "when": "count(items) > 0 and sum_of(items, item.total) < 1500", "price": "45.00" },
    { "id": "spare_only", "label": "Spare-parts order",
      "when": "count(items) > 0 and all_of(items, item.product == 'spare')", "price": "160.00" }
  ],
  "basketRules": [
    { "id": "minimum", "effect": "forbid", "on": "carriage",
      "when": "count(items) > 0 and sum_of(items, item.total) < 50", "message": "The minimum order amount is 50.00." }
  ],
  "tables": { "set_up": { "type": "grid", "axes": [ { "id": "pieces", "values": [0, 1, 2, 3], "lookup": "floor" } ],
                          "values": ["0.00", "220.00", "110.00", "0.00"] } },
  "products": { "spare": { "label": "Spare part", "lines": [ { "id": "base", "kind": "base", "price": "35.00" } ] } }
}
```

Tiers by a number are a `grid` with a `floor` axis whose first value is 0 (the cell of "none"): above, 220.00 for 1 piece, 110.00 for 2, nothing from 3. Pieces are `sum_of(items, if e then quantity else 0)`, items are `count_of(items, e)`. Evaluate with `oqf basket <tariff> <basket.json>` and test with a case whose `input` is `{ "items": [ { "product": "shutter", "values": { } } ] }` and whose `expect` has `status`, `itemsTotal`, `total`, `lines`, `messages`, `items`. Amounts are list amounts, before the dealer conditions: a threshold on a net purchase amount is outside 0.3.

<!-- check: tariff error="unknown name 'width'" -->
```json
{ "basketLines": [ { "id": "wide", "when": "width > 1000", "price": "5.00" } ] }
```

`basketLines[0].when: width: unknown name 'width' (a basket reads 'market' and the aggregates over 'items', section 9.9)`. Write `any_of(items, width > 1000)`.

### 3.24 Supplier agreements: advantages on the purchase price

A promotion on a range, a discount on one colour, a negotiated net price for one dealer, a carriage waived in one country, a code typed at a trade show: these are **not** tariff members and **not** dealer conditions. They go in a separate document, a **supplier agreement**, that acts on the **purchase price** only, in the same pass as the dealer conditions (one rounding). Never change a list price of the tariff for it. An agreement has a header (`agreement`, `supplier`, `tariff`, optional `for` and `activation`) and `advantages`; an advantage has a `target` (which lines), an `effect` (exactly one of `discount`, `netPrice`, `waive`, `amountOff`, `message`), and optionally a `period`, a `when`, a `combine` (`stack`, `best` with a `group`, `exclusive`) and a `visibility` (`dealer` by default: not shown to the customer).

<!-- check: agreement -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "spring-2026", "version": "1", "validFrom": "2026-03-01", "validTo": "2026-05-31" },
  "supplier": "demo",
  "tariff": { "id": "demo_shutters" },
  "advantages": [
    { "id": "spring-5", "label": "Spring: 5 % on roller shutters",
      "target": { "range": "roller" }, "effect": { "discount": [5] },
      "combine": { "mode": "best", "group": "season" } },
    { "id": "april-10", "period": { "from": "2026-04-01", "to": "2026-04-30" },
      "target": { "range": "roller" }, "effect": { "discount": [10] },
      "combine": { "mode": "best", "group": "season" } }
  ]
}
```

The reader is given the agreement, the date on which the order is launched at the supplier (never the clock) and the dealer conditions. Here on 10 April the two advantages are in the same `best` group: only the better one applies, the other is refused with the reason `best-of:season`. The discounts of the conditions come first, then those of the agreements, and the result is rounded once: 155.00 x 0.9 x 0.9 = 125.55.

<!-- check: agreement-run -->
```json
{
  "input": { "product": "shutter" },
  "conditions": { "oqf": "0.3", "supplier": "demo", "codes": { "*": { "discounts": ["10"], "coefficient": "2" } } },
  "agreements": ["spring-2026"],
  "context": { "date": "2026-04-10" },
  "expect": { "lines": { "base": ["125.55", "251.10"] }, "purchaseTotal": "125.55", "saleTotal": "251.10" }
}
```

Do not mix effects, and name only what the tariff has:

<!-- check: agreement error="exactly one of" -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "wrong", "version": "1" },
  "supplier": "demo", "tariff": { "id": "demo_shutters" },
  "advantages": [ { "id": "a", "target": { "range": "roller" }, "effect": { "discount": [5], "waive": true } } ]
}
```

<!-- check: agreement error="unknown product 'shutters'" -->
```json
{
  "oqf": "0.3",
  "agreement": { "id": "wrong", "version": "1" },
  "supplier": "demo", "tariff": { "id": "demo_shutters" },
  "advantages": [ { "id": "a", "target": { "product": "shutters" }, "effect": { "discount": [5] } } ]
}
```

A code typed by the dealer is written in the agreement as a fingerprint, never in clear: `"activation": { "mode": "code", "codeSha256": "<64 hex digits>" }`, the SHA-256 of the text `<agreement id>:<CODE>` in upper case (`printf '%s' 'spring-2026:SPRING26' | shasum -a 256`). A net price (`"netPrice"`) is an amount or `{ "grid": "<table of the agreement>", "at": ["width", "height"] }` and is best marked `"combine": { "mode": "exclusive" }`. A discount of an agreement is above 0 and at most 100; its optional `currency` is the tariff's. In dealer conditions, each discount is from 0 to 100 and a `coefficient` is greater than 0. A net line (`net: true`) only accepts an advantage that names it (`target.line`). Check with `oqf agreement <agreement.json> <tariff.json>` and apply with `oqf price <tariff.json> <input.json> --conditions <file> --agreement <file> --date YYYY-MM-DD`.

## 4. Expressions in one page

One small total language: no loop, no assignment, no clock. Used in every member that accepts an expression (`visibleWhen`, `allowedWhen`, `when`, `required`, `min`, `max`, `default`, `price`, `computed`, rules...). A JSON `true`, `false` or number is a literal; **a string is an expression**. A text literal inside an expression uses single quotes: `'radio'`.

**Names.** A name is lower-case ASCII letters, digits and `_` (`^[a-z][a-z0-9_]*`). It resolves, in this order, to a property (its current value), a computed value, a constant, or `quantity`. `parent.x` reads the parent, `c.x` the first instance of component `c`, `p.k` the `data` entry `k` of the selected value of choice `p` (`p.code`, `p.label` too), `row.col` the current row (in `valuesFrom` only). Reserved words, never usable as names: `true false null if then else match in and or not parent row quantity position index`. A name that resolves to nothing is a validation error.

**Operators**, from loosest to tightest: `or`, `and`, `not`, comparisons (`== != < <= > >=`, and `in`), `+ -`, `* /`, unary `-`. Use `==` (never `=`), `and`/`or`/`not` (never `&&`, `||`, `!`). Division is rounded half-up to 12 decimals. Arithmetic on a `null` or on a text gives `null`; `==` between different types is `false`; `and`/`or` ignore a `null` when the other side decides.

**Examples:**

<!-- check: expr -->
```
width * height / 1000000
if width > 2000 then 129 else 0
match height { 1000 => 5; 1500, 2000 => 7; else => 9 }
width in [1000, 1500, 2000]
width in 1000 .. 2000
width >= 1000 and not (height > 2000)
max(width, height)
min(width, 2000) + abs(height - 1500)
round(width * 0.0375, 0.05)
ceil(width / 500)
if_null(grid(base_price, height, width), 0)
is_null(width) or width == 0
concat('SH-', text(width), 'x', text(height))
format(width / 1000, 2)
number('12.5') + len('abc')
```

- `if c then a else b`: the `else` is **mandatory**; a `null` condition takes the `else`. `match x { 'a', 'b' => 1; else => 0 }`: literals only in the arms, `else` last.
- `a in [x, y]` (list or list constant), `a in lo .. hi` (inclusive).
- Numbers: `min`, `max` (one or more arguments), `abs`, `round(x, step, mode)` (mode `'half-up'`, `'half-even'`, `'up'`, `'down'`), `floor`, `ceil`.
- Texts: `len`, `concat` (numbers converted, other types give `null`), `contains`, `starts_with`, `ends_with`, `substring(t, start, length)`, `upper`, `lower`, `replace`. Types: `text(x)`, `number(x)`, `format(x, decimals)`, `is_null`, `is_number`, `is_text`, `if_null(x, y)`.
- Tables (bare table name, not quoted): `grid(table, a, b, ...)` one argument per axis; `lookup(table, key, column)`; `has(table, key)`.
- Components: `count(c)`, `present(c)`, `sum_of(c, e)`, `min_of`, `max_of`, `count_of`, `any_of`, `all_of`; inside `e`, names resolve in each instance.

**Traps.** No implicit conversion: `'1200'` is a text, `1200 == '1200'` is `false`, and `width > '1000'` is `null`. A choice is a text: compare it to `'radio'`, never to a number; `text(n)` turns a number into a value id. A comment does not exist. A capital letter or an accent in a name is a syntax error. A constant written `"71.67"` is a text and every calculation with it is `null`.

## 5. The 20 most frequent errors, and how to avoid them

Messages below are the real ones of `oqf validate` (the path before each message, such as `products.shutter.properties[2].id:`, is omitted). Each wrong example is added to the skeleton.

**1. An id that is not an identifier.** Ids are `^[a-z][a-z0-9_]{0,63}$`: lower case, no space, no accent, no hyphen.

<!-- check: property error="is not an identifier" -->
```json
{ "id": "Colour", "type": "boolean" }
```

`property id 'Colour' is not an identifier (lower-case letter first, then lower-case letters, digits, underscore; at most 64 characters)`. Write `colour`. (Ids of tariffs, suppliers, ranges, discount codes and cases are *keys*: they may contain capitals, `.` and `-`, but are never used in expressions.)

**2. A reserved word as an id.**

<!-- check: property error="is a reserved word" -->
```json
{ "id": "index", "type": "boolean" }
```

`property id 'index' is a reserved word`. Reserved: `true false null if then else match in and or not parent row quantity position index measure performance market item`. Write `item_index`.

**3. A name that does not resolve (typo, wrong property).**

<!-- check: line error="unknown name" -->
```json
{ "id": "extra", "price": "widht * 2" }
```

`widht: unknown name 'widht'`. Check every name against the ids of properties, computed values and constants of the product (blocks included).

**4. A capital letter or an accent in a name.**

<!-- check: line error="unexpected character" -->
```json
{ "id": "extra", "price": "Width * 2" }
```

`expression: unexpected character 'W' (at position 0)`. Names are lower-case ASCII.

**5. `=`, `&&`, `||` or double quotes in an expression.**

<!-- check: line error="unexpected character" -->
```json
{ "id": "extra", "when": "width = 1200", "price": "5" }
```

`expression: unexpected character '=' (at position 6)`. Write `width == 1200`, `a and b`, `a or b`, `'text'`. A `"` gives `unexpected character '"'`.

**6. `if` without `else`.**

<!-- check: line error="expected else" -->
```json
{ "id": "extra", "price": "if width > 1000 then 5" }
```

`expression: expected else but found end of expression (at position 22)`. Write `if width > 1000 then 5 else 0`.

**7. A number written as a text.** It is a valid tariff, but the validator warns and every price that uses it is unavailable.

<!-- check: product warning="looks like a number" -->
```json
{ "constants": { "price_per_m2": "71.67" } }
```

`constant 'price_per_m2' is a text that looks like a number: a number is written as a JSON number (71.67, not "71.67"); a text gives null in arithmetic`. The same warning exists for a `data` entry. Treat every warning as an error to fix. (Money in grid cells and cases is a decimal string on purpose; constants and expressions use JSON numbers.)

**8. A price on the property and on its values.**

<!-- check: property error="has its own price and priced values" -->
```json
{ "id": "finish", "type": "choice", "price": "5.00", "values": [ { "id": "a", "price": "3.00" }, { "id": "b" } ] }
```

`property 'finish' has its own price and priced values (rule 7)`. Put the price on the values only, or on the property only.

**9. A line that can have no discount code.**

<!-- check: full error="no discount code" -->
```json
{
  "oqf": "0.3",
  "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "en" },
  "supplier": { "id": "s", "name": "S" },
  "discountCodes": [ { "id": "std", "label": "Standard" } ],
  "products": { "p": { "label": "P", "lines": [ { "id": "extra", "price": "5.00" } ] } }
}
```

`this line can have no discount code (none on the line, property, product or tariff.defaultDiscountCode) (rule 8)`. Set `tariff.defaultDiscountCode` (missing above), or a `discountCode` on the product or the line. Note: the `discountCode` of a **block** does not give a code to the lines written in that block.

**10. A discount code that does not exist.**

<!-- check: line error="unknown discount code" -->
```json
{ "id": "extra", "price": "5.00", "discountCode": "nope" }
```

`unknown discount code 'nope'`. Declare it in `discountCodes`.

**11. A grid whose shape is not the axes.**

<!-- check: tariff error="entries but axis" -->
```json
{ "tables": { "base_price": { "type": "grid",
  "axes": [ { "id": "height", "values": [1000, 1500] }, { "id": "width", "values": [1000, 1500, 2000] } ],
  "values": [ ["1.00", "2.00", "3.00"], ["4.00", "5.00"] ] } } }
```

`tables.base_price.values[1]: 2 entries but axis 'width' has 3 value(s)`. One nesting level per axis; every row as long as the last axis. The axis values must also be strictly increasing (`axis values must be strictly increasing`) and JSON numbers (not `"1000"`).

**12. A wrong number of expressions in `at`.**

<!-- check: line error="axis(es) but 'at' has" -->
```json
{ "id": "extra", "price": { "grid": "base_price", "at": ["height"] } }
```

`table 'base_price' has 2 axis(es) but 'at' has 1 element(s)`. One expression per axis, in the order of the axes. The same holds for `grid(table, a, b)`.

**13. A text axis with a lookup other than `exact`.**

<!-- check: tariff error="always looked up with" -->
```json
{ "tables": { "by_operation": { "type": "grid",
  "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"], "lookup": "ceil" } ],
  "values": ["1.00", "2.00"] } } }
```

`a text axis is always looked up with 'exact'`. Drop `lookup` on a text axis.

**14. A choice with no values.**

<!-- check: property error="exactly one of 'values' and 'valuesFrom'" -->
```json
{ "id": "finish", "type": "choice", "label": "Finish" }
```

`a choice has exactly one of 'values' and 'valuesFrom'`. Also duplicate value ids: `duplicate value id 'a'`.

**15. A line with the id of a property.** A property with a price produces a line **with the id of the property**, so a line of `lines` cannot reuse that id.

<!-- check: line error="is also the id of a property" -->
```json
{ "id": "width", "price": "1.00" }
```

`line id 'width' is also the id of a property of 'shutter' (line ids differ from property ids)`. Rename the line (`width_extra`). Duplicate property ids: `property 'width' duplicates property at ...`.

**16. A list constant used as a value.**

<!-- check: product error="usable only on the right of" -->
```json
{ "constants": { "colours": ["white", "grey"] }, "lines": [ { "id": "extra", "price": "colours" } ] }
```

`colours: a list constant is usable only on the right of 'in' (section 4.2)`. Write `colour in colours`.

**17. A combination tuple of the wrong size or type.**

<!-- check: product error="a tuple has 2 scalars" -->
```json
{
  "properties": [ { "id": "slat", "type": "choice", "label": "Slat", "values": [ { "id": "pvc" } ] } ],
  "rules": [ { "id": "r", "effect": "forbid", "message": "No.",
               "combination": { "of": ["slat", "width"], "forbidden": [ ["pvc"] ] } } ]
}
```

`a tuple has 2 scalars, one per property of 'of' (null stands for any value)`. A tuple has one scalar per property, in order; `null` is "any". A number property takes a number (`'width' is a number property: its scalar is a number or null, not "1200"`).

**18. A quote-stage definition that reads an order-stage property.**

<!-- check: product error="reads order-stage property" -->
```json
{
  "properties": [
    { "id": "side", "type": "choice", "label": "Side", "stage": "order", "values": [ { "id": "l" }, { "id": "r" } ] },
    { "id": "option", "type": "boolean", "label": "Option", "visibleWhen": "side == 'l'" }
  ]
}
```

`quote-stage property 'option' reads order-stage property 'side' (rule 6); a quote-stage definition does not depend on an order-stage property`. The price, visibility and limits must be computable at quote time. Only manufacturing details (drain side, cable exit) are order stage.

**19. A parent that reads its child in a property definition, or a component that contains itself.**

<!-- check: tariff error="must not read a component value" -->
```json
{
  "products": {
    "panel": { "label": "Panel", "properties": [ { "id": "depth", "type": "number" } ] },
    "shutter": {
      "components": [ { "id": "side", "label": "Side", "accepts": ["panel"] } ],
      "properties": [ { "id": "extra", "type": "boolean", "visibleWhen": "side.depth > 100" } ]
    }
  }
}
```

`a property definition must not read a component value (side.depth); use count() or present()`. Put the limit in a **rule** of the parent. A component that accepts its own product gives `circular containment: shutter -> shutter`; with `presentWhen`, `min` must be 0 (`with 'presentWhen', min MUST be 0 or absent`).

**20. A malformed rule.**

<!-- check: rule error="exactly one of 'when' and 'combination'" -->
```json
{ "id": "r", "effect": "warn", "when": "width > 1", "message": "Wide.",
  "combination": { "of": ["width", "height"], "forbidden": [ [1, 1] ] } }
```

`a rule has exactly one of 'when' and 'combination'`. Also: `message` is required, `effect` is `forbid`, `warn`, `info` or `request` (not `block`, not `error`), and any unknown member is refused (`unknown member 'title'`). When a printed rule has a message but you do not know the condition, leave the rule out and report it.

### Silent traps: valid tariffs that do not do what you meant

The validator cannot see these; the cases do. Each shows the surprise.

- **A default that does not apply.** A candidate that names a value that does not exist or is not allowed, or that has the wrong type, does not apply, and nothing is said: the property stays `null`.

The case below runs on the skeleton plus this property:

<!-- check: property -->
```json
{ "id": "finish", "type": "choice", "label": "Finish", "default": "zz", "values": [ { "id": "a", "label": "A" } ] }
```

<!-- check: case -->
```json
{ "id": "silent-default",
  "description": "The default 'zz' is not a value of the list: the list stays empty, without any error.",
  "input": { "product": "shutter" },
  "expect": { "status": "ok", "properties": { "finish": { "value": null, "origin": "none" } } } }
```

- **A number default written as text** (`"default": "12"` on a number) does not apply either; write `12`.
- **An input of the wrong type is ignored** and listed in `ignored`: a number given for a choice (`"values": { "finish": 1 }`) selects nothing.
- **A grid hole blocks the price.** A dimension above the last axis value, or a `null` cell, gives `price-unavailable` (error, status `blocked`, total `null`), as does a value above `max` (which also gives `out-of-range`). That is the intended behaviour, not an extrapolation to fix:

<!-- check: case -->
```json
{ "id": "no-cell",
  "description": "3000 x 2500 is a null cell of the grid: the price is unavailable and the item is blocked.",
  "input": { "product": "shutter", "values": { "width": 3000, "height": 2500 } },
  "expect": { "status": "blocked", "lines": [],
              "messages": [ { "code": "price-unavailable", "severity": "error", "on": "base" } ] } }
```

- **A wrong amount format in a case is a failure**: `"155"` is not `"155.00"`.

<!-- check: case error="155.00" -->
```json
{ "id": "bad-format",
  "input": { "product": "shutter" },
  "expect": { "unitTotal": "155" } }
```

## 6. The work loop

Work from the sources in this order: inventory (products, options), skeleton, properties and values, rules, prices, meaning (labels, semantic codes), cases. **After each step, validate; after the prices, run the cases.**

Set up once from the root of the repository (Node 22 or later, nothing to install; without the alias, write the full command `node ../tools/reader/bin/oqf.js`):

```bash
alias oqf='node ../tools/reader/bin/oqf.js'
```

1. **Write** the package (`my-tariff/tariff.json`, `my-tariff/conformance/cases.json`), then the manifest:

```bash
node ../agent-kit/tools/make_manifest.mjs my-tariff
```

2. **Validate** (a package also runs its cases). Ends with `valid (n warning(s))` or `INVALID`, exit code 0 or 1. Fix every error, read every warning.

```bash
oqf validate my-tariff
```

3. **Evaluate** one configuration (`input.json` is the `input` of a case): prints the whole result (values, messages, lines, totals). Use it to see what the tariff does, never to write an expected value.

```bash
oqf eval my-tariff input.json
```

4. **Bench**: a table of supplier prices, one row per price. Columns `product` and `expected` are required, every other column is a property id (`component.property` for a product in a component), an empty cell is no input; `expected` is a price (dot or comma) or `blocked` or `on-request`. It ends with `BENCH: PASS (n of n)` or `BENCH: FAIL (k of n)`. When all failures are the expected price times the same number, it says so: a general price change, not many mistakes.

<!-- check: bench -->
```csv
id;product;width;height;expected;source
defaults;shutter;;;155,00;price list p. 3
wide-high;shutter;1800;2200;260;price list p. 3
```

```bash
oqf bench my-tariff prices.csv
```

5. **Verdict**: valid, at least one case, no failing case. Ends with `VERDICT: SUCCESS (...)` or `VERDICT: FAILED - <reason>`; a tariff without any case is `FAILED` (nothing proves the prices).

```bash
oqf verdict my-tariff
```

Also available: `oqf test my-tariff` (runs the cases, shows each difference with expected and obtained), `oqf verdict my-tariff --json`. When a case fails there are three suspects: the tariff (a number copied wrongly, a rule missing), the case (a quantity or a rounding misread), or the sources (they disagree). **Say which one you believe and why; never change a number only because the reader printed another.** When two sources disagree, list both and do not choose.

The work is finished when `oqf verdict` prints `VERDICT: SUCCESS` and you have listed what you left out (what you did not understand, every `x-assumption`, every limit the sources do not give).

More: [the writing guide](ai-assisted-authoring.md) (sources, method, where cases come from), [converting an existing tariff](converting-existing-tariffs.md), the conversion kit for an autonomous agent (the `agent-kit` repository), [the specification](../spec/0.4/en/oqf-0.4.md). To give the tariff a printed price list (optional module, Part 3): [print your tariff](print-your-tariff.md), [write a print model](write-a-print-model.md). To give it supplier order forms (optional module, Part 4): [order forms](order-forms.md).

# OpenQuote Format 0.4 — Part 4: Factory (working draft)

Status: **working draft 0.4**. This file is normative, in English. Its French mirror is [part-4-factory.fr.md](../fr/part-4-factory.fr.md); where they differ, this file wins.

Part 4 is an **optional module**. It says how a package gives the **supplier order forms** that a workshop or a manufacturer asks for beside the dealer's order: the forms a dealer fills in for each supplier, today by hand, from an order that already says everything. A **plan** says, for an order and a package, which forms are needed, which lines each form has and what every box must hold; the forms are then drawn as HTML and as PDF forms with real fields. A reader of Part 1 does not need this part, ignores it, and stays conformant (Part 0 §4.5). The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

The module rests on one idea: **a form helps the dealer, it does not decide**. The tariff carries nothing for the workshop; the order stays valid or not by Part 1 and Part 2 §4; the plan pre-fills what the order says, leaves empty and **reports** what it cannot say, and the dealer corrects by hand. Nothing is sent anywhere, and no amount is written.

Contents: 1 Scope and principles · 2 The `factory/` folder · 3 The factory manifest · 4 The slots: `mapping.json` · 5 Correspondence tables · 6 The plan · 7 The dispatcher and the scripts · 8 Form templates · 9 Design or template · 10 Rendering · 11 The check · 12 Rules of the factory module · 13 Not in 0.4 · Annex A Function reference (category *Form templates*)

---

## 1. Scope and principles

### 1.1 What this part defines

- the folder `factory/` of a package and its files (§2);
- its manifest `factory/manifest.json`, the forms and the rules that choose them (§3);
- the slots of a form and where each value comes from (§4), and the correspondence tables (§5);
- the **plan**: the document that says what each form must show (§6);
- the dispatcher and the scripts, for what tables and expressions cannot say (§7);
- the template functions of the forms, and the declarative description `design.json` (§8, §9);
- the rendering of the plan as HTML and as PDF forms (§10);
- the check that proves a PDF says what the plan says (§11).

The names, the parameters and the HTML written by the template functions of this part are in Annex A, category *Form templates*, which is generated from the catalogue `print/0.4/functions.json` and is normative.

It does not define a PDF engine (Part 3 §8.6), and it does not define how a program shows the order to the dealer.

### 1.2 Principles

1. **Separation.** A tariff document MUST NOT carry the factory module under its own names: a member `factory`, or a member whose name begins with `x-factory`, at the root of the tariff is refused (rule F3). `factory/` points at the products of the tariff by their ids, never the other way round, and nothing in `factory/` takes part in a price (rule F13).
2. **The reader ignores `factory/`.** A package with no `factory/`, or with one that a reader does not know, is priced exactly the same way. A module MUST NOT change the result of an evaluation (Part 0 §4.5).
3. **The plan is the single source.** The path is *order and package → plan → HTML → PDF*. Everything written on a form is first in the plan; a template draws the plan and computes nothing, and tests nothing on the order.
4. **Help, not decide.** Nothing blocks. A value that the plan cannot give is left empty and **reported**; every field stays editable by hand. The form does not say whether an order is valid: that stays with the tariff and with Part 2 §4. Nothing is sent: this part has no network right (§3.6).
5. **Determinism.** The same program, given the same order, the same package and the same request, gives the same plan, byte for byte; two programs give **equivalent** plans, the same in their comparable form (§6.6).
6. **No amount.** A form carries no price and no total of prices, and no right to compute one exists in this module (rule F10).
7. **Two stages, one portable.** The **planner** (order to plan) is pure JavaScript-like logic with no PDF library and no DOM, so that it runs in a browser as well as on a server; the **renderer** (plan to HTML, then to PDF with fields) is the chain of Part 3 (§10).

### 1.3 Terms of this part

**factory module** — the folder `factory/` of a package and the programs that make forms from it. **form** — one supplier order form, a document of one or more pages with its own slots and its own line rule. **slot** — a named box of a form (`customer`, `width`, `glass`); the same word is used for the box in the plan and for its field in the PDF. **unit** — the thing a form serves: an ordered item or an instance of one of its components (§3.3). **entry** — what one line of a table, or one sheet, stands for: a unit, or several identical units merged (§3.4). **cell** — the content of one slot for one entry: a value, a state and an origin (§6.3). **plan** — the document of §6. **request** — what the caller gives besides the order and the package: the language, the date, the number of documents (§6.5). **dispatcher** — the script that adds or removes forms for units (§7). **factory planner**, **factory renderer** — the two classes of program of Part 0 §4.2.

### 1.4 A complete small example

A package that carries the tariff `demo_windows` and a factory module with three forms: a table for windows, a sheet for entrance doors, and an annex of the door sheet for doors that have a fanlight.

```
demo_windows/
  manifest.json                 lists every file below, factory/ included, with its hash
  tariff.json
  factory/
    manifest.json
    tables/ colour_code.json  glass_code.json  lock_code.json
    forms/
      window-reno/   mapping.json  design.json
      door-sheet/    mapping.json  design.json
      door-fanlight/ mapping.json  main.liquid
    shared/  components/door-sketch.liquid
    images/  hand-left.svg  hand-right.svg
```

An excerpt of `manifest.json` of the package (the list `files` shows five of the files only):

<!-- check: package-manifest -->
```json
{
  "oqf": "0.4",
  "tariff": { "id": "demo_windows", "version": "2026.1" },
  "modules": ["factory"],
  "files": [
    { "path": "tariff.json", "sha256": "c5b8dd82d201776e84ae7d2ad882f8c113b810a21c17356734f1d59a5f949ba3" },
    { "path": "factory/manifest.json", "sha256": "87b1f1d08b816bbea87fa026af1e8b1652f84a3c2cf9cb2e2a2b44bc08a26207" },
    { "path": "factory/forms/window-reno/mapping.json", "sha256": "9570cc287b4a60b6bea8cddab0d2712cbd4385515b4f330ca833939766abca90" },
    { "path": "factory/forms/window-reno/design.json", "sha256": "d9f7ee2cb1d443adbc1a3e3297ec7a7c82f1826f62b1dfed4a2235df7ed9bdf1" },
    { "path": "factory/tables/glass_code.json", "sha256": "a920b8fec6e4671e654c3979e00a38a543660260681c9a6de74d9b101a98267c" }
  ]
}
```

`factory/manifest.json` (the files of the three forms are written in the same way and are not all shown):

<!-- check: manifest name="full" -->
```json
{
  "factory": "0.4",
  "id": "demo-windows-factory",
  "name": { "en": "Workshop forms: windows and doors", "fr": "Bons d'atelier : fenêtres et portes" },
  "version": "1.0.0",
  "defaultLocale": "en",
  "locales": ["en", "fr"],
  "target": { "tariff": "demo_windows", "versions": ">=2026.1 <2027" },
  "page": { "size": "A4", "orientation": "portrait", "margin": "10mm" },
  "uses": { "print": ["fonts/inter-latin-400-normal.woff2", "shared/theme.css"] },
  "tables": [
    { "id": "colour_code", "path": "tables/colour_code.json" },
    { "id": "glass_code", "path": "tables/glass_code.json" },
    { "id": "lock_code", "path": "tables/lock_code.json" }
  ],
  "forms": [
    { "id": "window-reno", "label": { "en": "Windows, renovation order form" }, "layout": "table",
      "serves": { "products": ["win_pvc_reno_1v", "win_pvc_reno_2v"] },
      "path": "forms/window-reno/", "design": "design.json", "mapping": "mapping.json",
      "page": { "size": "A4", "orientation": "landscape" },
      "entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" },
      "rights": ["forms.fill"] },
    { "id": "door-sheet", "label": { "en": "Entrance door sheet" }, "layout": "sheet",
      "serves": { "ranges": ["doors"], "level": "item" },
      "path": "forms/door-sheet/", "design": "design.json", "mapping": "mapping.json",
      "entries": { "mode": "per-unit" },
      "rights": ["forms.fill"] },
    { "id": "door-fanlight", "label": { "en": "Fanlight annex" }, "layout": "sheet",
      "follows": "door-sheet", "when": "fanlight != 'none'",
      "path": "forms/door-fanlight/", "template": "main.liquid", "mapping": "mapping.json",
      "entries": { "mode": "per-unit" },
      "rights": ["forms.fill"] }
  ],
  "output": { "documents": "one" },
  "rights": ["forms.fill"]
}
```

The manifest of the package lists `factory` in `modules` (Part 1 §1.1).

---

## 2. The `factory/` folder

### 2.1 Layout

```
factory/
  manifest.json              required: the factory manifest (§3)
  forms/<id>/                one folder per form
    mapping.json             the slots and their sources (§4)
    design.json              the description of the form (§9), OR
    main.liquid              the template of the form (§8)
    settings.json            optional: the settings of Part 3 §4.1 (theme, css, footer, logo, show, layout)
    style.css                optional
    preview.png              optional
  tables/*.json              correspondence tables (§5)
  scripts/*.js               the dispatcher and the form scripts (§7), one self-contained file each
  libs/                      libraries declared in `libs` (§7.6)
  shared/                    layouts, components and theme of the module (Part 3 §5.2)
  data/*.json                fixed texts (legends, instructions), read as `data.<name>` (Part 3 §5.5)
  images/  fonts/            pictograms and fonts of the module
  locales/<tag>/             variants by language, with the same paths (Part 3 §6.6)
```

The member `paper` of Part 3 §4.1 does not apply to a form and is ignored: the paper of a form is given by §3.5.

As for `print/` (Part 3 §2.1), a reader finds a form by its `path` in the manifest and never by walking the folders.

### 2.2 Files and hashes

The files of `factory/` are files of the package like the others: each is listed in `files` of the package manifest (Part 1 §1.1) with its SHA-256, and a reader MUST reject the package if one hash does not match. A file of `factory/` missing from that list makes the package invalid, and so does a `factory/` that `modules` does not list (rule F1). Consequence, wanted: a change to a form, a table or a script is a new version of the package. It is not a new `tariff.version`, and an order that carries `tariff.contentSha256` still passes (Part 2 §2).

### 2.3 Paths, resources and the network

Every path of the manifest, of the forms and of the scripts is relative to `factory/`, MUST NOT start with `/` and MUST NOT contain `..`. Nothing is loaded from outside the package: no `http:`, `https:`, `ftp:`, `file:` or protocol-relative (`//`) address in a resource, a library, a style, a font or a script (rule F2). A script of `factory/scripts/` has no means to reach the network (§7.4). A **script of a page** (a `script` element or an event attribute in the HTML written from a template) is allowed, and the renderer cuts the network while it renders, as Part 3 §2.3 says: a request that it blocks is listed in `resources.remote` of the report and fails the check (rule F2).

### 2.4 Links with `print/`

`factory/` has its own manifest, its own forms and its own folder, and it **reuses** from Part 3 what both modules share: the template language (Part 3 §5), the CSS contract (Part 3 §4.3), the settings schema, the functions of Annex A, and the chain HTML to PDF to fields (Part 3 §8, §11.3). It is not a model of `print/`, because a print model is chosen by the user, a form is chosen by the **order**, several forms serve one order, and a form has line rules. A package with no `print/` has a complete `factory/`.

`uses.print` lists files of `print/` (fonts, `shared/theme.css`, images, libraries) that the templates of `factory/` MAY read, in read-only, without copying them. Each path MUST be a file of `print/` and `print` MUST be in `modules` (rule F1). The link goes from `factory/` to `print/`, never the other way round.

A name given to `layout` or `render` in a form is looked up, as in Part 3 §5.4, in the folder of the form, then in `factory/shared/`, then in the folders of the `.liquid` files of `uses.print`, in that order, and nowhere else. The lookup is made **for each form**: a file of the folder of one form is never found by another form of the same document, so two forms may each have a partial of the same name. A design (§9) looks up the name of a `render` block in the same way. Of `print/`, a renderer reads only the files that `uses.print` lists, which are files of the package with their hash; it adds the style sheets of the list to the document in the order of the list, a relative `url()` of such a sheet MUST name another file of the list (a font, an image), and an image of the list is addressed `print/<path>` where a form names an image. A renderer MUST NOT supply a template under a name the package can use.

---

## 3. The factory manifest

`factory/manifest.json` describes the module: which forms it holds, which products they serve, which tables and scripts they use. It is validated by `schemas/0.4/factory-manifest.schema.json`. It is detected by its member `factory`, which no print manifest has.

### 3.1 Members

| Member | Required | Meaning |
|---|---|---|
| `factory` | yes | the version of this part: `"0.4"` (`"0.3"` is still accepted) |
| `id`, `name`, `version` | yes | identity of the module (as Part 3 §3.1); `id` has no two `_` in a row |
| `description` | no | a text by language |
| `defaultLocale`, `locales` | `defaultLocale` yes | the languages of the texts of the forms |
| `target` | yes | `{ "tariff": id, "versions"?: range, "sha256"?: hash }` as Part 3 §3.1; `tariff` MUST be the `tariff.id` of the package; `sha256` is the SHA-256 of the bytes of `tariff.json` (never of `manifest.json`), to tie the module to one exact version (rule F4) |
| `page` | no | the default paper of the forms (§3.5): `size`, `orientation`, `margin`; there is no `formats` and no `named`, the paper of a form is fixed |
| `uses` | no | `{ "print": [paths] }`, files of `print/` that the templates MAY read (§2.4) |
| `tables` | if a form uses a table | an **explicit** list of `{ "id", "path" }` (§5) |
| `forms` | yes | the forms (§3.2), at least one, an **explicit and ordered** list: the order of the list is the order of the forms in the document |
| `output` | no | `{ "documents": "one" \| "per-form" }`: one PDF for the whole set (default) or one per form; the request MAY change it (§6.5) |
| `scripts` | no | the dispatcher and the form scripts (§7.1) |
| `rights` | no | the rights the module needs, from the closed list of §3.6 |
| `libs` | no | the libraries of the module (§7.6, Part 3 §12) |

Any other member MUST be named `x-...` and is ignored (Part 0 §4.4). The names `writers` and `send` are **reserved** (§13): a manifest that uses them is refused.

### 3.2 Forms

An entry of `forms`:

| Member | Required | Meaning |
|---|---|---|
| `id` | yes | the id of the form, unique, with no two `_` in a row |
| `label` | yes | a text by language |
| `layout` | yes | `table` (a table of lines, paginated) or `sheet` (one sheet for each entry) |
| `serves` | unless `follows` | `{ "products"?: [ids], "ranges"?: [ids], "level"?: "item" \| "instance" \| "any" }`, at least one of `products` and `ranges`: the units this form serves (§3.3); `level` is `any` by default |
| `when` | no | a condition: an expression of Part 1 §8, as text, on the values chosen for the unit (§3.3) |
| `follows` | instead of `serves` | the id of another form: this form is an **annex** of that form (§3.3) |
| `path` | yes | the folder of the form, relative to `factory/`, ending with `/` |
| `mapping` | yes | the file of the slots, relative to `path` (§4) |
| `design` or `template` | exactly one | `design`: the description of the form, a JSON file from which the HTML is written (§9); `template`: a template of the language of Part 3 §5, for a very drawn form (§8). Never both (rule F4) |
| `settings` | no | the settings file (Part 3 §4.1), `settings.json` by default |
| `page` | no | the paper of this form (§3.5) |
| `entries` | yes | the rule of the lines or of the sheets (§3.4) |
| `rights` | no | the rights of the form, among those of the module (§3.6) |
| `preview` | no | an image |

A form is chosen by the order, not by the user. The word `group` is reserved (§13) and refused in 0.3.

### 3.3 Units, and which forms serve them

**Units.** A form is not chosen for the items of the order but for **units**: an ordered item (`items[]`, Part 2 §2) and, recursively, each instance of each of its components (`result.components[].instances[]`, Part 1 §12). A unit has a **path**: `1` is the item of line 1, `1/left_screen/0` is the first instance of the component `left_screen` of that item. This is what lets a motor or a glass be served by its own form. `level` restricts: `item` for root units only, `instance` for instances only, `any`.

**The expression scope of a unit.** `when`, `expr` and `check` (§4.2) are expressions of Part 1 §8 read in the scope of the **unit**: the properties of the unit by their id (the value of `result.properties`, `null` when the property is not visible), `quantity`, `market`, `parent.x`, `c.x` (the first instance of the component `c`), and `item.product`, `item.range`, `item.mark`, `item.line`, `item.quantity` (`item` is a reserved word of Part 1 §2.1). There are no computed values, no constants and no tables of the tariff: a form reads what the order already contains, and **no evaluation and no price** is needed. `item.range` is the id of the first range, in the order of the document, that lists the product in its `products` (`null` if none does). An instance has the `line` and the `mark` of its ordered item; its `product`, `quantity`, `market` and `orderCode` are those of its own result. A name that resolves in no product served by the form is a validation error (rule F5).

**Selection.** For each form, in the order of the manifest, the planner keeps the units that match `serves` (product or range) and `level`, then those for which `when` is true. The product comes first: the choice between new-build and renovation is nearly always a choice of product, so a form per product family needs no condition. `when` only refines inside a served product (an option, a type of glazing).

**Annexes.** An **annex** is a form like the others (mapping, template or design, entries, paper) that carries `follows` instead of `serves`. Its units are those of the followed form for which `when` is true; with no unit there is no annex and no page. Its pages come after the last page of the form it follows, in the order of `forms[]` of the plan (§6.2, §10.3): an annex is never interleaved with the pages of the form it follows. An annex MAY have its own paper (an A3 plan) and MAY itself be followed; a chain has no loop (rule F4).

<!-- check: form -->
```json
{ "id": "door-fanlight", "label": { "en": "Fanlight annex" }, "layout": "sheet",
  "follows": "door-sheet", "when": "fanlight != 'none'",
  "path": "forms/door-fanlight/", "template": "main.liquid", "mapping": "mapping.json",
  "entries": { "mode": "per-unit" } }
```

**A form that only a dispatcher adds.** A form that no unit should reach on its own (a special sheet that only a dispatcher decides to add, §7.3) declares `"when": "false"`: the selection never chooses it, and only the operation `add-form` of the dispatcher puts units on it.

**A component is served by its own product's form** (a motor by the motor form, not by the form of its parent); a parent form that wants to show a component reads `c.x`. Two forms that serve the same unit both serve it: a roller shutter, its motor and its glass give three forms.

**Unserved.** A unit served by no form is **listed** in `unserved` of the plan and never lost, and never blocks (§6.2): the dealer decides. The check shows it (§11.1).

### 3.4 The entries rule

`entries` says what one line (`table`) or one sheet (`sheet`) stands for, form by form:

```
"entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" }
```

| Member | Meaning |
|---|---|
| `mode` | `per-unit`: one entry for each unit, with the quantity of the unit; `per-piece`: one entry for each piece (a unit of quantity 3 gives three entries of quantity 1; its slots are evaluated with `quantity` and `item.quantity` equal to 1); `merge-identical`: units that differ by no identity slot are **merged into one entry** whose quantity is the sum. Default `per-unit` |
| `perPage` | `table` only, required: the number of lines of a page; beyond it, the next pages (§6.4). Forbidden for a `sheet` |
| `blank` | `table` only: `fill` (default) completes the last page with blank lines to fill in by hand; `none` |

**Identity.** Each slot of a form has a `merge` in `mapping.json` (§4.1): `identity` (the default: two units merge only if the values are equal), `join` (the values are joined with `, `, for the mark), `sum` (the quantities add up), `first` and `ignore` (outside the identity: the first is kept). Two units merge if **all their `identity` cells are equal** (the cells of the `identity` slots that are not `unused`). Two cells are equal when they have the same `state` and, for `filled` and `empty`, the same `value`; so a cell to complete (`todo`) never equals a filled cell. Two `todo` cells are equal only if they **wait for the same thing**: the same `reason` and the same `origin` (compared as JSON), leaving aside the `unit` that the origin names; for an origin of kind `script`, also leaving aside `op`, but adding the text that the script asked for (the `hint` of its `todo` operation). Two windows whose glazing is unknown in the table, one `dg_a` and one `dg_b`, stay on two lines. The identity is the one of the cells **printed on the form**: two items that differ only by a property that does not appear on the form are indistinguishable for the workshop and merge. The order of the entries is the order of the `line` of the order, then the rank of the instance; a merged entry takes the place of its first unit. The cells of a merged entry keep the origin of the cell of that first unit (for `join` and `sum`, which combine the `filled` cells only, of the first unit whose cell is `filled`); for an origin of kind `item`, `units` lists every unit of the entry and, for `join`, `sum` and `first`, `merge` names the rule (§6.3).

The number of lines is written once, in `perPage`: a template or a design never writes it (rule F12).

### 3.5 Paper

`page` has the members of Part 3 §3.3 (`size`, `orientation`, `margin`) and the paper of a form is **fixed**: a supplier's form is not printed in another format by choice of the user. Each of the three members is taken, **member by member**, from the first of these that gives it: the `page` of the form, the `paper` of its design (§9.2), the `page` of the module; then A4, `portrait` and a margin of 10 mm. A form whose `page` says only `{ "orientation": "landscape" }`, in a module whose `page` says `A3`, is printed on A3 landscape. The template writes it in its CSS (`@page { size: A4 landscape }`), never in the parameters of the PDF engine (Part 3 §8.2). The plan carries the paper token of each form (Part 3 §8.1) and the check compares it with the PDF (§11.1).

### 3.6 Rights

`rights` is a **closed** list, declared by the module (the union), by each form and by each script, with the same rule as Part 3 §3.4: a form or a script has only the rights it declares, and each is among those of the module.

| Right | Allows |
|---|---|
| `order.read` | reading the order and the units (a script), the variables `order` and `plan` of a template |
| `tariff.read` | reading the tariff without prices: products and labels (a script, a template) |
| `plan.route` | the operations `add-form` and `drop-form` (the dispatcher only) |
| `plan.fill` | the operations `set` and `todo` in its own form (a form script) |
| `forms.fill` | writing form fields in the PDF (`slot`, `tick`, `pick`, `field`) |
| `pdf.script` | calculations in the PDF (`calc` of `field`, Part 3 §11.3); not available in PDF/A (Part 3 §11.4) |

There is **no network right, no right to write a file and no right to compute a price**: nothing is sent, because there is no right to send; and a renderer cuts the network while it renders (§2.3). A renderer MUST refuse a template that calls a function whose rights are not all declared by its form (rule F7).

---

## 4. The slots: `mapping.json`

The file `mapping` of a form declares its **slots** and the **source** of each one. This is the declarative part, which a form editor can write without code. It is validated by `schemas/0.4/factory-mapping.schema.json`. The order of the slots changes nothing on a form; it is only the order in which the cells to complete are listed in `todo[]` (§6.2).

<!-- check: mapping name="window-reno" -->
```json
{
  "form": "window-reno",
  "slots": {
    "customer": { "scope": "order", "type": "text", "label": { "en": "Customer" }, "from": { "order": "dealer.name" } },
    "ref": { "scope": "order", "type": "text", "label": { "en": "Reference" }, "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "label": { "en": "Mark" }, "from": { "item": "mark" }, "merge": "join" },
    "qty": { "scope": "entry", "type": "number", "label": { "en": "Qty" }, "from": { "item": "quantity" }, "merge": "sum" },
    "width": { "scope": "entry", "type": "number", "from": { "value": "width" } },
    "height": { "scope": "entry", "type": "number", "from": { "value": "height" } },
    "colour": { "scope": "entry", "type": "text", "from": { "table": "colour_code", "key": "colour", "column": "code" }, "onMiss": "todo" },
    "glass": { "scope": "entry", "type": "text", "from": { "table": "glass_code", "key": "glass", "column": "code" }, "onMiss": "todo" },
    "ral": { "scope": "entry", "type": "text", "from": { "todo": "RAL to specify" }, "when": "colour == 'special'" },
    "qty_total": { "scope": "total", "type": "number", "from": { "sum": "qty" } }
  }
}
```

### 4.1 Members of a slot

| Member | Required | Meaning |
|---|---|---|
| `scope` | yes | `order`: a header slot, the same on every page of the form; `entry`: one cell for each entry; `total`: a total over the entries |
| `type` | yes | `text`, `number`, `check` (a tick box, true or false) or `choice` (a group of boxes of which one is chosen) |
| `label` | no | a text by language |
| `from` | yes | the source (§4.2), exactly one |
| `merge` | no | `identity` (default), `join`, `sum`, `first`, `ignore` (§3.4) |
| `when` | no | an expression: the slot is filled only if it is true, else it is `empty` |
| `onMiss` | no | what to do when a table has no row (§5.2): `todo` (default), `empty`, `error`, `raw` |
| `unused` | no | `true` when the form declares the slot without drawing it (rule F12) |

A slot of scope `order` reads only `order`, `const` or `todo` sources (it is the same on every page of the form), and a slot of scope `total` has only a `sum` or `count` source, which no other scope may use; the schema checks both. A slot id is a lower-case word with single `_` (no two in a row): the name of the PDF field is derived from it (§10.2).

### 4.2 Sources

| Source | Value | State obtained |
|---|---|---|
| `{ "order": "<path>" }` | a member of the order, among the paths listed below | `filled`, or `empty` if absent |
| `{ "item": "mark" \| "quantity" \| "line" \| "product" \| "orderCode" }` | a field of the item of the unit | idem |
| `{ "value": "<property>", "as"?: "id" \| "label" }` | the value chosen (`as: id`, the default) or its label in the language of the request | `filled`, or `empty` if the property is not visible or has no value |
| `{ "table": id, "key": name or list of names, "column"?: name }` | a column of a table (§5) | `filled`; with no row: by `onMiss` |
| `{ "expr": "<expression>" }` | an expression of Part 1 §8 on the unit (`width - 10`) | `filled`, or `empty` (`expr-null`) if it gives `null` |
| `{ "check": "<expression>" }` | a boolean, for a tick box | `filled` with `true` or `false` |
| `{ "const": "<text>" }` | a fixed text of the form | `filled` |
| `{ "todo": "<instruction>" }` | nothing: a field "to specify" | `todo` (`empty` if `when` is false) |
| `{ "sum" \| "count": "<slot>", "over"?: "form" \| "sheet" }` | a total over the entries; `scope` MUST be `total` | `filled` |

A numeric value is written in the plan as a decimal string in its shortest form (`"1200"`, `"0.5"`), with no exponent, no thousands separator and a `.` as separator; a sum is exact (Part 1 §2.2). A slot of type `check` has a `check` source and no other, and a slot of type `choice` has a `value` source; a validator refuses any other source (rule F4).

The `path` of an `order` source is one of a **closed list**, so that no amount of the order can reach a form (rule F10):

- `order.id`, `order.date`, `order.reference`, `order.requestedDelivery`, `order.comment`, `order.market`;
- `supplier.id`, `tariff.id`, `tariff.version`;
- `dealer.id`, `dealer.name`, `dealer.account`, `dealer.contact.name`, `dealer.contact.email`, `dealer.contact.phone`;
- `delivery.name`, `delivery.address.lines`, `delivery.address.postalCode`, `delivery.address.city`, `delivery.address.country`, `delivery.contact.name`, `delivery.contact.email`, `delivery.contact.phone`, `delivery.instructions`;
- an extension member `order.x-…`, `dealer.x-…` or `delivery.x-…` (one name of letters, digits, `_` and `-` after the dot), when the order carries it.

The schema and `validate` refuse any other path (rule F10). A list of texts (`delivery.address.lines`) is written joined with `, `; a member that is an object gives no value.

Another slot of the same form, a door sheet:

<!-- check: mapping name="door-sheet" -->
```json
{
  "form": "door-sheet",
  "slots": {
    "ref": { "scope": "order", "type": "text", "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "from": { "item": "mark" } },
    "qty": { "scope": "entry", "type": "number", "from": { "item": "quantity" } },
    "width": { "scope": "entry", "type": "number", "from": { "value": "width" } },
    "width_fab": { "scope": "entry", "type": "number", "from": { "expr": "width - 10" } },
    "hand": { "scope": "entry", "type": "choice", "from": { "value": "hand" } },
    "has_fanlight": { "scope": "entry", "type": "check", "from": { "check": "fanlight == 'yes'" } },
    "lock": { "scope": "entry", "type": "text", "from": { "table": "lock_code", "key": ["lock"], "column": "code" } },
    "barrel_ref": { "scope": "entry", "type": "text", "from": { "todo": "Barrel reference to specify" } }
  }
}
```

---

## 5. Correspondence tables

### 5.1 Format

A table of `factory/tables/` is a `rows` table of Part 1 §7.2 with three extensions that exist here only. It is declarative: a person or a spreadsheet tool edits it without writing code. It is validated by `schemas/0.4/factory-table.schema.json`, and it is declared in `tables` of the manifest.

<!-- check: table name="glass_code" -->
```json
{
  "type": "rows",
  "id": "glass_code",
  "label": { "en": "Glazing codes" },
  "columns": [
    { "id": "glass", "type": "text" },
    { "id": "code", "type": "text" },
    { "id": "label", "type": "text" }
  ],
  "key": ["glass"],
  "rows": [
    ["dg_4_16_4", "D1", "Double glazing 4/16/4"],
    ["dg_4_16_4s", "D2", "Double glazing 4/16/4, low emissivity"],
    ["tg_4_12_4_12_4", "T1", "Triple glazing"]
  ]
}
```

1. **`key` is a list**, so that the key can be composite: `["lock", "door_type"]`.
2. **A key cell MAY be `"*"`** (any value). The rows are tried **in order** and the first that fits wins: the special case is written before the general one. A key cell `null` matches a property with no value.
3. **A numeric key column MAY carry `"lookup": "ceil" | "floor" | "exact"`** (default `exact`) as an axis of a grid does (Part 1 §7.1): a table of ranges is a table like the others.

<!-- check: table name="composite" -->
```json
{ "type": "rows", "id": "pack_code",
  "columns": [ { "id": "lock", "type": "text" }, { "id": "door_type", "type": "text" }, { "id": "code", "type": "text" } ],
  "key": ["lock", "door_type"],
  "rows": [ ["multi_5", "*", "S5"], ["multi_3", "single", "S3"], ["multi_3", "*", "S3D"] ] }
```

<!-- check: table name="ranges" -->
```json
{ "type": "rows", "id": "width_class",
  "columns": [ { "id": "width", "type": "number", "lookup": "ceil" }, { "id": "size", "type": "text" } ],
  "key": ["width"],
  "rows": [ [1000, "S"], [1500, "M"], [2500, "L"] ] }
```

**Keys are value ids of the tariff** (`white_9016`), never labels: a label changes with the language, an id does not (Part 1 §2.1, §2.3).

### 5.2 Use, absence and completeness

- A source `{ "table", "key", "column" }` reads the properties named in `key` **of the unit**, in the order of the key columns of the table, and gives the column `column` (default `code`) of the first row that fits.
- **No row**: `onMiss`. `todo` (default) leaves the slot empty and reported (`reason: table-miss`, in `todo` of the plan); `empty` leaves it empty and not reported; `raw` writes the id of the value (with a composite key, the ids of the key values joined with `/`, a `null` as an empty text), with an origin `choice` naming the first property of `key` and its value id; when there is no value to write, that is when the value of that first property is `null`, the cell is `empty` with `reason: no-value`, as for a source `value` with no value; `error` is a visible error that makes the check fail (§11.1).
- **Static completeness** (rule F6). The tariff is in the package, so a validator can read the possible values of each property a form serves. For each table slot it lists the values with no row (`uncovered`) and the rows that aim at a value that no longer exists (`stale`). A `stale` row is a **violation**: a value renamed in the tariff breaks the table. `uncovered` values are only reported: at use the cell will be `todo`, and the authors see them.

### 5.3 What a script keeps

A table does not cover: (1) a value that depends on **several properties in a non-tabular way** (a code that changes when an area exceeds a threshold and an option is present); (2) a value that depends on **other units** (the total number of leaves of an order carried on a sheet); (3) a **routing** that `serves` and `when` cannot say; (4) the **splitting** of one unit into several entries (a two-leaf door on two lines), which is not offered (§13). The rule of design: what a table or an expression can say MUST be said that way; a script is not a way around a table. A validator cannot impose it, but the effect of a script is always visible in the plan (§6.3, §6.2).

---

## 6. The plan

### 6.1 Role

The **plan** is a JSON document that says, without drawing anything, which forms are kept for which units, how many pages, which lines, the value of each slot and **where each value comes from**. It is the contract between the planner and any renderer. It depends on no PDF library and no layout; a template reads it, and nothing else.

The plan is a pure function of three inputs: **`plan = f(order, package, request)`**. The plan copies the request, so that replaying it needs exactly these three inputs. It is validated by `schemas/0.4/factory-plan.schema.json`. A plan is for **one order**; a link between orders is outside the format.

### 6.2 Shape

```
plan
  factory            "0.4"
  order              { id, sha256 }              sha256 of the order in canonical form (§6.6)
  package            { tariff { id, version, sha256? }, factory { id, version } }
  request            { locale, generatedOn?, documents }
  forms[]            the forms kept, in the order of the manifest (an annex after its form)
    form             the id of the form
    layout           "table" | "sheet"
    paper            a paper token (Part 3 §8.1)
    units[]          the paths of the units served
    selected         { serves?, when?, follows? }: why this form
    slots            { <slot>: { type, scope, label? } }: the catalogue of the slots (copy of mapping.json)
    common           { <slot>: CELL }            the slots of scope "order" (the same on every page)
    sheets[]
      n, of          the rank of the page IN THIS FORM and the number of pages of this form
      entries[]      { units[], cells { <slot>: CELL } }
      blank          the number of blank lines to add (table, last page)
      totals         { <slot>: CELL }            the slots of scope "total"
  documents[]        { id, forms[] }             how the forms are grouped in files
  unserved[]         { unit, product, reason }   reason: no-form | not-selected
  todo[]             { form, unit?, slot, hint?, reason }   the flat list of the cells to complete
  scripts[]          { script, ops, rejected[], log[], failed? }
  summary            { forms, sheets, entries, cells, todo, unserved }
```

`unserved` gives `no-form` when no form serves the product, and `not-selected` when a form serves it and its `when` is false. `summary.cells` counts the cells of `common`, of `entries` and of `totals`. `scripts` is `[]` when the module has none; `ops` is the number of operations the script returned and `failed` is present when the script failed (§7.4).

**What fills each member.** Two planners agree only if they fill these members the same way, since all but those of §6.6 are compared.

- `order.id` is `order.id` of the order document. `package.tariff.id` and `version` are those of the tariff; `package.tariff.sha256` is the SHA-256, in lower-case hexadecimal, of the bytes of the `manifest.json` of the package (the hash of Part 2 §2, not that of `target.sha256`, §3.1). A planner that reads a package from its files MUST write it. `package.factory.id` and `version` are those of `factory/manifest.json`.
- `request` holds `locale` (by default `defaultLocale` of the module) and `documents` (by default `output.documents`, else `one`), and `generatedOn` only when it was given.
- **Order of the units**, used everywhere below: by `line` of the order; each item is followed by its instances, depth first, in the order of `result.components[]` and of their `instances[]`.
- `forms[]` holds the forms that have at least one unit. Each form that is not an annex comes in the order of the manifest, followed at once by its annexes, in the order of the manifest, each followed by its own. An annex whose followed form is not in the plan is not in the plan. `units[]` is in the order of the units, without repetition.
- `slots` lists every slot of the mapping, `unused` ones included. `common` has a cell for every slot of scope `order`, and every entry a cell for every slot of scope `entry`. `totals` has the cells of the totals that the page carries (§6.4); the member is absent when there is none. `blank` is always present, 0 for a `sheet`.
- `documents[]`: with `documents: one`, a single document whose `id` is `all` and whose `forms` are the ids of `forms[]`, in the same order (no document when there is no form); with `per-form`, one document for each entry of `forms[]`, in the same order, whose `id` is the id of the form.
- `unserved[]` is in the order of the units. The `reason` is `not-selected` when a form that is not an annex serves the unit (`serves` and `level`) and its `when` is false for it, `no-form` in every other case.
- `todo[]` has one entry for each cell whose `state` is `todo`: form by form in the order of `forms[]`; in a form, first the cells of `common`, then page by page and entry by entry; among the cells of `common` or of one entry, in the order of the slots in `mapping.json`. A cell of `common` is listed once and has no `unit`; the `unit` of a cell of an entry is the first of its `units`. `form`, `slot` and `reason` are those of the cell.
- `scripts[]` has one entry for each script that the planner ran or could not run: the dispatcher first, then the form scripts of the forms that have units, in the order of `forms` in the manifest (not that of the plan). `ops` is 0 when the script failed. `rejected[]` is in the order of the operations, `op` being the rank of the operation from 0, as in an origin `script`. When several reasons apply to an operation, the first of these is given: a name that is not an operation (`wrong-type`), `no-right`, `outside-form`, a badly formed operation (`wrong-type`), `unknown-target`, a value of the wrong type (`wrong-type`).
- `summary`: `forms`, `sheets` (the pages of all forms) and `entries` count those of `forms[]`; `todo` and `unserved` are the lengths of the two lists.

### 6.3 Cells and origins

A **cell** is:

```
CELL = { "state": "filled" | "empty" | "todo",
         "value": text | boolean | null,
         "origin": ORIGIN,
         "reason": "no-value" | "table-miss" | "source-todo" | "script-flag" | "expr-null",   // empty or todo only
         "hint": text,                                                                       // todo only
         "error": "table-miss" | "expr-error" }                                              // a visible error only
```

- `filled`: the source gives the value. A cell of a `check` slot has `true` or `false`; every other value is text (a number is a decimal string).
- `empty`: the source has no value and that is normal (an option that was not chosen): the field stays empty and is **not reported**.
- `todo`: a person must complete it: the field stays empty and is **reported** in `todo[]`, in the PDF (highlight) and in the report.

The **origins** are a closed list. `origin.kind` is one of:

| `kind` | Members | When |
|---|---|---|
| `order` | `path` in the order (`dealer.name`) | a header |
| `item` | `field` (`mark`, `quantity`, `line`, `product`, `orderCode`), `units`, `merge`? | a mark, a quantity |
| `choice` | `unit`, `property`, `valueId` (the value chosen, as in `result.properties`), `test`? (the expression of a `check`) | a value copied, a box ticked |
| `table` | `table`, `key` (an object of the keys), `column`, `unit`, `row`? | a code taken from a table |
| `calc` | `expr`, `inputs` (the values read), `unit` | a calculation |
| `total` | `aggregate` (`sum`, `count`), `slot`, `over` | a total |
| `const` | none | a fixed text of the form |
| `script` | `script` (the id), `op` (the rank of the operation), `why` | set by a script |
| `none` | none | `empty` and `todo` with no source |

A box is a cell of a slot of type `check` whose `value` is `true` or `false`: `true` only when the expression of its `check` source gives `true`. Its origin is `choice` or `calc`, by this rule. Take the names that the expression reads and keep those that are **properties of the unit itself** (an id of `result.properties` of the unit; `quantity`, `market`, `item.…`, `parent.…` and the names of components are not). If exactly **one** property is kept, however many times it is read, and its value is not `null`, the origin is `choice`: `unit`, `property`, `valueId` (its value) and `test` (the expression). Otherwise (no property, several, or a value `null`) the origin is `calc`: `expr`, `inputs`, `unit`. An `expr` source always gives `calc`.

The `reason` and `origin` of a cell that is not `filled` are: a `when` that is not true, `no-value` with `none` (a `when` that cannot be evaluated: `expr-null` with `none` and `error: expr-error`); a source `order`, `item` or `value` with no value, `no-value` with `none`; an expression that gives `null` or cannot be evaluated, `expr-null` with `calc` (and `error: expr-error` in the second case); a table with no row, or with a row whose column is empty, `table-miss` with `table`; a `todo` source, `source-todo` with `none`; a script `todo` operation, `script-flag` with `script`. A group of choices is a cell of a slot of type `choice` whose `value` is the value kept: the template draws N boxes and ticks the one that is equal (`pick`, §8.4).

**Values and members.** `value` and every member of `origin` are compared, so they are written this way:

- a text by language (`const`, `todo`, the label of `as: label`) is resolved as a label of Part 1 §2.3 in `request.locale`, the `defaultLocale` of the module standing for the default language of a text of the module;
- `sum` adds the `filled` cells of the slot that are numbers, and `count` counts the `filled` cells, a box only when `true`; a total takes no `when`;
- in a merged entry, when a `join` or a `sum` has no `filled` cell, or a `sum` meets a value that is not a number, the cell is that of the first unit, without `merge`;
- in an origin `table`, `key` gives each name of the key with the value of the property as in `result.properties` (a number stays a number), `null` when there is none;
- `expr` of an origin `calc` and `test` of an origin `choice` are the expression as the mapping writes it; `valueId` is the value as text (a number as a decimal string).

### 6.4 Pagination and order

- `table`: the entries are ordered as §3.4 says and cut by `perPage`. The page `n` of `of` starts at 1 **for each form** (it is the page number of the form, not of the whole PDF). The header cells (`common`) are repeated on every page. The totals are those of the last page (`over: form`), or of each page (`over: sheet`).
- `sheet`: one sheet, that is one page, for each entry; `of` is the number of sheets of the form. A sheet is one page of the PDF: a sheet that does not fit its paper is a visible error of the check (§11.1).
- `blank`: on the last page of a `table` with `blank: fill`, `perPage` minus the number of entries of the page lines; on the other pages 0. The blank lines are **not written one by one** in the plan, only their number: the renderer makes blank, editable fields.
- With 13 distinct entries and `perPage: 12` the plan holds two `sheets`: the second has the 13th entry and `blank: 11`. Several forms are merged into one PDF, and the PDF fields of every page stay unique (§10.2).

### 6.5 Request

`locale` (the language of the forms, among `locales`), `generatedOn` (an ISO date, optional: the only way to get a date into a form, otherwise `order.date`), `documents` (`one` or `per-form`, by default that of `output`). `options` is reserved. These values go into the plan and into its hash; a planner never adds the time by itself.

### 6.6 Canonical form and hash

A plan is written in canonical JSON (RFC 8785). Its `sha256` is the SHA-256, in lower-case hexadecimal, of its canonical form as UTF-8; the plan does not carry its own hash, the report does (§11.2). The `sha256` of the order is that of the canonical form of the order document in the same way.

**Comparable form.** The hash identifies a file: it proves that two files are the same, not that two programs agree. Two plans are **equivalent** when their comparable forms have the same canonical JSON. The **comparable form** of a plan is the plan without these members, which are texts for a person or details of diagnosis, and only these, at these places:

- `selected` of each entry of `forms[]`;
- `label` of each slot of `forms[].slots`;
- `hint` of every cell (`common`, `sheets[].entries[].cells`, `sheets[].totals`) and of every entry of `todo[]`;
- `inputs` and `row` of the `origin` of every cell;
- `log` of each entry of `scripts[]`.

Everything else is compared, among it, for every cell, `state`, `value`, `reason`, `error` and `origin`. A member of the same name elsewhere (a property `hint` in the `key` of a table origin) is compared.

The same program gives, for the same inputs, the same plan byte for byte. Two conforming planners give equivalent plans.

### 6.7 An example

The order has four items: three windows (lines 1 to 3, product `win_pvc_reno_2v`, 1200 × 1400, white; the first two have the glass `dg_4_16_4`, the third `dg_acoustic_44_2`, which the table `glass_code` does not know) and an entrance door (line 4, `door_entry_alu`, 900 × 2150, left hand, multi-point lock, fanlight). Units 1 and 2 are identical on every identity slot: they are **merged** into one entry of quantity 2, with the marks joined. Unit 3 has a glass that is not in the table: its cell is `todo`. The door is served by `door-sheet`, and, since `fanlight != 'none'`, by its annex.

<!-- check: plan -->
```json
{
  "factory": "0.4",
  "order": { "id": "D-2026-00417", "sha256": "0b03499fc87c53619f779db2ae7738325490b8decf7e2ce716b7d062dc41a218" },
  "package": {
    "tariff": { "id": "demo_windows", "version": "2026.1", "sha256": "3ccdda7a1b2e49ac89fa9d73c2b12a0e1de2444f9089c74a7491dd7613ea0aea" },
    "factory": { "id": "demo-windows-factory", "version": "1.0.0" }
  },
  "request": { "locale": "en", "generatedOn": "2026-12-18", "documents": "one" },
  "forms": [
    { "form": "window-reno", "layout": "table", "paper": "A4-landscape",
      "units": ["1", "2", "3"],
      "selected": { "serves": "product win_pvc_reno_2v" },
      "slots": {
        "customer": { "type": "text", "scope": "order" }, "ref": { "type": "text", "scope": "order" },
        "mark": { "type": "text", "scope": "entry" }, "qty": { "type": "number", "scope": "entry" },
        "width": { "type": "number", "scope": "entry" }, "height": { "type": "number", "scope": "entry" },
        "colour": { "type": "text", "scope": "entry" }, "glass": { "type": "text", "scope": "entry" },
        "ral": { "type": "text", "scope": "entry" },
        "qty_total": { "type": "number", "scope": "total" }
      },
      "common": {
        "customer": { "state": "filled", "value": "Northern Shutters", "origin": { "kind": "order", "path": "dealer.name" } },
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 10,
          "entries": [
            { "units": ["1", "2"],
              "cells": {
                "mark": { "state": "filled", "value": "Living room, Bedroom 1", "origin": { "kind": "item", "field": "mark", "units": ["1", "2"], "merge": "join" } },
                "qty": { "state": "filled", "value": "2", "origin": { "kind": "item", "field": "quantity", "units": ["1", "2"], "merge": "sum" } },
                "width": { "state": "filled", "value": "1200", "origin": { "kind": "choice", "unit": "1", "property": "width", "valueId": "1200" } },
                "height": { "state": "filled", "value": "1400", "origin": { "kind": "choice", "unit": "1", "property": "height", "valueId": "1400" } },
                "colour": { "state": "filled", "value": "B", "origin": { "kind": "table", "table": "colour_code", "key": { "colour": "white_9016" }, "column": "code", "unit": "1" } },
                "glass": { "state": "filled", "value": "D1", "origin": { "kind": "table", "table": "glass_code", "key": { "glass": "dg_4_16_4" }, "column": "code", "unit": "1" } },
                "ral": { "state": "empty", "value": null, "reason": "no-value", "origin": { "kind": "none" } }
              } },
            { "units": ["3"],
              "cells": {
                "mark": { "state": "filled", "value": "Office", "origin": { "kind": "item", "field": "mark", "units": ["3"] } },
                "qty": { "state": "filled", "value": "1", "origin": { "kind": "item", "field": "quantity", "units": ["3"] } },
                "width": { "state": "filled", "value": "1200", "origin": { "kind": "choice", "unit": "3", "property": "width", "valueId": "1200" } },
                "height": { "state": "filled", "value": "1400", "origin": { "kind": "choice", "unit": "3", "property": "height", "valueId": "1400" } },
                "colour": { "state": "filled", "value": "B", "origin": { "kind": "table", "table": "colour_code", "key": { "colour": "white_9016" }, "column": "code", "unit": "3" } },
                "glass": { "state": "todo", "value": null, "reason": "table-miss", "hint": "glass dg_acoustic_44_2 is not in the table glass_code",
                           "origin": { "kind": "table", "table": "glass_code", "key": { "glass": "dg_acoustic_44_2" }, "column": "code", "unit": "3" } },
                "ral": { "state": "empty", "value": null, "reason": "no-value", "origin": { "kind": "none" } }
              } }
          ],
          "totals": { "qty_total": { "state": "filled", "value": "3", "origin": { "kind": "total", "aggregate": "sum", "slot": "qty", "over": "form" } } } }
      ] },
    { "form": "door-sheet", "layout": "sheet", "paper": "A4-portrait",
      "units": ["4"],
      "selected": { "serves": "range doors" },
      "slots": {
        "ref": { "type": "text", "scope": "order" },
        "mark": { "type": "text", "scope": "entry" }, "qty": { "type": "number", "scope": "entry" },
        "width": { "type": "number", "scope": "entry" }, "width_fab": { "type": "number", "scope": "entry" },
        "hand": { "type": "choice", "scope": "entry" }, "has_fanlight": { "type": "check", "scope": "entry" },
        "lock": { "type": "text", "scope": "entry" }, "barrel_ref": { "type": "text", "scope": "entry" }
      },
      "common": {
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 0,
          "entries": [
            { "units": ["4"],
              "cells": {
                "mark": { "state": "filled", "value": "Entrance", "origin": { "kind": "item", "field": "mark", "units": ["4"] } },
                "qty": { "state": "filled", "value": "1", "origin": { "kind": "item", "field": "quantity", "units": ["4"] } },
                "width": { "state": "filled", "value": "900", "origin": { "kind": "choice", "unit": "4", "property": "width", "valueId": "900" } },
                "width_fab": { "state": "filled", "value": "890", "origin": { "kind": "calc", "expr": "width - 10", "inputs": { "width": 900 }, "unit": "4" } },
                "hand": { "state": "filled", "value": "left", "origin": { "kind": "choice", "unit": "4", "property": "hand", "valueId": "left" } },
                "has_fanlight": { "state": "filled", "value": true, "origin": { "kind": "choice", "unit": "4", "property": "fanlight", "valueId": "yes", "test": "fanlight == 'yes'" } },
                "lock": { "state": "filled", "value": "S5", "origin": { "kind": "table", "table": "lock_code", "key": { "lock": "multi_5" }, "column": "code", "unit": "4" } },
                "barrel_ref": { "state": "todo", "value": null, "reason": "source-todo", "hint": "Barrel reference to specify", "origin": { "kind": "none" } }
              } }
          ] }
      ] },
    { "form": "door-fanlight", "layout": "sheet", "paper": "A4-portrait",
      "units": ["4"],
      "selected": { "follows": "door-sheet", "when": "fanlight != 'none'" },
      "slots": {
        "ref": { "type": "text", "scope": "order" },
        "fl_height": { "type": "number", "scope": "entry" }
      },
      "common": {
        "ref": { "state": "filled", "value": "Smith site", "origin": { "kind": "order", "path": "order.reference" } }
      },
      "sheets": [
        { "n": 1, "of": 1, "blank": 0,
          "entries": [
            { "units": ["4"],
              "cells": {
                "fl_height": { "state": "filled", "value": "400", "origin": { "kind": "choice", "unit": "4", "property": "fanlight_height", "valueId": "400" } }
              } }
          ] }
      ] }
  ],
  "documents": [ { "id": "all", "forms": ["window-reno", "door-sheet", "door-fanlight"] } ],
  "unserved": [],
  "todo": [
    { "form": "window-reno", "unit": "3", "slot": "glass", "reason": "table-miss", "hint": "glass dg_acoustic_44_2 is not in the table glass_code" },
    { "form": "door-sheet", "unit": "4", "slot": "barrel_ref", "reason": "source-todo", "hint": "Barrel reference to specify" }
  ],
  "scripts": [],
  "summary": { "forms": 3, "sheets": 3, "entries": 4, "cells": 28, "todo": 2, "unserved": 0 }
}
```

The renderer draws `hand` as two radio boxes of which `left` is ticked (`pick`), `has_fanlight` as a ticked box (`tick`), and `barrel_ref` as an empty, highlighted, editable field.

---

## 7. The dispatcher and the scripts

### 7.1 Roles and declaration

`scripts` of the manifest declares each script: `id`, `role`, `path` (a file of `factory/scripts/`), `rights` (§3.6) and, for a form script, `form`. There are two roles: `dispatcher` (at most one in the module) and `form` (at most one for each form). The role `item` is reserved (§13). The dispatcher decides **which forms** serve which units, beyond the declarations of the manifest; a form script sets values and signals **in its form only**.

<!-- check: scripts -->
```json
[
  { "id": "dispatcher", "role": "dispatcher", "path": "scripts/dispatch.js", "rights": ["order.read", "tariff.read", "plan.route"] },
  { "id": "door_fill", "role": "form", "form": "door-sheet", "path": "scripts/door.js", "rights": ["order.read", "plan.fill"] }
]
```

A script is an ECMAScript 2022 module with **one default export**: `export default function (input, api) { … return { ops, log? } }`. It has no `import`: a library is incorporated in the file (`libs`, §7.6). It is synchronous. What a table or an expression can say MUST NOT be said by a script (§5.3).

### 7.2 Input

Everything is passed **deeply frozen** (writing is an error):

```
input = {
  factory:  "0.4",
  role:     "dispatcher" | "form",
  form?:    the id of the form                   (role form)
  request:  { locale, generatedOn?, documents },
  order:    the order without amounts (below)    (read only; needs order.read)
  units:    [ { path, product, range, line, mark, quantity, parent?: path,
                values:  { <property>: value | null },     // result.properties[].value, null if not visible
                visible: { <property>: boolean } } ],
  tariff:   the object `tariff` of Part 3 §5.5: id, version, label, ranges, products, without prices   (needs tariff.read)
  plan:     the plan as it stands (forms, entries, cells), read only
}
api = {
  table(id, keyObject, column?) -> value | null      // the rule of §5.2, without onMiss
  expr(text, unitPath)          -> value | null      // an expression of Part 1 §8 in the scope of the unit (§3.3)
  label(productId | "prop.valueId", locale?) -> text | null
}
```

The **order without amounts** is the order document (Part 2 §2) without these members: `basket`, `purchaseTotal` and `agreements` at its root; and `lines`, `unitTotal`, `total`, `eco` and `steps` in the `result` of every item and, recursively, of every instance of every component. Every other member is given as it is. A script therefore gets no price, and it is not a means to compute one (rule F10).

### 7.3 Output: operations, not a plan

```
output = { ops: [ OP … ], log?: [ text … ] }      log: at most 100 lines of 1 000 characters, put in the report
OP = { op: "add-form",  form, units: [paths], why }       // right plan.route
   | { op: "drop-form", form, units?: [paths], why }      // right plan.route
   | { op: "set",  form, unit, slot, value, why }         // right plan.fill: state filled, origin { kind: "script", script, op, why }
   | { op: "todo", form, unit?, slot, hint, why }         // right plan.fill
```

The operations are applied **in order**. An operation outside the rights of the script, outside its form (a form script touches only its own form), aimed at a slot, a form or a unit that does not exist, or carrying a value of the wrong type, is **rejected**: it does not change the plan, it is listed in `rejected` of `plan.scripts[]` with its reason (`no-right`, `outside-form`, `unknown-target`, `wrong-type`) and it makes the check fail (rule F8). The `hint` of a `todo` operation and the `why` of every operation are texts of 1 to 200 characters (the schema checks it). A script cannot delete a slot, change the line rule, or write HTML or a file path: its only hold on the document is the plan.

<!-- check: script-output name="dispatch" -->
```json
{ "ops": [ { "op": "add-form", "form": "shutter-box", "units": ["2"], "why": "box is not integrated" } ],
  "log": ["unit 2: box is not integrated"] }
```

<!-- check: script-output name="fill" -->
```json
{ "ops": [
    { "op": "set", "form": "door-sheet", "unit": "4", "slot": "barrel_ref", "value": "CYL-30/35", "why": "barrel length from the door thickness" },
    { "op": "todo", "form": "door-sheet", "unit": "4", "slot": "lock", "hint": "Lock to confirm with the customer", "why": "lock not in the order" }
  ] }
```

A dispatcher (fictitious):

```js
// scripts/dispatch.js: adds the form "shutter-box" to every shutter whose box is not integrated
export default function dispatch(input) {
  const ops = [];
  for (const u of input.units) {
    if (u.product === "shutter_roller" && u.values.box !== "integrated") {
      ops.push({ op: "add-form", form: "shutter-box", units: [u.path], why: "box is not integrated" });
    }
  }
  return { ops };
}
```

### 7.4 The sandbox, and failure

A script runs in a realm that gives it only its arguments and the following.

- **Present**: the standard language (`Object`, `Array`, `Map`, `Set`, `JSON`, `Math` **without `random`**, `String`, `Number`, `BigInt`, `RegExp`).
- **Absent, or raising an error**: `Date` (including `new Date()` with no argument), `Math.random`, `performance`, `crypto`, `Intl`, `toLocaleString`, `localeCompare` (their result depends on the host), `eval`, `Function`, `import()`, `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, `setTimeout`, `setInterval`, `queueMicrotask`, `process`, `require`, and any access to the DOM, to the file system or to the environment variables.
- **Limits** (recommended; a renderer MAY raise them): 5 s of time, 64 MiB of memory, 10 000 operations, 1 MiB of output, the depth of the stack of the engine.
- **Determinism**: the same `input` and `api` give the same `output` on every renderer. The iteration order of objects is the order of insertion, sorts are stable. There is no date of the day: a form that must carry one reads `request.generatedOn`.

This part defines the **observable effects**, not the mechanism. Informative: a JavaScript interpreter compiled to WebAssembly, embedded in the browser and on the server, gives the same realm in both places and makes determinism checkable; a Worker with a policy that forbids the network suits the browser, an isolated process with no network the server, **provided** that the globals above are removed.

A script that fails (an exception, a limit exceeded, a forbidden global) leaves the declarative plan as it was, adds `failed` (`script-failed`, `script-timeout`, `script-limit` or `script-forbidden`) to its entry of `scripts[]`, and is a visible error that makes the check fail (§11.1). The plan and the cells it did not touch remain usable.

### 7.5 The planning, in order

The planner is plain computation with no DOM and no PDF: it runs unchanged in a browser, in Node and in an embedded interpreter, and its input and output are JSON. The order of the steps is part of the contract:

1. **Verify** the order against the package: the same `tariff.id` and `version`, and the hashes as rule F11 says; apply the checks of Part 2 §4 (the reader of level 1 is always available, because the tariff is in the package). An order that Part 2 §4 refuses is refused here too, not corrected.
2. **Build the units** (the items and, recursively, the instances).
3. **Select**: for each form in the order of the manifest, the units that match `serves` and `level`, then `when`; then the annexes (`follows`).
4. **Dispatcher** (`plan.route`), if there is one.
5. **Build one entry for each unit** and evaluate the slots (§4, tables and expressions).
6. **Form scripts** (`plan.fill`), in the order of the forms.
7. **Group** according to `entries.mode` (split `per-piece`, merge `merge-identical`).
8. **Totals and pagination**: `blank`, `n` and `of`, `documents`.
9. **Write** the plan in canonical form (§6.6).

### 7.6 Libraries

`libs` (as Part 3 §12) declares the libraries that a script incorporates or that a template uses (a QR code, a template engine): a file of the package, with its `sha256`, never a URL. A renderer MAY use its own PDF library to place the fields: it is not in the package, because it is part of the engine and not of the content (Part 3 §8.6).

---

## 8. Form templates

A form that has `template` is written in the template language of Part 3 §5 (LiquidJS restricted as Part 3 §5.1 says; the errors of Part 3 §5.6). The functions of this part complete Annex A (category *Form templates*, A.5.10). They read **the plan**: none reads the order or evaluates a condition (principle 3). The CSS contract of Part 3 §4.3 gets these classes: `oqf-slot`, `oqf-slot--todo`, `oqf-tick`, `oqf-tick--on`, `oqf-pick`, `oqf-rows`, `oqf-row`, `oqf-row--blank`, `oqf-codes`, `oqf-codes__item`.

### 8.1 What a form template receives

The variables of Part 3 §5.5 apply, with these differences. A form carries **no amount**, so `market`, `tax` and `report` (which give the market, the VAT shown and the errors of a price document) do not exist here, nor `price` and `matrix`, nor the variables that name a model or a choice (`model`, `scope`, `range`, `product`, `selection`, `page`, `meta`). A form receives `settings` (its own settings, Part 3 §4), `theme`, `show`, `footer`, `logo` and `format` (members of its settings), `lang` and `locale` (the language of the request), `paper` (the paper of the form, §3.5: `w`, `h` and `margin` in mm, and `css`) and `data` (the files `factory/data/*.json`, by name without extension). Then:

| Variable | Content |
|---|---|
| `form` | the entry of the form in the plan (`form.form`, `form.layout`, `form.slots`, …) |
| `sheet` | the current page: `sheet.n`, `sheet.of`, `sheet.blank`, `sheet.entries` |
| `entry` | the current entry (for `layout: sheet`; inside `rows`, the entry of the line, null for a blank line) |
| `common`, `totals` | the cells of the header and of the totals of the current page |
| `plan`, `order` | the whole plan, and the order without amounts (§7.2) (right `order.read`) |
| `tariff` | the object `tariff` of Part 3 §5.5, which carries no amount (right `tariff.read`) |

A variable of the last two rows exists **only** for a form that declares the right (§3.6): without it the name is undefined in the template and reads as empty. The rights are those of the form, not those of another form of the same document.

### 8.2 `slot`

`slot` (French alias `zone`, right `forms.fill`) writes the value of a slot as **a form field** whose initial value is the one in the plan. Inside `rows` it is the cell of the current line; elsewhere it is `common`, `totals` or, for a `sheet`, the current entry. A field is **editable by default**: the form helps, it does not finalize. Its parameters are `name` (alias `nom`, the slot, first value), `w` and `h` in mm (20 and 7 by default), `type` (`text`, `number`, `textarea`; by default the type of the slot) and `readonly`.

It writes the `span` of `field` (Part 3 §11.3) with `data-oqf-field` holding the **derived name** (§10.2), `data-slot` and `data-state`. A cell `todo` gives an empty field with the class `oqf-slot--todo` (a highlight that prints, set by `--oqf-todo-bg`) and a `title` holding the hint; a cell `empty` gives an empty field with no highlight.

```liquid
<td>{% slot "glass", w: 12 %}</td>
```

### 8.3 `tick`

`tick` (French alias `coche`, right `forms.fill`) writes a tick box for a slot of type `check`: ticked when the value of the plan is `true`. The state is in the plan; the template writes no condition. Parameters: `slot` (alias `zone`, first value), `image` (a pictogram of the package, `images/`, drawn beside it), `label` (alias `libelle`, a text beside it) and `w` (the side in mm, 5 by default). It writes a `span` `oqf-tick` (and `oqf-tick--on` when ticked) with the anchor of a field of type `checkbox` whose initial state is the one of the plan; a `todo` gives a box that is not ticked and highlighted.

### 8.4 `pick`

`pick` (French alias `choix`, right `forms.fill`) writes one box of a **group** for a slot of type `choice`: ticked when the value of the plan is equal to `value`. Parameters: `slot` (alias `zone`), `value` (alias `valeur`, required), and `image`, `label`, `w` as for `tick`. It writes a `span` `oqf-pick` with the anchor of a field of type `radio`, one group for each slot of the plan (the derived name, §10.2), ticked when `slot == value`. With no value in the plan, or a `todo`, no box is ticked and the group is reported.

```liquid
{% pick slot: "hand", value: "left",  image: "images/hand-left.svg" %}
{% pick slot: "hand", value: "right", image: "images/hand-right.svg" %}
```

### 8.5 `rows`

`rows` (French alias `lignes`, no right) is the **paginated grid of lines**, a block tag. It repeats its content for each entry of `sheet.entries`, then for each of the `sheet.blank` blank lines. The number of lines is the one of the plan (`entries.perPage`): the template never writes it (rule F12). Inside the block, `row.n` is the rank of the line in the page from 1, `row.blank` is true for a blank line, `row.units` lists the units of the entry, `row.class` is `oqf-row` (followed by `oqf-row--blank` for a blank line) and `entry` is the entry of the line. It has meaning only for `layout: table`: for a `sheet`, it is the visible error `rows-not-table`.

```liquid
<table class="oqf-rows">
  <thead><tr><th>Mark</th><th>Qty</th><th>W</th><th>H</th><th>Colour</th><th>Glass</th></tr></thead>
  <tbody>
  {% rows %}
    <tr class="{{ row.class }}"><td>{% slot "mark", w: 30 %}</td><td>{% slot "qty", w: 10 %}</td>
        <td>{% slot "width", w: 14 %}</td><td>{% slot "height", w: 14 %}</td>
        <td>{% slot "colour", w: 10 %}</td><td>{% slot "glass", w: 10 %}</td></tr>
  {% endrows %}
  </tbody>
</table>
<p>Page {{ sheet.n }} / {{ sheet.of }}</p>
```

The header row of the table is repeated on every page by the rules of Part 3 §8.4, and a line is never cut.

### 8.6 `codes`

`codes` (French alias `codes`, no right) writes the **legend of the codes** of a table: a list of code and label. Parameters: `table` (the first value), `column` and `label` (the two columns shown, `code` and `label` by default), `used` (alias `utilises`: list only the codes that appear in the page, true by default) and `scope` (`page` or `form`, for the codes used). It reads a table of the package, as `cell` reads `data` (Part 3 §7.5), and writes a `div.oqf-codes` with one `div.oqf-codes__item` for each code: the code in bold, an en dash and the label (the legend of a design, §9.3 point 5, is written in the same way). A label that is a sentence of the form is a fixed text of the table, not an amount (rule F10).

### 8.7 Functions of Part 3 that a form may use

`field`, `img`, `image`, `qrcode`, `product`, `article`, `label`, `exists` (the right `tariff.read` for the filters that read the tariff), `banner`, `legend`, `dot`, `new`, `noteref`, `star`, `arrow`. **Forbidden**: `price`, `from`, `option`, `options`, `grid`, `matrix`, `example`, `explain`, `swatch`, `amount`, `minimum`, `surcharge`, `euros`, `per_m2`, `per_lm`, `cell`, `price_text`, `manual`: they need the right `price.compute` or write an amount, which this module does not have (the visible error `function-not-allowed`, rule F10).

### 8.8 The field "to specify": no extra function

A field left empty and reported is a `slot` in the state `todo`, provided the slot is **declared** in `mapping.json` with `{ "todo": "instruction" }`. This is deliberate: a function `todo` written in a template would create a field that is not in the plan, so invisible to the check and to the list of cells to complete. A free field with no origin (a "remarks" field) remains possible with `field` (right `forms.fill`); it is counted in `free_fields` of the report, not in the plan.

---

## 9. Design or template

A form has **exactly one** of two ways to be written (rule F4). The first is for most forms, the second for the very drawn ones.

| | `design` (default) | `template` |
|---|---|---|
| What it is | a JSON description of the form from which the HTML is written | an HTML and Liquid template (§8) |
| Who writes it | someone who is not a developer, with a form editor | someone who writes code |
| Fits | tables of lines and regular sheets | a form drawn to the millimetre, a free layout |
| Tested | by the description: the validator checks that every slot of the plan is drawn, with no rendering (rule F12) | by the HTML produced |

**There is no Markdown in the forms of 0.3.** A fixed text (conditions, instructions, a remark at the foot of the page) is **plain text by language**, in `notes` of the design, in `data/*.json` or in a template; there is no pipeline of five steps for three lines of conditions, and no collision of underscores with the names of fields or with the codes of a table. Part 3 is unchanged: Markdown and its short syntax stay valid and optional there.

### 9.1 What the renderer writes from a design

The HTML written from a `design` uses only the classes of the contract (`oqf-rows`, `oqf-row`, `oqf-slot`, `oqf-tick`, `oqf-pick`, `oqf-codes`, …) and the functions of §8: it is what a person would write by hand with `template`. The HTML is a pure function of the description and of the plan, and every value goes from the plan to an attribute by **one escaping**, written once in the program.

### 9.2 `design.json`

It is validated by `schemas/0.4/factory-design.schema.json`.

| Member | Required | Meaning |
|---|---|---|
| `design` | yes | `"0.4"` |
| `form` | yes | the id of the form |
| `title` | no | the title of the form, a text by language |
| `paper` | no | the paper of the form when the manifest does not say (§3.5): `size`, `orientation`, `margin` |
| `style` | no | `{ "fontSize"?, "ruleWidth"?, "gap"?, "titleSize"?, "titleHeight"?, "lineHeight"? }`: font size in points (default 7), rule width in points (0.3), gap in mm between blocks, rows and sections (2), size of the form title in points (10, bold), height of the title line in mm (5), line height factor (1.3); for the whole form (§9.3) |
| `header` | no | the **rows of blocks** above the table or the body (§9.3) |
| `columns` | for a `table` | the columns of the table (below), in the order drawn |
| `rowHeight` | no, `table` only | the height of one line in mm, default 6 |
| `headerHeight` | no, `table` only | the height of the column headings in mm, derived when absent (§9.3) |
| `groups` | no, `table` only | grouped headings: `[ { "title", "from", "to" } ]`, `from` and `to` being the slots of the first and of the last column of the group, which are consecutive |
| `body` | for a `sheet` | the rows of blocks of the sheet (§9.3) |
| `footer` | no | rows of blocks below the table or the body, after the legends |
| `legend` | no | an **array** of legend blocks, each `{ "codes": table, "title"?, "column"?, "label"?, "used"?, "scope"?, "columns"? }`, each written by `codes` (§8.6); `columns` is the number of columns it is set in, default 1 |
| `notes` | no | a fixed plain text by language, the last thing on the page, over the whole usable width; one line for each line of the text (separated by `\n`), with no automatic wrapping (§9.3) |

A **column** is `{ "slot", "w", "n"?, "title"?, "vertical"?, "values"?, "image"?, "fontSize"? }`:

- `slot`: the slot of the plan that fills the cells of the column; `w`: the width in mm;
- `n`: the **number of the column**, drawn under its title, centred, in the heading;
- `title`: the heading; `vertical`: `true` reads the title from the bottom to the top (default `false`, horizontal);
- `image`: a pictogram drawn in the heading, above the title;
- `values`, for a slot of type `choice` only: the list of boxes of the column, each `{ "value", "label"?, "image"? }`. The column of width `w` is cut into as many equal sub-columns as there are values; the heading of each sub-column shows the `label` of the value (or its `image`, or both), vertical when `vertical` is true; each cell holds one radio box per sub-column, all of one group named by the slot, ticked for the value that the plan holds (as `pick`, §8.4). A slot of type `check` as a column with no `values` is a column of one tick box (`tick`, §8.3);
- `fontSize`: overrides `style.fontSize` for this column.

A **block** is exactly one of the following; every block MAY carry `w` (mm), `h` (mm) and `fontSize`:

- `{ "slot", "caption"?, "w"?, "h"? }`: a slot written as a field, with a caption (a short line of text at the top left of the block, the field below it filling the rest of the block);
- `{ "text", "w"?, "h"? }`: a fixed text, plain, wrapped inside the block;
- `{ "ticks": [ { "slot", "label"?, "image"?, "w"? } ], "title"? }`: a group of **tick boxes**. Each item is one box for a slot of type `check`, drawn as a box of 4 mm, then its `image` (a pictogram of the package, 5 mm high), then its `label`; the items follow one another from left to right, each in a cell of its own `w` (mm), or, for the items without `w`, an equal share of the width that is left in the block. `title`, if present, is a line of text above the items, at the top left of the block;
- `{ "pick": slot, "values": [ { "value", "label"?, "image"? } ], "title"? }`: a group of **choices** for a slot of type `choice`: one radio box for each value, laid out as the items of `ticks` (box, pictogram, label), the box ticked being the one whose `value` equals the value in the plan;
- `{ "render": name, "h" }`: a component of `factory/shared/` written in the template language, for what the description cannot say (a sketch, a plan); it is drawn in a rectangle `w` × `h` and `h` is required.

A `table` form has `columns` and a `sheet` form has `body`, never both and never neither (rule F12). Every slot named exists in `mapping.json` with a type that fits its block, and is drawn at most once. A slot that is declared and not drawn carries `"unused": true`; otherwise it is a warning, not a violation (rule F12), and it gets no field in the PDF.

<!-- check: design name="window-reno" -->
```json
{
  "design": "0.4",
  "form": "window-reno",
  "title": { "en": "Order form, renovation windows" },
  "paper": { "size": "A4", "orientation": "landscape", "margin": "10mm" },
  "style": { "fontSize": 7, "ruleWidth": 0.3 },
  "header": [
    [ { "slot": "customer", "caption": "Customer", "w": 90, "h": 9 },
      { "slot": "ref", "caption": "Reference", "w": 60, "h": 9 },
      { "text": "Renovation windows: order form", "h": 9 } ]
  ],
  "rowHeight": 7,
  "headerHeight": 30,
  "columns": [
    { "slot": "mark", "n": 1, "title": "Mark", "w": 50 },
    { "slot": "qty", "n": 2, "title": "Quantity", "w": 12, "vertical": true },
    { "slot": "width", "n": 3, "title": "Width", "w": 16, "vertical": true },
    { "slot": "height", "n": 4, "title": "Height", "w": 16, "vertical": true },
    { "slot": "colour", "n": 5, "title": "Colour", "w": 16 },
    { "slot": "glass", "n": 6, "title": "Glass", "w": 16 },
    { "slot": "ral", "n": 7, "title": "RAL", "w": 24 }
  ],
  "groups": [ { "title": "Dimensions (mm)", "from": "width", "to": "height" } ],
  "legend": [
    { "codes": "colour_code", "title": "Colour codes", "columns": 2 },
    { "codes": "glass_code", "title": "Glazing codes", "columns": 2 }
  ],
  "footer": [ [ { "slot": "qty_total", "caption": "Total quantity", "w": 40, "h": 9 } ] ],
  "notes": { "en": "Fixed conditions text, plain text." }
}
```

<!-- check: design name="door-sheet" -->
```json
{
  "design": "0.4",
  "form": "door-sheet",
  "title": { "en": "Entrance door sheet" },
  "style": { "fontSize": 8 },
  "header": [ [ { "slot": "ref", "caption": "Reference", "w": 80, "h": 9 }, { "text": "Entrance door sheet", "h": 9 } ] ],
  "body": [
    [ { "slot": "mark", "caption": "Mark", "w": 60 }, { "slot": "qty", "caption": "Quantity", "w": 20 },
      { "slot": "width", "caption": "Width (mm)", "w": 30 }, { "slot": "width_fab", "caption": "Manufacturing width (mm)" } ],
    [ { "pick": "hand", "title": "Hand", "w": 90,
        "values": [ { "value": "left", "label": "Left", "image": "images/hand-left.svg" },
                    { "value": "right", "label": "Right", "image": "images/hand-right.svg" } ] },
      { "ticks": [ { "slot": "has_fanlight", "label": "Fanlight" } ], "title": "Options" } ],
    [ { "slot": "lock", "caption": "Lock", "w": 40 }, { "slot": "barrel_ref", "caption": "Barrel reference" } ],
    { "render": "components/door-sketch", "h": 60 }
  ],
  "legend": [ { "codes": "lock_code" } ]
}
```

### 9.3 The layout model

Two renderers MUST draw the same form from the same description and the same plan: positions and sizes come from the rules below, never from the renderer's taste. Everything is in millimetres, except the font size and the rule width, which are in points (1 pt = 0.3528 mm).

1. **The page.** The **usable area** is the paper of the form (§3.5) minus the margins (`margin`, 10 mm by default on each side). It is drawn from top to bottom in this order: the title (if any), the rows of `header`, then for a `table` the table (headings, then the lines), for a `sheet` the rows of `body`, then the `legend`, then the rows of `footer`, then `notes`.
2. **Rows of blocks.** An item of `header`, `body` or `footer` is either one block, a row of its own, or an array of blocks, a row in which the blocks stand side by side from left to right, separated by the gap (`style.gap`, 2 mm). A block with a `w` has that width; the blocks without `w` of a row share equally the width that the others and the gaps leave. A row whose blocks all have a `w` is **left-aligned** and is not stretched; the same holds for a table narrower than the usable width. The height of a row is the largest `h` of its blocks; a block without `h` has the default of its kind: 8 for a slot, 5 for a text, 6 for `ticks` and `pick`; `render` has none and requires `h`. Every block is drawn as a rectangle `w` × row height with a border of the rule width, and the rows follow each other separated by the gap. The same gap separates the sections of point 1 (title, header, table or body, each legend, footer, notes); inside the table there is none.
3. **Overflow.** The sum of the `w` of a row of blocks plus its gaps, and the sum of the `w` of the `columns`, MUST NOT exceed the usable width; and the total height of the page (title, rows, table with `perPage` lines, legends, notes, and the gaps) MUST NOT exceed the usable height. Otherwise the description is wrong: a validator reports the error `design-overflow`, and a renderer refuses it instead of cutting or shrinking it. The schema cannot check this, because it needs the paper.
4. **The table.** The heading of the columns has the height `headerHeight`; when it is absent it is derived: 7 mm if no title is vertical, else 26 mm; plus 4 mm if a column has `n`; plus 5 mm if the form has `groups`. Grouped headings are drawn on the top line of the heading, each over the columns from `from` to `to` (which MUST be consecutive and MUST NOT overlap another group); a column of no group takes the whole height. The title of a column is drawn centred in the width of the column, the number `n` centred under the title. A column that has `values` (a column of choices drawn as several boxes) has its title, if any, on a first line of one line height across the whole width of the column, closed by a rule; under that line stand the sub-columns, one for each value, of equal width, each with the label of its value (vertical when the column is `vertical`), in the rest of the height of the heading. The page holds the `perPage` lines of the form, blank lines included (§3.4, §6.4), each `rowHeight` high (6 mm by default), bordered by rules; the number of lines never comes from the height.
5. **The legend.** Each `legend` is drawn after the table or the body and before the `footer`, separated from what precedes by the gap, over the whole usable width: its optional `title` on a first line (bold, one line height), then the codes (`code` in bold, an en dash, the label in regular weight), one per line, filled by column (top to bottom, then the next column) in `columns` columns of equal width separated by twice the gap (4 mm). A **line height** is the font size times `style.lineHeight` (1.3), converted to mm. Each column holds as many codes as the longest column needs: the codes are shared as evenly as possible, the first columns taking the extra one; the height of the legend is its title line plus that number of lines. A legend that has no code to list (for `used`, no code of its table appears in the page) is **not drawn**: it takes no height and no gap. The overflow check (point 3) takes the **worst case**, a legend that lists every code of its table, so that no page overflows because of the codes it happens to use.
6. **The title and the notes.** The `title` of the form (in the language of the request) is the first thing on the page: one line of `style.titleSize` points (10, bold), `style.titleHeight` mm high (5), left-aligned. `notes` has the font size of the form and the line height above; its lines are the lines of the text split at each `\n`, with no automatic wrapping, so its height is the number of lines times the line height; a line that is wider than the usable width is a `design-overflow`.
7. **Type.** The font size is `style.fontSize` (7 pt by default) and the rule width `style.ruleWidth` (0.3 pt by default); a column or a block MAY override the font size with `fontSize`, and nothing else is overridden. The font family and the colours come from the settings of the form (Part 3 §4.1). The captions, titles and legends are in the font size of their block, never smaller than 4 pt.

8. **The page marker.** A form drawn from a design carries the marker `Page n / of`, where `n` and `of` are those of the sheet (§6.4), at the bottom right of the usable area, flush with its right and bottom edges, in 6 pt (not `style.fontSize`) and grey. It is outside the layout flow: it takes no height and is not part of the overflow check. The word is `Page` in every language. A template writes its own with `sheet.n` and `sheet.of` (§8.1).

The errors of this section are visible errors of the check (§11.1, step 9): `design-overflow`, and the shape errors of rule F12.

---

---

## 10. Rendering

The renderer reads the plan, writes the HTML (from the design of §9 or from the template of §8, with the same restricted template language and the same rules as Part 3 §5, a static or a client rendering giving the same HTML, Part 3 §10.2), then makes the PDF and its fields as Part 3 §8 and §11.3 say.

### 10.1 What is drawn

Everything on the form is in the plan: the renderer writes no value that the plan does not hold. A form that contains an amount is refused (rule F10). The fields of the PDF are drawn **plain**: no frame and no background of their own, so that the printed rules and the highlight of a cell to complete show through; the size of the text is the one of its block or column. A program that has no PDF engine shows the plan, the HTML preview with its input fields (visible and editable `<input>` elements, Annex A `field`) and the paper print (`@page`); that is the **planner** class of Part 0 §4.2.

### 10.2 Names of the PDF fields

Every cell of the plan has a field whose name is **derived**: `<form>__s<n>__r<m>__<slot>` for a cell of an entry (`s` the page of the form, `r` the line in the page from 1, blank lines included; `r1` for a `sheet`), `<form>__s<n>__c__<slot>` for a cell of `common` and `<form>__s<n>__t__<slot>` for a cell of `totals`. The characters are letters, digits, `_` and `-`, as for `field`. The name is stable, unique in the whole PDF whatever the number of forms and of pages (a form id and a slot id have no two `_` in a row, so the separators are unambiguous), and it stays unique when PDFs of several forms are merged: the fields of every page are kept. A group of choices is a group of radio boxes sharing the derived name of its slot.

### 10.3 Pages and papers

The PDF has one page for each `sheet` of the plan, in the order of `forms[]` and `documents[]`, and the size of each page is the `paper` of its form (§3.5). `documents` groups the forms in files (`one`, or `per-form`).

### 10.4 The plan attached to the PDF

By default the renderer **attaches the plan** to the PDF, as a file `oqf-plan.json`, and writes its hash in the properties of the PDF; an option turns this off. The PDF can then be replayed ("where does this `D1` come from?") and prepares other outputs. The plan holds nothing that the PDF does not already show: the dealer's name and reference, and the content of the forms.

There is **no summary page** of the cells to complete in the PDF: the list `todo` is in the plan and in the report, and an interface shows it. A PDF is not an official form of the supplier with an added page.

---

## 11. The check

A planner and a renderer offer the check; a document that fails it MUST NOT be presented as a result of this module. Steps 1 to 5 work on the plan alone (a browser included); steps 6 to 9 need the HTML and the PDF.

### 11.1 What is checked

1. **Order.** It matches its schema and the `tariff.id`, `version` and hashes of the package (rule F11), and passes Part 2 §4.
2. **Replay of the plan.** The plan is **recomputed** from `(order, package, request)`; its comparable form (§6.6) MUST equal that of the plan under check (rule F9). The check does not compare `planHash`. Each script is run twice and the two outputs MUST be equal.
3. **Replay of the origins.** Each `filled` cell is rebuilt from its `origin`: the `valueId` is the one of `result.properties` of the unit, the row of the table exists for that key, the expression of a `calc` origin, evaluated again in the scope of the unit (§3.3), gives the value (`inputs` is there for a person and is not compared), and the operations of a script are within its rights. The replay of a merged slot recomputes the cell of each unit over `entry.units` and applies again the `merge` of the slot.
4. **Coverage and conservation.** Every unit is served by at least one form or is listed in `unserved`; the sum of the `qty` of a form that has a `qty` slot equals the sum of the quantities of its units (no piece lost or doubled by a merge); every `follows` has a followed form.
5. **Signals.** The count of the `todo`, of the `unserved` and of the cells `empty` because of an `expr-null`. They are **signals**: they do not make the check fail.
6. **Pages.** The number of pages of the PDF is the number of `sheets`, and the size of each page is the `paper` of its form.
7. **Fields in the PDF.** The fields of the PDF are read: every cell of the plan has its field (derived name, §10.2) and its initial value; every tick box has the state of the plan; every `todo` is empty; no field is missing and none is left with no cell (apart from `free_fields`).
8. **Hashes and resources.** The files of `factory/` are those of the package manifest (rule F1), the libraries have their hashes, and nothing is loaded from outside (rule F2).
9. **Errors.** The count of the visible errors is zero: `onMiss: error`, a failed script, a rejected operation, a forbidden function, an unknown slot name.

### 11.2 The report

<!-- check: none reason="the report is informative, as the report of Part 3 §13.2: no schema" -->
```json
{
  "ok": true,
  "order": { "id": "D-2026-00417", "sha256": "0b03499fc87c53619f779db2ae7738325490b8decf7e2ce716b7d062dc41a218" },
  "package": { "tariff": { "id": "demo_windows", "version": "2026.1" }, "factory": { "id": "demo-windows-factory", "version": "1.0.0" } },
  "plan": { "sha256": "b3a94a6c0c1f8e4d17d9d2c71b6e5a0a45fd3b7d12e0e6a7b0a9d45c1b0e5f21", "replayed": true, "differences": [] },
  "origins": { "checked": 24, "mismatches": [] },
  "coverage": { "units": 4, "served": 4, "unserved": [], "lost": [], "quantities": { "mismatches": [] } },
  "signals": { "todo": [ { "form": "window-reno", "unit": "3", "slot": "glass", "reason": "table-miss" } ], "empty_expr_null": 0 },
  "scripts": [],
  "pages": { "count": 3, "sizes": ["297x210", "210x297", "210x297"], "mismatch": [] },
  "pdf": { "checked": true, "absent": [], "unmatched": [], "fields_expected": 98, "missing": [], "different": [], "orphans": [], "free_fields": 0 },
  "hashes": { "checked": 31, "bad": [] },
  "resources": { "remote": [], "rendered": true },
  "errors": [],
  "validation": { "violations": [], "warnings": [], "uncovered": [], "stale": [] },
  "violations": []
}
```

`resources.rendered` is `true` when the HTML of every document was loaded with the network cut; when it is `false`, the network was not checked by a rendering (the static rules of §12 still apply), and a program MUST say so beside the verdict.

`fields_expected` counts the fields of the cells of the plan and those of the blank lines. `pdf.checked` is `true` when a PDF was read; `pdf.absent` lists the documents of the plan that have no PDF, and `pdf.unmatched` the PDFs that are the PDF of no document. `coverage.lost` lists the units that no form serves and that `unserved` does not list (and an annex whose followed form is not in the plan). `validation` is the report of the static rules F1 to F14 on the package (the same as `oqf factory validate`: `violations`, `warnings`, and the `uncovered` and `stale` rows of the tables). `violations` gathers the failures that carry a rule number (and the absent or unmatched PDFs, with no rule), each with its place in the report, so that a program can list them without walking the report.

### 11.3 Verdict

The check **passes** (`ok` is `true`) when `plan.differences`, `origins.mismatches`, `coverage.quantities.mismatches`, `coverage.lost`, `scripts[].rejected`, `pages.mismatch`, `pdf.absent`, `pdf.unmatched`, `pdf.missing`, `pdf.different`, `pdf.orphans`, `hashes.bad`, `resources.remote`, `errors` and `validation.violations` are empty. `signals.todo` and `coverage.unserved` do **not** count in the verdict: they are **alerts for a person, not defects of the document**. A program SHOULD show the verdict and the list of signals side by side, and SHOULD fail with a non-zero exit code when `ok` is false.

---

## 12. Rules of the factory module

A package that carries `factory/` conforms to this part when the documents of `factory/` match their schemas (`factory-manifest`, `factory-mapping`, `factory-table`, `factory-design`, `factory-plan` and `factory-script-output`, in `schemas/0.4/`) and these rules hold. A validator MUST report a violation with the number of the rule. The rules of Part 1 §15 and of Part 3 §15 do not change.

| # | Rule |
|---|---|
| F1 | Every file of `factory/` is listed in `files` of the package manifest, with its hash; `modules` contains `factory`, and also `print` when `uses.print` is not empty; every path of `uses.print` is a file of `print/` (§2.2, §2.4) |
| F2 | No resource, library, style, font or script is addressed from outside the package: no `http:`, `https:`, `ftp:`, `file:` or protocol-relative address; a path contains no `..` and does not start with `/`; a renderer cuts the network while it renders, and a request that it blocks breaks this rule (§2.3, Part 3 §2.3) |
| F3 | The tariff document carries nothing for the workshop: no member `factory`, no member whose name begins with `x-factory` at the root (§1.2) |
| F4 | The manifest is valid: unique form ids, a known `layout`, exactly one of `template` and `design`, a known `entries.mode`, `perPage` present if and only if `layout` is `table`, `serves` present if and only if there is no `follows`, `follows` aims at an existing form and has no loop, at most one `dispatcher` and at most one `form` script for each form, `target.tariff` is the `tariff.id` of the package, the version of the tariff is in `target.versions`, `target.sha256`, when given, is the SHA-256 of `tariff.json`, and a slot of type `check` has a `check` source (§3, §4.2) |
| F5 | Every id of `serves.products` and `serves.ranges` exists in the tariff; every name of an expression (`when`, `expr`, `check`, `key` of a table) resolves in at least one product served, otherwise it is `null` at use (as Part 1 §8.4); every product of the tariff is served by at least one form **or** listed in `x-unserved` of the manifest (a warning, not a violation) (§3.3) |
| F6 | Every table cited exists; its key columns exist; every `column` asked exists; every key cell that is not `*` is the id of a value of a property served (a `stale` row is a violation); the values with no row are only reported (`uncovered`) (§5.2) |
| F7 | Every function of a template and every operation of a script has its right in the `rights` of its form or of its script, and these are in the `rights` of the module; `plan.route` is given to the dispatcher only; a form script has `plan.fill` only, on its own form (§3.6) |
| F8 | A script uses no forbidden global (§7.4; static analysis as far as it goes, controlled execution otherwise); every rejected operation and every failed script counts as an error (§7.3, §7.4) |
| F9 | The plan is a pure function of `(order, package, request)`: no script and no renderer reads the time, a random number, the machine or the network; the replay gives an equivalent plan, and the same program the same bytes (§6.6, §7.4) |
| F10 | No template, `mapping.json`, table, design or script contains an amount (a number followed by a currency symbol or code, as P1) or writes one in its output (as P9); no price function (§8.7); an `order` source reads only the paths of §4.2; the order given to a script or a template carries no amount (§7.2) |
| F11 | The order given to the module is for the tariff of the package: the same `tariff.id` and `tariff.version`, and the hashes of Part 2 §4: when the order carries `tariff.contentSha256` (Part 2 §2), it decides, and a different `tariff.sha256` is only information; otherwise `tariff.sha256`, when present, is the SHA-256 of `manifest.json`. Else the order is refused, not corrected |
| F12 | The line rule is written once: a template writes no number of lines per page and uses `rows`; a design has `columns` if and only if the form is a `table`, and `body` if and only if it is a `sheet`; a slot cited by a template or a design (`slot`, `tick`, `pick`) is declared in `mapping.json` of the form, with a type that fits, and a slot declared is used or carries `"unused": true` (a warning otherwise) (§3.4, §9.2) |
| F13 | No module changes the result of an evaluation (Part 0 §4.5): `factory/` is never read to compute a price, and the plan does not modify the order |
| F14 | Nothing is sent: no file of `factory/` declares a right, a function or a script that reaches the network, and no request leaves the machine while a renderer renders; the output is a file that a person keeps, prints or sends themselves (§2.3, §3.6, §7.4) |

The rules that a schema can check (F2 for `libs` and paths, F3, F4 in part, F12 for the design) have their wrong documents in the list of `schemas/0.4/check.mjs`. The conformance cases of the module are in `conformance/0.3/factory/`: `valid/` for conforming packages and `invalid/` for packages that break one rule each (`rule-F1-…`, and so on), as for the print suite (`conformance/0.2/print/`, completed by `conformance/0.3/print/`). Complete example packages, each with a `factory/` folder, are `examples/window/` and `examples/entrance-door/`.

---

## 13. Not in 0.4

Left for later versions, without being promised. The design leaves the doors open:

| Subject | In 0.4 | What is kept possible |
|---|---|---|
| **Sending** the order to the manufacturer's site | nothing is sent; there is no network right (§3.6, F14) | a sending would be an **output of the plan** driven by a person, never a right of a script. The name `send` is **reserved** in the manifest and is refused |
| **A manufacturer's own file format** | only the PDF is defined | the slots have stable names and types: a `writer` that takes the plan and a table from slot to column. The name `writers` is **reserved** and is refused; the plan alone as JSON is already a document |
| **A script for each element** (each product or option) | only `dispatcher` and `form` | the role `item` is **reserved** in `scripts` and is refused; the contract of §7 extends to it with the same `ops` |
| **Groups of alternative forms** | `serves` by product is the normal case; `when` refines | the member `group` of a form is **reserved** and is refused; with no group, **every** form that fits serves the unit |
| **A price on a form** (a total, a declared value) | forbidden (F10) | an origin `order-amount` that reads `items[].result`, already checked by Part 2 §4: a new right, to discuss |
| **Splitting a unit into several entries** (two leaves, two lines) | no operation `add-entry` | a two-level `entries`, or an operation `split`; nothing in the plan forces one entry for each unit (`entries[].units` is a list) |
| **The user chooses the line rule** at generation | fixed in the manifest, for each form | `entries.modes` and `request.entries.<form>`; the plan already records the request |
| **A strict mode** (an unserved unit blocks) | an unserved unit is an alert | `request.strict` |
| **Reading back a PDF** that a person retouched | the fields are read for the check only | the derived names are stable and the plan travels with the PDF (§10.4); a later tool could reload the values |
| **Several orders in one PDF** | one plan, one order | a list of plans, outside the format |
| **A summary page of the cells to complete** in the PDF | no (§10.4) | an optional separate rendering of the plan |
| **Markdown in a form**, other table formats than JSON (CSV, spreadsheet) | no Markdown (§9); the tables are JSON (a program converts a CSV, which is not in the package) | a text value of `notes` rendered by Markdown **alone**, with no template around it |

The function reference of the category *Form templates* is Annex A.

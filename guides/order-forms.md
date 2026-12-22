# Fill the supplier order forms

> Guide, not normative. The rules are in [Part 4, Factory](../spec/0.3/en/part-4-factory.md); the template functions are in the [function reference](../spec/0.3/en/annex-a-functions.md). Part 4 is a working draft of 0.3.

This guide is for a supplier, a dealer or a software publisher who must give a workshop **its own order forms** (a table of windows, a sheet for a door, a fitting sheet) filled from an order that already says everything. The dealer keeps the forms they know. The program writes in the boxes.

## 1. What you get

A package that carries a folder `factory/` (Part 4 §2) can make forms. The folder holds the forms, the tables of codes and, if needed, small scripts. Nothing in it is a price. Nothing is sent anywhere.

```
order + package + request ──▶ plan ──▶ HTML ──▶ PDF with fields ──▶ check
        (a pure function)    (what each box holds,        (an engine)      (the PDF says what
                              and where it comes from)                       the plan says)
```

The **plan** is a JSON document. It says which forms are needed, which lines each form has, what each box holds and where each value comes from. The PDF is drawn from the plan. The plan is attached to the PDF as `oqf-plan.json`.

The idea to keep: **a form helps the dealer, it does not decide.** What the order says is written in the box. What the plan cannot say stays empty, is highlighted in yellow and is listed as a cell to complete. The dealer corrects by hand. Every field is editable.

## 2. What you need

- Node 22 or later, and the repositories side by side: `spec` (the examples) and `tools` (the reader and the factory tool).
- `cd tools/factory && npm install` (once), and `cd tools/print && npm install`. The PDF is made by the chain of the print tool.
- Google Chrome or Chromium for the PDF (set `OQF_CHROME` if it is not found). Poppler (`pdftotext`) is used by the check when it is installed.

Gotenberg is an optional engine. This guide does not need it.

## 3. Make the forms of an example in three commands

The examples `spec/examples/window` and `spec/examples/entrance-door` carry a `factory/` folder and a ready order in `factory/examples/`. Run these from `tools/reader`:

```
node bin/oqf.js factory plan  ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --out /tmp/doors-plan.json
node bin/oqf.js factory pdf   ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --out /tmp/doors
node bin/oqf.js factory check ../../spec/examples/entrance-door ../../spec/examples/entrance-door/factory/examples/order-doors.json --pdf /tmp/doors/all.pdf
```

1. **`plan`** reads the order and the package and writes the plan. The cells to complete and the units that no form serves are written on the standard error: they are signals for a person.
2. **`pdf`** writes `all.html`, `all.pdf` and `plan.json` in `--out`. Add `--documents per-form` for one PDF for each form, `--locale fr` for French, `--no-plan` to leave the plan out of the PDF.
3. **`check`** replays the plan from the order and the package, reads the pages and the fields of the PDF, and ends with `check: OK`, or with the exit code 3 and the list of gaps.

`oqf factory validate <package>` checks the package alone against the rules F1 to F14 of Part 4 §12. The forms of the examples are in the [factory gallery](https://openquoteformat.org/factory/) of this site.

## 4. Read the plan and the verdict

The plan is in Part 4 §6. Three members tell you most of what you need.

| Member | What it says |
|---|---|
| `forms[].sheets[].entries[].cells` | one cell for each box: a `state` (`filled`, `empty` or `todo`), a `value` and an `origin` |
| `todo[]` | the flat list of the cells to complete, each with a reason (`table-miss`, `source-todo`, …) and a hint |
| `unserved[]` | the units that no form serves. They are never lost and never block |

Every `filled` cell has an **origin**: the order (`order`, `item`), a value chosen (`choice`), a row of a table (`table`), a calculation (`calc`), a total (`total`), a fixed text (`const`) or a script (`script`). Ask "where does this `D1` come from?" and the plan answers.

The check passes when nothing in the plan, the origins, the quantities, the pages, the fields of the PDF, the hashes and the visible errors differs from what it should (Part 4 §11.3). A cell to complete is **not** a failure: it is an alert for a person.

## 5. Write a form

Start from the closest example. A form is four things: an entry in the manifest, a mapping, an optional table, and a design (or a template).

```
factory/
  manifest.json
  tables/glass_code.json
  forms/window-reno/  mapping.json  design.json
  scripts/dispatch.js
```

List every file in `files` of the package manifest with its `sha256`, and add `"modules": ["factory"]` (Part 4 §2.2). A change to a form is a new version of the package.

### 5.1 The manifest: which units a form serves

A form **serves** products or ranges. The order chooses the form, not the user.

```json
{ "id": "window-reno", "label": { "en": "Windows, renovation order form" }, "layout": "table",
  "serves": { "products": ["pvc_2"] },
  "path": "forms/window-reno/", "design": "design.json", "mapping": "mapping.json",
  "entries": { "mode": "merge-identical", "perPage": 12, "blank": "fill" },
  "rights": ["forms.fill"] }
```

- `layout: table` is a table of lines. `perPage` says how many lines a page has, and `blank: fill` completes the last page with blank lines to fill in by hand. 13 distinct lines with `perPage: 12` give two pages.
- `layout: sheet` is one sheet for each entry.
- `merge-identical` merges units that show the same on the form into one line, with the quantities added. A cell to complete never equals a filled cell, and two cells to complete merge only when they wait for the same thing, so those units stay apart.
- The `merge` member of a slot says how its values combine when units merge: `identity` (the default: the values must be equal, or the units stay apart), `join` (the values are joined with a comma, for the mark), `sum` (the quantities add up), `first` (the first value is kept) and `ignore` (the slot is not compared, the first value is kept). See Part 4 §3.4 and §4.1.
- An **annex** carries `follows` instead of `serves`: it is a form for the units of another form for which `when` is true. See `door-glazing` in the example `entrance-door`.

### 5.2 The mapping: the slots

`mapping.json` names every box of the form, a **slot**, and says where its value comes from.

```json
{ "form": "door-glazing",
  "slots": {
    "ref": { "scope": "order", "type": "text", "from": { "order": "order.reference" } },
    "mark": { "scope": "entry", "type": "text", "from": { "item": "mark" } },
    "model_code": { "scope": "entry", "type": "text", "from": { "table": "model_code", "key": "model", "column": "code" }, "onMiss": "todo" },
    "glass_w": { "scope": "entry", "type": "number", "from": { "expr": "width - 400" } },
    "t_frosted": { "scope": "entry", "type": "check", "from": { "check": "privacy == 'frosted'" } },
    "glass_thick": { "scope": "entry", "type": "text", "from": { "todo": "Glass thickness to specify" } }
  } }
```

`scope` is `order` (a header, the same on every page), `entry` (one cell for each line or sheet) or `total`. The sources are `order`, `item`, `value`, `table`, `expr`, `check`, `const`, `todo`, `sum` and `count` (Part 4 §4.2). A `todo` source is a field to complete by hand: declare it in the mapping, and it is in the plan and in the list. An `order` source reads only the paths that Part 4 §4.2 lists (none is an amount), and a slot of type `check` has a `check` source.

### 5.3 A table of codes

A workshop has its own codes. A table turns the id of a value of the tariff into the code of the workshop.

```json
{ "type": "rows", "id": "glass_code",
  "columns": [ { "id": "glazing", "type": "text" }, { "id": "finish", "type": "text" }, { "id": "code", "type": "text" }, { "id": "label", "type": "text" } ],
  "key": ["glazing", "finish"],
  "rows": [ ["double", "clear", "D1", "Double glazing 4/16/4"], ["triple", "*", "T1", "Triple glazing"] ] }
```

The key is made of **ids**, never of labels. A key cell `*` means any value; the first row that fits wins. When a value has no row, the cell is `todo` (`onMiss`). `oqf factory validate` lists the values with no row (`uncovered`) and refuses a row whose value no longer exists (`stale`, rule F6).

### 5.4 The design

`design.json` describes the form in millimetres: a title, rows of blocks, the columns of a table, a legend of codes, a note. It fits most forms, and a person who does not write code can write it.

```json
{ "design": "0.3", "form": "window-reno",
  "title": { "en": "Order form, renovation windows" },
  "paper": { "size": "A4", "orientation": "landscape", "margin": "10mm" },
  "header": [ [ { "slot": "customer", "caption": "Customer", "w": 90, "h": 9 }, { "slot": "ref", "caption": "Reference", "w": 60, "h": 9 } ] ],
  "columns": [ { "slot": "mark", "n": 1, "title": "Mark", "w": 50 }, { "slot": "qty", "n": 2, "title": "Quantity", "w": 12, "vertical": true } ],
  "legend": [ { "codes": "glass_code", "title": "Glazing codes", "columns": 2 } ],
  "notes": { "en": "Fixed conditions text, plain text." } }
```

The widths and heights add up to the paper: a design that overflows is refused (`design-overflow`), not shrunk. The number of lines is in the manifest (`perPage`), never in the design. There is no Markdown in a form: a fixed text is plain text.

### 5.5 A template, for a very drawn form

A form drawn to the millimetre is a template, `main.liquid`, in the language of the print module. It reads the plan and writes the boxes with five functions. English names are official; French aliases exist.

| Function | French | Writes |
|---|---|---|
| `slot` | `zone` | a text field |
| `tick` | `coche` | a tick box, ticked when the plan says `true` |
| `pick` | `choix` | one box of a group of choices |
| `rows` | `lignes` | the lines of a table, blank lines included |
| `codes` | `codes` | the legend of the codes |

```liquid
{% pick slot: "hinge", value: "left",  label: "Left",  image: "images/hand-left.svg" %}
{% pick slot: "hinge", value: "right", label: "Right", image: "images/hand-right.svg" %}
{% tick slot: "t_frosted", label: "Frosted glass" %}
{% slot "glass_thick", w: 20 %}
```

A template computes nothing and tests nothing on the order: it draws the plan. A template with a price function is refused (rule F10).

### 5.6 A script, when a table cannot say it

A table or an expression says most of what a form needs. A script is for the rest: a value that depends on **other units** of the order, or on several properties in a way a table does not say, or a form that only a rule on several units can add. A script returns **operations** (`add-form`, `drop-form`, `set`, `todo`), never a plan.

```js
export default function dispatch(input) {
  const ops = [];
  for (const u of input.units) {
    if (u.product === "rs_box" && u.values.box_shape !== "round") {
      ops.push({ op: "add-form", form: "shutter-fit", units: [u.path], why: "the box is not round" });
    }
  }
  return { ops };
}
```

A script has no clock, no random number, no network and no file. The same input gives the same output. A script that fails leaves the declared plan as it was and makes the check fail. An operation outside the rights of the script is rejected and listed. The order it reads carries no amount (Part 4 §7.2).

## 6. The names of the PDF fields

Every cell has a field with a name that is derived, stable and unique in the whole PDF:

```
<form>__s<n>__r<m>__<slot>     a cell of a line (n the page of the form, m the line in the page, from 1)
<form>__s<n>__c__<slot>        a cell of the header
<form>__s<n>__t__<slot>        a cell of the totals
```

A group of choices is a group of radio boxes that share the name of the slot. The names stay unique when the PDFs of several forms are merged. A program that reads the values back, or fills the same fields from another system, can rely on them.

## 7. Limits of the examples and of this draft

Said plainly, so that nobody is surprised:

- **Code labels are English only.** In the example tables, the label of a code (`Double glazing 4/16/4`) has one language. A French form made from a design shows the French titles and captions, and the English labels of the legend. The door sheet of the example is a template written in English only, so its French version reads the same.
- **`uses.print` is optional.** A package needs no `print/` folder to make forms. The examples do not use `uses.print`. Use it only to share a font or a theme that `print/` already holds (Part 4 §2.4).
- **A form that only a dispatcher adds needs `when: "false"`.** Today a form must have a `serves` (Part 4 §3.3). To keep a form out of the normal selection, so that only the dispatcher adds it, write `"when": "false"`. The fitting sheet `shutter-fit` of the window example does it.
- **One unit, one entry.** Splitting a unit into several lines (a two-leaf door on two lines) is not offered. Nothing is sent, and a PDF that a person retouched is not read back (Part 4 §13).

Next: [print your tariff](print-your-tariff.md) for price lists and catalogues, or [implement a print renderer](implementing-a-print-renderer.md) if you make software.

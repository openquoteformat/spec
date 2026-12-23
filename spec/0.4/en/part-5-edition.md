# OpenQuote Format 0.4 — Part 5: Dealer edition (working draft)

Status: **working draft 0.4**. This file is normative, in English. Its French mirror is [part-5-edition.fr.md](../fr/part-5-edition.fr.md); where they differ, this file wins.

Part 5 is an **optional module**. It says how a dealer makes its own documents and its own catalogue from the tariff of a supplier: what it puts forward, what it prints, under which names, with whose logo and at which prices. A reader of Part 1 does not need it, ignores it, and stays conformant (Part 0 §4.5). The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

The module rests on one idea: **the dealer writes beside the tariff, never in it**. The package of the supplier stays as it was published; what the dealer decides is in a document of its own, the edition, which is applied again when the next version of the tariff comes.

Contents: 1 Scope and principles · 2 The two documents · 3 The edition · 4 Names · 5 Who signs · 6 The dealer settings file · 7 Options of a print model · 8 Giving a package · 9 Making the document · 10 The check · 11 A new version of the tariff · 12 Rules of the edition module · 13 Not in 0.4

---

## 1. Scope and principles

### 1.1 What this part defines

- the **edition**, the choices of one dealer for one tariff (§3), and the names it gives (§4);
- who signs a document, and the right to take the name of the supplier out of it (§5);
- the **dealer settings file**, the one file where a dealer keeps everything (§6);
- the **options** that a print model offers to its user (§7);
- the package that a dealer gives to somebody (§8);
- what a program does to make a document from an edition (§9), to check it (§10), and to follow the versions of the tariff (§11).

It does not define a screen, an editor, a page layout or a file format other than JSON.

### 1.2 Principles

1. **No price changes.** An edition never changes an evaluation (Part 1 §11) nor an amount of the tariff. It chooses which amounts are shown.
2. **An edition forbids nothing.** To withdraw a product or an option from what may be quoted, there are the restrictions (Part 1 §13.3). An element that a restriction hides is not printed, whatever the edition says.
3. **A purchase price is never shown.** No document and no given package holds a purchase price, a discount or a coefficient (§8, §9.3).
4. **One name everywhere.** A name given by the dealer is used in the catalogue, the configurator, the quote and the documents. Identifiers and orders keep those of the supplier (§4.3).
5. **Several languages from the start.** Every text that a dealer writes can have one value per language.
6. **A document says where it comes from.** The version of the tariff, its period, the date of printing and a reference are on every page (§9.4).
7. **Open, not locked.** The documents are plain JSON. What this part calls blocked, forbidden or locked binds a conforming program; it is not a technical protection.

### 1.3 Terms of this part

**edition** — the document of §3. **dealer settings file** — the document of §6. **mark** — an entry of `marks`: a target and its uses (§3.2). **signature** — whose name and logo a document bears (§5). **white label** — a signature without the supplier. **neutral document** — a document without the supplier and without the dealer. **network** — the brand under which several dealers work. **option of a model** — a choice that a print model offers to its user (§7); it is not an option of a product. **edition renderer** — a print renderer that implements this part (Part 0 §4.2). **given package** — a package with an edition inside, made by a dealer for somebody else (§8).

### 1.4 A small example

A dealer sells one shutter of a supplier under its own name, and prints its favourites at its sale prices:

```json
{ "oqf": "0.4",
  "tariff": { "id": "demo_shutters", "version": "2026.1" },
  "marks": [ { "target": { "product": "vr_alu37" }, "uses": ["favorite"] } ],
  "names": { "en": { "products.vr_alu37.label": "Comfort shutter 37" } },
  "identity": { "signature": "both" },
  "print": { "content": "favorites", "prices": "sale" } }
```

The tariff is not touched. An evaluation gives the same amounts with and without this file.

---

## 2. The two documents

| Document | Holds | Who reads it | Schema |
|---|---|---|---|
| Edition | the choices for **one** tariff | the dealer; whoever receives it in a given package (§8) | `schemas/0.4/edition.schema.json` |
| Dealer settings file | the company, the dealer conditions, the habits, and **all** the editions | the dealer only: it holds discounts | `schemas/0.4/dealer-settings.schema.json` |

Both are JSON in UTF-8 and carry `oqf`. A program MUST refuse a document whose `oqf` it does not accept, as a whole, and MUST NOT read part of it (Part 0 §5). It MUST keep the extension members (`x-…`) it does not know and write them back when it saves the document: another program may need them.

**Images.** An image of these documents (a logo) is written inside them, as a `data:` address in base64, of type PNG, JPEG, WebP or SVG. It is never a path nor an address of the network. A program that writes the file SHOULD reduce a large image first; 600 pixels wide is enough for a logo.

---

## 3. The edition

### 3.1 Members

| Member | Meaning | Required |
|---|---|---|
| `oqf` | `"0.4"` | yes |
| `tariff` | the tariff the edition is for: `id`; and `version`, `contentSha256` (Part 2 §2) and `products`, as they were when the dealer last looked at it (§11) | `id` yes |
| `marks` | what the dealer puts forward, prints or leaves out (§3.2) | no |
| `names` | the names given by the dealer (§4) | no |
| `identity` | who signs (§5) | no |
| `print` | the choices for the documents (§3.3) | no |
| `locked` | what a program no longer offers to change (§8.3) | no |
| `company` | the identity of the dealer (§6.1), **only** in a given package (§8) | no |

An edition has no member for a price, a discount or a coefficient, and a program MUST NOT add one, not even as an extension member (rule E2).

### 3.2 Marks

A **mark** has a `target` and its `uses`. The target has the shape and the meaning of the target of a restriction (Part 1 §13.3): products, an option of products, or a value of an option.

| Use | Meaning |
|---|---|
| `favorite` | shown first, or in a list of its own, by a program that lets people choose; printed when `print.content` is `favorites` |
| `print` | printed when `print.content` is `marked` |
| `omit` | left out of the documents, whatever `print.content` says |
| `x-…` | a use of one program; the others ignore it |

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "marks": [
    { "target": { "product": "vr_alu37" }, "uses": ["favorite", "print"] },
    { "target": { "range": "renovation" }, "uses": ["print"] },
    { "target": { "property": "operation", "value": ["solar"] }, "uses": ["omit"] } ] }
```

- `favorite` and `print` are independent: a product may be one without the other.
- A mark on a range reaches the products of the range and of the ranges below it.
- `favorite` and `print` on an option or a value do not choose products: they only order what a program shows. A document prints every option of a product it prints, except those with `omit`.
- **An option left out is named.** A document that leaves out an option or a value because of `omit` MUST say that other options exist and name them (rule E5). A price that is printed as "from", or a sentence about what a base price does not include (Part 3 §7.3.1), does not change because an option is left out.
- A target that names nothing in the tariff is not an error of the edition: the program keeps it and reports it (§11).

### 3.3 `print`

| Member | Meaning | Default |
|---|---|---|
| `model` | the id of a print model: one of the package (Part 3 §3.2), else one of the program | the default model of the program, made for editions |
| `language` | the language of the document, a locale tag among those of the tariff | the default language of the tariff |
| `content` | `all`, `favorites` (the products marked `favorite`) or `marked` (those marked `print`) | `all` |
| `prices` | `sale`, `list` or `none` (§9.3) | `sale` |
| `options` | the values of the options of the model, by id (§7) | those of the model |
| `texts` | per locale tag, the values of the options of type `text` and `paragraph` in that language. The text used is that of the language of the document or of one of its shorter forms (`fr` for `fr-BE`); else the value of `options`; else the first that the lookup list of Part 1 §2.3 gives | none |
| `colors` | `primary` and `secondary`, written `#rrggbb` in lower case (§9.5) | those of the model |

An option that the model does not have is kept and not used: the dealer may come back to another model. A document of which nothing is left to print is an error that the program shows, never an empty document.

The choice of some pages at the moment of printing ("1-3, 8") is a choice of that moment; it is not written in the edition.

---

## 4. Names

### 4.1 Shape

`names` maps a locale tag to texts by key. The keys are those of the translation catalogues (Part 1 §2.8): `tariff.label`, `ranges.<range>.label`, `products.<p>.label`, `products.<p>.properties.<id>.values.<value>.label` and the others.

```json
{ "oqf": "0.4", "tariff": { "id": "demo_shutters" },
  "names": { "en": { "tariff.label": "Comfort collection", "products.vr_alu37.label": "Comfort shutter 37" },
             "fr": { "products.vr_alu37.label": "Volet Confort 37" } } }
```

`names.<tag>` is thus the member `messages` of a catalogue, and it is checked like one: a key that does not follow the grammar is an error, a key that names nothing in the tariff gives a warning.

### 4.2 Which text is shown

For one key and one language, a program builds the lookup list of Part 1 §2.3 and applies it **to the names of the dealer first**, alone. If the dealer has a text for the key in any language, one of its texts is shown; only when it has none are the texts of the tariff and of its catalogues used.

This differs from a layer of catalogues (Part 1 §2.8), where a text of the supplier in the right language wins over a text of the dealer in another one. The reason: a product renamed in French and shown in German under the name of the supplier would say the opposite of what the dealer decided. A program SHOULD tell the dealer which names have no text in a language of its documents.

### 4.3 Where names are used

- A program that applies an edition MUST use its names everywhere a person reads them: listings, configurator, messages, quote, documents (rule E6).
- A name changes no identifier, no code, no expression, no amount. `p.label` reads the tariff only (Part 1 §8.4).
- An **order** and a **factory plan** carry the identifiers and the texts of the supplier (Parts 2 and 4). A program that applies an edition MUST evaluate without its names to write an order.
- The texts of certifications, performances and marks of conformity (Part 1 §4.5, §4.6) MUST NOT be renamed: a name of the dealer for one of these keys is refused with a message.

---

## 5. Who signs

### 5.1 The signature

`identity.signature` says whose name, logo and contact details a document bears:

| Value | Supplier | Dealer |
|---|---|---|
| `both` | shown | shown |
| `supplier` | shown | not shown |
| `dealer` (white label) | **not shown** | shown |
| `neutral` | **not shown** | not shown |

`both` is the value when `signature` is absent. When the supplier is shown, its logo is shown too if the model has one, else if the tariff has one: the first medium of `supplier.media` whose role is `icon` (Part 1 §2.4); an option of the model (§7) MAY hide the logo and keep the name.

### 5.2 The right to take the supplier out

`dealer` and `neutral` need a right. It is decided in this order, the first that answers wins:

1. the member `whiteLabel` of the dealer conditions of the layer `supplier` that are in force on the date of printing (Part 1 §13): the decision of the supplier for this dealer. When several such documents carry it, the last one given decides;
2. the member `supplier.whiteLabel` of the tariff (Part 1 §3): its decision for every dealer;
3. the **declaration** of the dealer, `identity.declaration`: `{ "date", "company" }`. It counts only when `company` is the name of the company that signs (§6.1), and not empty;
4. nothing: the right is **blocked**.

| `whiteLabel` | Right | Effect |
|---|---|---|
| absent, no declaration | blocked | `both` or `supplier` only, until the dealer declares the agreement of the supplier |
| absent, with a declaration | declared | the four values |
| `forbidden` | forbidden | `both` or `supplier` only, even with a declaration |
| `allowed` | allowed | the four values; `both` stays the starting point |
| `required` | required | `dealer` or `neutral` only |

- When the right does not allow the signature asked for, the program MUST use `both` (or `dealer` when the right is `required`), and MUST say so to the user (rule E3). When the edition asks for no signature, there is nothing to say: `both` applies, or `dealer` when the right is `required`. It never refuses to open the edition for that reason, and never makes the change in silence.
- A program MUST NOT write a declaration by itself, nor present it as already made: a person ticks it, and the program records the date.
- A conditions document whose layer is not `supplier` MUST NOT carry `whiteLabel`: nobody grants this right to oneself.
- The declaration is a statement of the dealer, not a proof. This specification gives no opinion on the contract between a supplier and its dealer, nor on the duties of whoever sells a product under its own name; for some products the law gives the seller the duties of the manufacturer.

The cases of `conformance/0.4/signature.json` cover this table.

### 5.3 What a document without the supplier does not show

With `dealer` or `neutral`, a document MUST NOT show the name, the logo, the address, the telephone number, the mail and web addresses of the supplier (`supplier` of the tariff), neither in its pages nor in its title, its properties or its file name. Certifications and marks of conformity that name the supplier are the exception: a program MUST NOT remove them in silence; it keeps them and says so, or leaves out the whole table where they are and says so.

With `neutral`, the name, the logo and the contact details of the dealer and of its network are not shown either.

The check of §10.2 looks for what remains.

### 5.4 The network

`identity.network` is the brand under which the dealer works: `name`, `logo` (one of the two at least) and `show` (a boolean, `true` when absent). With `both` or `dealer`, a shown network takes the place of the logo of the dealer: its logo and its name come first, then the name and the contact details of the dealer. The supplier is shown or not as §5.1 says. With `supplier` and `neutral` the network is not shown.

The network is in the edition and not in the company: a network gives it to its dealers with its colours, locked (§8.3), and each dealer keeps its own company.

---

## 6. The dealer settings file

A dealer has **one** file for all its tariffs. It holds discounts: it is private, and a program MUST say so where it lets the user save it.

```json
{ "oqf": "0.4",
  "company": { "name": "Northern Shutters", "address": "12 Workshop Street\nAB1 2CD Exampleton",
               "phone": "+44 20 7946 0000", "legal": [ { "label": "Company number", "value": "00000000" } ] },
  "conditions": { "demo": [ { "oqf": "0.4", "layer": "dealer", "supplier": "demo",
                              "codes": { "*": { "discounts": ["40", "5"], "coefficient": "2.1" } } } ] },
  "defaults": { "identity": { "signature": "both" }, "print": { "prices": "sale" } },
  "editions": { "demo_shutters": { "oqf": "0.4", "tariff": { "id": "demo_shutters" } } } }
```

| Member | Meaning |
|---|---|
| `company` | the dealer (§6.1) |
| `conditions` | per supplier id, a list of conditions documents, applied as layers (Part 1 §13.4) |
| `defaults` | `identity` and `print` for a tariff opened for the first time. A declaration is never taken from `defaults`: it is made tariff by tariff |
| `editions` | per tariff id, its edition. The key MUST be the `tariff.id` of the edition |

### 6.1 `company`

| Member | Meaning | Required |
|---|---|---|
| `name` | the name of the company | yes |
| `activity` | what it does, a label (Part 1 §2.3) | no |
| `address` | the postal address, with line feeds | no |
| `phone`, `email`, `website` | contact | no |
| `legal` | what the law asks to print: a list of `{ "label"?, "value" }` (registration number, VAT number, legal form); `label` is a label (Part 1 §2.3), `value` is a text | no |
| `logo` | the logo (§2) | no |

A program that opens documents for its user MAY give the company, the conditions and the edition to an edition renderer instead of a file. The rules of this part hold in the same way.

### 6.2 Where the file is kept

This is the affair of the program: a folder chosen by the user, the storage of a browser, an account. A program that keeps it in a place that can be erased, such as the storage of a browser, SHOULD offer to save it as a file.

---

## 7. Options of a print model

A print model (Part 3 §3.2) MAY declare what its user can change, like variables. A program builds its form from the declaration: a new option needs no change of the program. The declaration is in the `settings.json` of the model (Part 3 §4.1), in three more members:

| Member | Meaning |
|---|---|
| `options` | the list of the options |
| `optionGroups` | the headings under which they are shown: `[{ "id", "label" }]` |
| `presets` | starting points: `[{ "id", "label", "help"?, "values" }]` |

```json
{ "options": [
    { "id": "contents", "type": "boolean", "label": "Table of contents", "default": true, "group": "content" },
    { "id": "density", "type": "choice", "label": { "en": "Density", "fr": "Densité" }, "default": "normal",
      "values": [ { "id": "normal", "label": "Normal" }, { "id": "compact", "label": "Compact" } ] },
    { "id": "watermark", "type": "text", "label": "Watermark", "example": "Internal use",
      "visibleWhen": { "density": ["normal"] } } ],
  "optionGroups": [ { "id": "content", "label": "Content" } ],
  "presets": [ { "id": "counter", "label": "For the counter", "values": { "density": "compact", "contents": false } } ] }
```

| Member of an option | Meaning | Required |
|---|---|---|
| `id` | an identifier; a template reads the value as `options.<id>` | yes |
| `type` | `boolean`, `choice`, `text` (one line) or `paragraph` | yes |
| `label`, `help`, `example` | labels (Part 1 §2.3) | `label` yes |
| `default` | the value when the edition gives none; empty when absent for a text | yes for `boolean` and `choice` |
| `values` | the choices, `[{ "id", "label" }]` | for `choice` |
| `group` | the id of an entry of `optionGroups` | no |
| `visibleWhen` | the option is used only when every option named has one of the values listed | no |

- An option that `visibleWhen` makes useless has its default value, whatever the edition says; the value of the edition is kept.
- A value that the declaration does not allow is not used, the default is, and the program says so.
- `default` MUST be allowed by the declaration; `visibleWhen`, `group` and `presets` MUST name what exists; a loop in `visibleWhen` is an error.
- A preset only gives values: applying one changes neither the marks, the names, the company nor the texts of the dealer.
- `options` never gives an amount, and a text of the dealer is written as text, never as HTML or as a template (rule E10).

---

## 8. Giving a package

### 8.1 Two copies

A dealer may keep a package with everything it has, or give one to a customer, a branch or a contractor. The two are not the same (a package given without an edition is only a package, and this part says nothing of it, except that it holds no conditions either):

| | Full copy, for oneself | Given package |
|---|---|---|
| Tariff, media, translations | yes | yes |
| `print/`, `factory/` | yes | as the dealer chooses |
| Edition | yes | yes |
| Dealer conditions, supplier agreements | beside the package, never in it | **never** |

A program SHOULD offer the given package first, and MUST NOT put conditions, agreements, a purchase price or a dealer settings file in a package (rule E7).

### 8.2 The module `edition`

The edition of a package is the file `edition/edition.json`, alone in its folder. The dealer that makes the package writes its manifest again:

- `modules` lists `edition`, and `files` lists `edition/edition.json` with its hash, as for every module (Part 0 §4.5);
- the modules that were taken out are out of `modules` and of `files`;
- `oqf`, `tariff` and the files that compute (`tariff.json` and its `include`) do not change; only a manifest of `0.1`, which has no `modules`, becomes one of `0.2`. An order made with a given package therefore passes at the supplier by its `contentSha256` (Part 2 §2), which a program MUST write in an order made from a given package.

The module `edition` in the manifest is what tells a package made by a dealer from the one the supplier published. A reader of 0.3 prices a given package whose manifest and tariff are of 0.3 or earlier, since it ignores a module it does not know (Part 1 §1.1); the schema of the manifest of 0.3, which a validator uses, does not know the name.

In a given package the edition MAY carry `company`, and its `tariff.id` MUST be that of the package. A program that opens a given package MUST NOT replace the company of its user by the one of the package: the company of the user signs, and that of the edition only when the user has none. A declaration found in the edition counts, as in §5.2, only when it names the company that signs.

A given package still holds the tariff, with the name of the supplier and its list prices, even when the signature is `dealer` or `neutral`. A program MUST say so before it makes a package with one of these signatures. To give a document without the supplier, one gives the document.

### 8.3 Locked choices

`locked` lists what a program no longer offers to change: `marks`, `names`, `company`, `identity`, `identity.signature`, `identity.network`, `print`, `print.model`, `print.language`, `print.content`, `print.prices`, `print.colors`, `print.texts`, `print.options`, or one option, `print.options.<id>`. A program shows how many choices are locked. It is a courtesy between people who work together, not a protection (§1.2, principle 7).

**A network and its branches.** To give its look to its branches, a network makes a package whose edition has `identity.network`, `print.colors` and what it wants to fix, lists them in `locked`, and carries neither `company` nor `identity.declaration`. Each branch opens it with its own settings file: its company, its conditions, its declaration.

---

## 9. Making the document

### 9.1 From the edition to the page

An edition renderer applies Part 3 with these differences:

1. the products are those that `print.content` gives, in the order of the tariff, without what `omit` or a restriction leaves out;
2. the labels are those of §4.2;
3. the templates receive the variables of §9.2;
4. the amounts are those of §9.3.

Without an edition, the document is that of Part 3, unchanged: list prices, and the supplier alone. An edition that has only `oqf` and `tariff` takes the default values of §3.3 and §5.1: the sale prices, and both names.

A program that is given an edition it cannot apply in full (a model or an option it does not have, a type it does not know) MUST say what it does not apply. It MUST NOT print a document that shows the supplier when the edition asks otherwise with the right to do so. A model of the supplier may write its own name, its logo and a list of products in its templates: it ignores the edition for these, and the program says which.

### 9.2 What a template receives

Beside the variables of Part 3 §5.5:

| Variable | Content |
|---|---|
| `options` | the value of each option of the model (§7), in the language of the document |
| `brand` | what the signature gives: `supplier` and `dealer` (booleans: shown or not), `network` (`{ name, logo }` or nothing), `name` and `logo` of the one who signs first: the network when it is shown, else the dealer when it is shown, else the supplier; empty for a neutral document |
| `company` | the company (§6.1), or nothing when it is not shown |
| `source` | what §9.4 asks for: `version`, `validFrom`, `validTo`, `printed`, `reference` |

`tariff.supplier` is empty when the supplier is not shown: a template that writes it directly shows nothing rather than a name that should not be there. The variable `logo` and the images of the supplier in the tariff (`supplier.media`) are empty too. A name written in the text of a template, of a page or of a footer cannot be taken out this way: the check of §10.2 finds it, and the model is corrected.

### 9.3 Which prices

| `print.prices` | Amounts |
|---|---|
| `sale` | the sale prices of the dealer: `sale`, `saleUnitTotal` and `saleTotal` of Part 1 §13, computed line by line from its conditions |
| `list` | the amounts of the tariff, as in Part 3 |
| `none` | no amount at all, and no element that would hold one |

- The purchase price, the discounts and the coefficients MUST be dropped as soon as the sale price is known. They MUST NOT be in the document, in an attribute, in a script, in a comment nor in the properties of the file (rule E2).
- With `sale` and no conditions for the supplier, the program MUST NOT present the list prices as sale prices: it prints them only after it has said that they are list prices, and the document says it too.
- The document root carries `data-oqf-prices="sale"` or `"list"`. The amounts are marked as Part 3 §7.2 says, `data-amount` being the amount printed. A base price (Part 3 §7.3.1) is the sum of the `sale` of the same lines.
- **A charge to the dealer is not for the customer.** An option that has a price and `lineVisibility: "dealer"` (Part 1 §9.5) gives a purchase price and no sale price. With `sale` and with `none` it is left out, and the program says which ones. It MUST NOT be printed as included: the customer would read a promise.
- **A price written in words is a list price.** A sentence made from a price form (Part 3 §7.6: "46.00 € per m²") MUST NOT be printed with `sale`, unless its amount has been computed as a sale price; the document says that the price depends on the dimensions or on the choices. A percentage of another line MAY be printed only if the same factor applies to both lines.
- **An amount that no reader gave** (a `manual`, `cell` or `price_text`: Part 3 §7.4 and §7.5) is an amount of the supplier. With `sale` and with `none` it is left out, and the program says which ones.
- With `sale`, the smallest price of `from` and `minimum` (Part 3 §7.3.1) is the smallest **sale** total: the article that gives it may not be the one with the smallest list total.
- A document with `sale` whose title says that its prices are those of the supplier (a "public price list", for instance) misleads its reader: the program SHOULD warn when the title comes from the tariff.

**A table shared by several products.** A document MAY print once an option table that several products share. When an amount of it is the smallest price of an article (Part 3 §7.3.1) and is not the same for all these products, the text MUST say that it is the smallest of the group ("depending on the product, from 210.00 €") and MUST NOT say that it is the price of the article. `data-product` and `data-input` name the product that gives it. The document says to which products the table applies.

### 9.4 What every page says

Every page MUST bear the version of the tariff, its period when it has one, the date of printing and a **reference**: the first eight characters of the `contentSha256` of the tariff (Part 2 §2). The cover, if any, bears them too. No option and no signature takes them out (rule E4). When `tariff.version` contains the name of the supplier and the supplier is not shown, the reference alone stands for it.

A document cannot know that a later tariff exists: its date and its period are what tells its reader.

### 9.5 Colours

A dealer chooses two colours; the model computes the others (backgrounds, lines, text on a colour). Whatever the two colours are, a renderer MUST keep a contrast of at least 4.5 to 1 between a text and its background (WCAG 2.2, criterion 1.4.3), by changing the colour of the text or of the background, and SHOULD say that it did. The colours are given to the style as the variables `--oqf-brand-primary` and `--oqf-brand-secondary`.

### 9.6 Isolation

A document made from an edition holds texts and images from two sources that did not write the program. It follows Part 3 §2.3 and Part 0 §8. When a program shows or prints it in a frame of a web page:

- the frame is sandboxed, and its content security policy is at least `default-src 'none'`, with what the styles, the images and the fonts written in the document need;
- the sandbox MAY have `allow-same-origin` and `allow-modals` (to print from the page). It MUST NOT have `allow-scripts` together with `allow-same-origin`: the document could then take its own sandbox away;
- a model that needs a script is refused with a message in such a frame, never printed incomplete.

### 9.7 Other outputs

A program MAY also write the document in the format of a word processor. It is made from the same source as the pages, with the same amounts, names and signature, and the rules of §5.3, §9.3 and §9.4 hold for it. The file can be edited, so the check of §10 is that of the document it was made from, not of the file.

---

## 10. The check

### 10.1 Amounts

The check of Part 3 §13 applies. With `data-oqf-prices="sale"` it is given the conditions of the dealer, and compares each `data-amount` with the sale price that a reader gives. The conditions are not written in the report, nor is a purchase price. Items 1 to 8 of Part 3 §13.1 are done on the whole document, before the user chooses some pages.

### 10.2 What remains of a name

When the supplier is not shown, the check looks for its name, its address, its telephone number, its mail and web addresses, and the other names that the user gives (a brand, an acronym), without regard to case and accents, in the text of the document, its title, its properties and its file name. When the document is neutral it also looks for those of the dealer and of the network. Each one found is listed in `names_left` of the report: `[{ "text", "count" }]`, and the program shows them before printing.

A name in a picture is not found: a program SHOULD remind the user to look at the pictures.

### 10.3 Verdict

`ok` also needs `names_left` to be empty. A program MAY let the user print all the same, after it has shown what is wrong; it MUST NOT say that the document passed.

---

## 11. A new version of the tariff

When a program opens a tariff whose `version` or `contentSha256` is not that of the edition, it applies the edition as it is and tells the user:

- that the tariff changed, from which version to which;
- the products that are new since `tariff.products` and that no mark names;
- the marks and the names whose target no longer exists. They are kept until the user removes them: a product may come back;
- that the documents already printed are out of date.

Only the members of `tariff` that the edition has are compared: with `id` alone, there is nothing to say, and the program writes the others at the first opening. Without `products`, it does not say which products are new. Otherwise it writes the new `version`, `contentSha256` and `products` in the edition only once the user has seen this.

An edition MAY be applied to a tariff of `0.1`, `0.2` or `0.3`. Nothing of the tariff has to be converted.

---

## 12. Rules of the edition module

A program that finds a violation reports it with the number of the rule.

| # | Rule |
|---|---|
| E1 | An edition changes no evaluation and no amount of the tariff (§1.2) |
| E2 | No purchase price, discount or coefficient in an edition, in a document or in a given package (§3.1, §8.1, §9.3) |
| E3 | The supplier is taken out only with the right of §5.2; a declaration names a company and has a date; a signature that was not used is said |
| E4 | The version, the period, the date of printing and the reference are on every page, but for a version that names a supplier who is not shown (§9.4) |
| E5 | An option left out of a document is named in it (§3.2) |
| E6 | The names are used everywhere a person reads them, and nowhere an order or a plan is written; they are under a locale tag, with the keys of Part 1 §2.8 (§4) |
| E7 | A given package lists the module `edition` and its file, and holds no conditions, no agreement and no settings file (§8) |
| E8 | The edition of a package names the tariff of that package; a target is well formed (§3.2, §8.2). A target that names nothing is reported, not refused |
| E9 | The documents match their schemas and a later version is refused as a whole; the extension members are written back; a logo is in the file (§2) |
| E10 | Nothing is loaded from the network, a text of the dealer is never read as code, and a frame never has both `allow-scripts` and `allow-same-origin` (§7, §9.6) |
| E11 | An amount shown for a group of products is said to be that of the group (§9.3) |
| E12 | A document without the supplier leaves none of its names, or its check fails (§5.3, §10.2) |

The fixtures are in `conformance/0.4/`: `editions/` and `settings/` (documents that are valid or refused), `signature.json` (§5.2), `names.json` (§4.2) and `packages/` (§8).

---

## 13. Not in 0.4

Left for later versions: pages of the dealer inserted between those of the supplier, and pages of the supplier moved or replaced; a white label decided range by range, or with a date of end other than that of the conditions; a declaration signed by the supplier; marks shared by several tariffs; an edition for a customer of the dealer; the merge of two editions; prices with VAT in a document of the dealer; a visual editor of models.

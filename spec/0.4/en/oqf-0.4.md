# OpenQuote Format 0.4 — Part 1: Core (working draft)

Status: **working draft 0.4**. This file is normative, in English. It is Part 1 of the specification; Part 0 ([part-0-foundations.md](part-0-foundations.md)) gives the references, the terms and the conformance classes, Part 2 ([part-2-order.md](part-2-order.md)) the order, and Part 3 ([part-3-print.md](part-3-print.md)) the optional print module. Part 4 ([part-4-factory.md](part-4-factory.md)) is the optional factory module.

The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

OpenQuote Format describes **configurable products and their prices**: what can be chosen, what can be manufactured, what it costs. It does not describe screens: how choices are shown (lists, tiles, 3D) is left to each program. A program that reads tariffs is called a **reader**.

The format was designed for **made-to-measure products**: windows, doors, shutters, blinds, awnings, pergolas, gates, garage doors. Such a product has several dimensions, many options that depend on one another, exclude one another or are refused beyond a limit, and a price computed from all of them. The format gives each of these a place: number properties and grids with several axes (§5.3, §7.1), conditions on values and combinations of values (§5.1, §10.1), and price lines (§9).

Nothing in the format is specific to these products, so it can describe other configurable products: a product is a set of properties, rules, prices and contained products, whatever it is. The vocabulary of a trade (what a property means, which elements a product type has) is published separately, in **profiles**.

Contents: 1 Documents · 2 Common definitions (2.7 language and country codes, 2.8 translation catalogues, 2.9 message labels) · 3 Tariff document (3.1 markets) · 4 Products and blocks · 5 Properties · 6 Components (products in products) · 7 Tables · 8 Expressions · 9 Pricing · 10 Rules and messages · 11 Evaluation · 12 Result · 13 Dealer conditions (13.1 supplier agreements, 13.2 their date) · 14 Conformance cases · 15 Validation · 16 Not in 0.4

---

## 1. Documents

| Document | Purpose | Schema |
|---|---|---|
| Tariff document | Products, options, rules, tables, prices | `schemas/0.4/tariff.schema.json` |
| Result | What a reader returns for one configuration | `schemas/0.4/result.schema.json` |
| Priced result | A result after dealer conditions, their restrictions and supplier agreements (§13) | `schemas/0.4/priced-result.schema.json` |
| Conformance cases | Inputs and expected results shipped with a tariff | `schemas/0.4/cases.schema.json` |
| Dealer conditions | Discounts and coefficients, kept outside the tariff | `schemas/0.4/conditions.schema.json` |
| Supplier agreement | Advantages on the purchase price (a promotion, a net price, a franco), kept outside the tariff | `schemas/0.4/agreement.schema.json` |

All documents are JSON, UTF-8, without byte order mark.

### 1.1 Package

A tariff is distributed as a **package**: a directory, or a ZIP archive of that directory with extension `.oqf`.

```
manifest.json            required
tariff.json              required, the root tariff document
tariff/*.json            optional, parts included by the root document
conformance/*.json       optional, conformance cases
translations/*.json      optional, translation catalogues declared by tariff.translations (§2.8)
media/**                 optional, images and documents
print/**                 optional, the print module (Part 3)
factory/**               optional, the factory module (Part 4)
edition/**               optional, the edition of a dealer (Part 5)
```

`manifest.json` MUST contain `oqf` (specification version), `tariff.id`, `tariff.version`, and `files`: an array of `{ "path", "sha256" }` for every other file of the package, the translation catalogues included (§2.8). A reader MUST reject a package when a listed hash does not match. A hash is written in hexadecimal and is compared without regard to case. `tariff.id` and `tariff.version` of the manifest MUST be those of `tariff.json`; a reader MUST reject the package otherwise. A path in `include`, in `files` or in an archive MUST be relative, MUST NOT contain `..` or `\`, MUST NOT start with `/` or with a drive letter; a reader MUST reject the package otherwise. A reader MUST refuse a manifest whose `oqf` it does not accept (Part 0 §5).

What never changes for a published `tariff.version` is **what computes**: `tariff.json` and the files of its `include`; a correction of them is a new version. The files of `print/` and `factory/`, the media and the translation catalogues MAY change without a new version (Part 2 §2, `tariff.contentSha256`).

**Files that are not listed.** In a package whose manifest has `"oqf": "0.3"` or `"0.4"`, a reader MUST reject the package when it has a file other than `manifest.json` that `files` does not list. In `0.1` and `0.2` such a file only gives a warning, but it is never read: an `include`, a declared translation catalogue or a conformance file that is not listed is not used, and a tariff that needs it is rejected. The files that an operating system adds are the exception, in every version: a file or folder whose name starts with `.`, `Thumbs.db` and `desktop.ini`; they are never read and do not make a package invalid. A symbolic link in a package makes it invalid, in every version (Part 0 §8).

`manifest.json` MAY contain `modules`: an array of the names of the optional modules the package carries, each at most once. The names defined are `print` (Part 3), `factory` (Part 4) and `edition` (Part 5; Part 0 §4.5). A package that has a folder `print/` MUST list `print`, and a package that lists `print` MUST have `print/manifest.json` (Part 3 §2); likewise a package that has a folder `factory/` MUST list `factory`, and a package that lists `factory` MUST have `factory/manifest.json` (Part 4); and a package that has a folder `edition/` MUST list `edition`, and a package that lists `edition` MUST have `edition/edition.json` (Part 5 §8). A reader MUST NOT refuse a package because it lists a module, or carries the files of a module, that the reader does not implement: it ignores them (Part 0 §4.2). The files of a module are files of the package like the others: they are listed in `files` with their hash and are checked like the others. These rules on `modules` hold for a manifest of `0.2` or later with `print`, and of `0.3` or later with `factory`. Those on `edition` hold for a program that implements Part 5, for a manifest of `0.2` or later: a reader of an earlier version ignores this module.

A reader MUST read a package given as a directory, and MUST also accept a single tariff document outside a package (useful for small tariffs and tests). Reading the ZIP form is optional (Part 0 §4.2).

### 1.2 Includes

The root document MAY contain `"include": ["tariff/a.json", …]`. Each included file is a JSON object that MAY contain `products`, `blocks`, `tables` (objects, merged by key) and `ranges`, `discountCodes` (arrays, appended in order). The same key defined twice is an error: the package is rejected. `basketLines` and `basketRules` (§9.9) are written in the root document only. Included files MUST NOT contain `include`. An included file MAY carry `x-` members; they are ignored (Part 0 §4.4).

---

## 2. Common definitions

### 2.1 Identifiers

An **identifier** matches `^[a-z][a-z0-9_]{0,63}$`. Products, blocks, tables, table columns, properties, computed values, constants, measures, components, groups, lines, rules and data keys are named by identifiers. The words `true false null if then else match in and or not parent row quantity position index measure performance market item` are reserved and MUST NOT be used as identifiers. The names of functions (`min`, `count`, …) are not reserved: a name followed by `(` is a call, any other use of a name is a property, a computed value or a constant. A pattern `^…$` matches only when the whole string matches it (a final line feed is not allowed).

A **key** matches `^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$`. Tariff ids, supplier ids, range ids, discount codes, profile names and conformance case ids are keys: they are never used as names in expressions. `tariff.version` is a non-empty string of at most 32 characters.

A **value id** (a value of a choice) is any non-empty string of at most 128 characters; it is compared as text.

A **semantic code** is a sequence of segments separated by dots, such as `dimension.width` or `installation.built-in` (see the profiles). A segment contains lower-case letters, digits and hyphens, never an underscore; the first segment starts with a letter. A semantic code has at most 128 characters; it matches `^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$`. Semantic codes never appear in expressions.

### 2.2 Numbers

Numbers are **decimal**. A reader MUST NOT use binary floating point to compute them.

- A **decimal string** matches `^-?(0|[1-9][0-9]*)(\.[0-9]+)?$`.
- Money amounts in tables and in results are decimal strings.
- Elsewhere a number MAY be written as a JSON number with at most 15 significant digits, with or without an exponent (`1e3`, `1.5e-7`); a reader converts it through its shortest decimal form, whose value is the exact decimal the number denotes (`0.1` is one tenth, `1e21` is 10²¹).

Addition, subtraction and multiplication are exact. Division is rounded **half-up to 12 decimal places** (a tie goes away from zero); division by zero gives `null`.

The **canonical text** of a number has no exponent, no trailing zero in the fraction, no trailing decimal point, and `0` for zero (`12.50` → `12.5`, `-0` → `0`).

### 2.3 Labels

A **label** is either a string, or an object keyed by language tag (§2.7) whose values are a string or `{ "simple": string, "technical": string }` (either may be missing).

- `technical` is the trade wording; `simple` is the wording for an end customer.
- A string alone counts as `technical` in the default language of the tariff (`tariff.defaultLanguage`): a tariff written in one language writes every text as a plain string (§2.7).
- To display a label in language L (a locale tag: the language of the input, §11.1, else the default language of the tariff), a reader builds a **lookup list** and takes the first entry of it that has a text:
  1. L itself;
  2. L with its last subtag removed, again and again, until one subtag is left (`fr-Latn-BE`, `fr-Latn`, `fr`); a single-character subtag left at the end goes too (RFC 4647, section 3.4, lookup);
  3. the default language of the tariff, then the same truncations of it;
  4. the first language of `tariff.languages`, in the order of the list, for which the label has a text;
  5. the language of the label whose tag is the smallest in Unicode code point order, the tags being compared in lower case.

  Tags are compared without regard to case. At each step the entry of a tag is the text a catalogue gives for it (§2.8), else the text of the label itself. The order of the members of a JSON object is not significant (RFC 8259). An entry "has a text" when it holds the wording asked for or the other one; the wording is chosen as before (the requested audience first, `technical` for a trade wording, else the other).
- Where this specification produces a text from a label (message `text`, line `label`, `p.label`), it uses the `technical` wording, else the `simple` one. `p.label` is read in the default language, from the label of the tariff only (§8.4): no expression depends on the language of the display or on a catalogue.

A **message label** is a label whose text can read the item it is about: the `message` of a rule, `orderCode`, the `unavailable` text of a price form (§9.2) and the `message` of a market restriction (§3.1). Its texts MAY contain arguments, `{path}` and the ICU forms of §2.9. Every other label is a plain text: a `{` in it stands for itself.

### 2.4 Media

`media` is an array of `{ "path", "role"?, "fallback"?, "label"? }`. `path` is relative to the package root (`media/led.jpg`): it MUST NOT start with `/` and MUST NOT contain `..`. `role` is `photo`, `icon`, `drawing`, `document` or `model`. Media never change a calculation.

A medium of role `model` is a 3D model in glTF (`.glb` or `.gltf`; a validator SHOULD warn about another extension). It MAY carry `fallback`, the path of an image, under the same rules as `path`: a program that cannot show the model shows the image. The model and the image are two ways to show the same thing, and a program that knows neither ignores the medium. A value's icon (`role` `icon`) can therefore be an image, or a 3D model with a fallback image:

```json
"media": [ { "path": "media/lock.glb", "role": "model", "fallback": "media/lock.png", "label": "Multipoint lock" } ]
```

### 2.5 Units

Units are UN/ECE Recommendation 20 codes, two or three capital letters or digits (`MMT` millimetre, `MTR` metre, `MTK` square metre, `C62` piece, `KGM` kilogram). Lengths are in millimetres unless a property says otherwise.

### 2.6 Descriptions

A **description** is a text longer than a label, which explains an item to a person. A range, a product, a group, a property, a value of a choice, a component and a line MAY carry a `description`. A description never changes a calculation and is not copied into a result: a program asks the tariff for it (the reference reader offers `describe`).

A description is a **text** or a set of **variants**.

- A **text** is a string, or an object keyed by BCP 47 language tag whose values are strings. It has the shape of a label (§2.3) without the `simple` and `technical` wordings: the audience is chosen with the variants, below. In the object, every key is a language tag (§2.7).
- A set of **variants** is an object that has the member `default`. Its members are named by identifiers (§2.1); the value of each is a text, `false` or `null`. These names are RECOMMENDED: `simple` (the end customer), `detailed` (the trade, the technical detail), `factory` (manufacturing) and `supplier` (the supplier's own wording). Other names are allowed.

A text is the shorthand of `{ "default": <text> }`. The two shapes are told apart by the member `default`: an object that has it is a set of variants, an object that has not is a text. No language tag is `default` (a tag is two or three lower-case letters, possibly followed by a script and a country, §2.7), and a variant named like a language (`fr`) is only possible next to `default`.

To produce the description of variant V in language L, a reader proceeds in this order:

1. A description that is a text is the answer, whatever V is.
2. In a set of variants, when the member V is a text, that text is the answer. When it is `false`, there is **no description** for V: `false` means "none, on purpose", and there is no fallback. When it is absent or `null`, the member `default` is taken in its place and read by the same steps (a `default` that is `false` or `null` gives no description).
3. A text that is an object is taken in language L as a label is (§2.3, with the same lookup list), and the texts of the catalogues are those of §2.8: the key of the default variant is `<item>.description`, that of another variant `<item>.description.<variant>`.

### 2.7 Language, country and locale codes

A text is written in a **language**; a sales rule belongs to a **country**. The two are independent, and each kind of code is written one way only.

| Code | Designates | Standard | Case | Examples |
|---|---|---|---|---|
| language | a language only | ISO 639-1, two letters (ISO 639-2/3, three letters, only when the language has no two-letter code, such as `fil`) | lower case | `fr`, `nl`, `de`, `en` |
| country | a country only | ISO 3166-1 alpha-2 | UPPER CASE | `BE`, `FR`, `CH`, `GB`, `CA` |
| script (optional) | a writing system | ISO 15924, four letters | Titlecase | `Hant`, `Latn` |
| locale tag | a language **as used in** a country | BCP 47 (RFC 5646), restricted as below | language lower case, script Titlecase, country UPPER CASE, joined by hyphens | `fr-BE`, `nl-BE`, `de-CH`, `fr-CA`, `zh-Hant-TW` |

**Reading rule.** Lower case is a language, upper case is a country. A tag with both is a language as used in that country: `fr-BE` is French as written in Belgium, `fr-CH` French as written in Switzerland. A **market** (§3.1) is always a country code alone (`BE`): it is where the product is sold, not how it is written. A text is never keyed by a country alone: `BE` cannot key a text, because a country may have several languages (Belgium has `nl-BE`, `fr-BE` and `de-BE`). The grammar of a **locale tag** is `<language>[-<Script>][-<COUNTRY>]`, that is `^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2})?$`; the language is in ISO 639-1 and the country in ISO 3166-1 alpha-2 (the codes that are assigned, not the reserved ones). No other subtag of BCP 47 (variant, extension, private use) is allowed.

**Where they are used.** A locale tag is the key of a text in a label (§2.3) or a description (§2.6), `tariff.defaultLanguage`, an item of `tariff.languages`, a key of `tariff.translations`, the `language` of a catalogue (§2.8) and the `language` of an input (§11.1). A country code is an item of `tariff.markets`, `tariff.defaultMarket`, `only` and `except` of a market restriction (§3.1), the `market` of an input and of a result, the text compared with `market` in an expression and the `country` of a postal address (Part 2 §2).

**What is refused, and why.**

| Written | Refused because |
|---|---|
| `fr_BE` | the separator is a hyphen, never an underscore (`fr-BE`) |
| `FR-be`, `Fr`, `fr-be`, `FR` as a language | wrong case: language lower case, country upper case (`fr-BE`, `fr`) |
| `be` as a market | a country is upper case (`BE`); `be` is the language Belarusian |
| `BEL`, `056` as a market | alpha-3 and numeric codes are not used: ISO 3166-1 alpha-2 only (`BE`) |
| `EU` | not a country: it is a reserved code, not an assigned alpha-2 code; list the member countries |
| `UK` | not an ISO 3166-1 code: the United Kingdom is `GB` |
| `419`, `fr-419` | a numeric region (UN M.49) is not a country: write the countries |
| `xx`, `fr-XX`, `XK` | not assigned in ISO 639-1 or ISO 3166-1 (`XK`, Kosovo, is user-assigned, not an officially assigned code) |
| `fra` | the language has a two-letter code: `fr` |
| `de-1996`, `x-private` | a variant or private-use subtag is not part of 0.3 |

A validator checks the form of every code of this kind and its membership in the two lists (a validator MAY ship the lists; the reference reader does). The comparison of tags is case-insensitive when a reader looks a text up (§2.3), but **a document MUST write the canonical case**.

**One language or several.** A tariff written in one language sets `tariff.defaultLanguage` (`"fr"`, or `"fr-BE"` for a text written for Belgium) and writes every text as a plain string; `languages`, object keys and catalogues are not needed. A plain string is always in the default language. A multilingual tariff lists in `tariff.languages` every language it is delivered in, the default one included, and gives the texts of the others inline (objects keyed by tag) or in catalogues (§2.8) declared by `tariff.translations`; each language other than the default one MUST have at least one text, inline or in a declared catalogue.

```json
{ "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "fr" },
  "products": { "store": { "label": "Store banne" } } }
```

```json
{ "tariff": { "id": "t", "version": "1", "currency": "EUR", "defaultLanguage": "fr",
              "languages": ["fr", "fr-BE", "nl-BE"],
              "translations": { "fr-BE": "translations/fr-BE.json", "nl-BE": "translations/nl-BE.json" } },
  "products": { "store": { "label": { "fr": "Store banne" } } } }
```

**Example of the lookup.** The tariff is written in `fr` (default language) and a label has texts in `fr` and `nl-BE`. A request in `fr-CH` finds nothing in `fr-CH`, takes `fr` (truncation) and gives the French text. A request in `nl-BE` gives the Dutch text; a request in `nl` finds nothing in `nl`, nothing in the default language truncations beyond `fr`, so it gives the French text (step 3 of §2.3). A request in `fr-BE` when the catalogue `fr-BE` has the text gives that text, and the same request for another text of the same tariff falls back to `fr`.

**Language and market are independent.** With the language `nl-BE` and the market `BE` a Belgian customer reads Flemish wording and gets the rules of Belgium (the eco-contribution of Belgium, the options sold there). With `fr-BE` and `BE` the rules are the same and the words are Belgian French (`châssis` where `fr` says `fenêtre`). With `fr-BE` and the market `FR` a French order is read in Belgian wording. The language changes only texts; the market changes only what is available and what a line reads (§3.1).

### 2.8 Translation catalogues

A **catalogue** holds the texts of one locale (a language, or a language as used in a country), outside the tariff document. Several catalogues, in layers, give each country, each distributor or each dealer its own words, without touching the tariff; the model is that of the translation components of large frameworks: one catalogue per locale, keys, a fallback chain, and messages with arguments (§2.9).

**File.** A catalogue is a JSON document `translations/<tag>.json`:

```json
{ "oqf": "0.4", "language": "fr-BE", "review": "machine",
  "messages": { "products.window.label": "Châssis PVC", "products.window.description": "…" } }
```

`language` is a locale tag (§2.7); the file name is `<tag>.json` with the same tag, which is also the key under which `tariff.translations` declares it (`"fr-BE": "translations/fr-BE.json"`). `messages` maps a **key** to a text. `review` is optional: `machine` says that the texts were produced by a machine and not yet checked by a person, `human` that they were; a program MAY show it. A catalogue MAY be written for the default language itself: it then holds texts the document does not need to carry (long descriptions, which keeps `tariff.json` light), or the words of a country (`fr-BE` when the default language is `fr`). Extension members `x-…` are ignored.

**Declaration and loading.** `tariff.translations` maps each locale tag to the path of its file (relative, no `..`, no leading `/`, as a media path). A reader loads exactly the declared files and does not scan the directory: a file of `translations/` that is not declared is not read and gives a warning; a declared file that does not exist is an error. The files of a package are listed in `manifest.json` with their hash, as any file (§1.1): a catalogue of the package is part of the package, and a corrected catalogue is a new `tariff.version` (§1.1). A document given without a package (a reader that cannot read its files) loads no catalogue and says so in a warning.

**Keys.** A key is a stable path to a text. It mirrors the structure of the tariff document and names things by their ids, never by an index in an array. A segment that is an id of the document is written as it is; a segment that may contain a dot (a value id, a range id, a discount code, the key of a table row) is escaped, `~` being `~0` and `.` being `~1`.

| Key | Text |
|---|---|
| `tariff.label` | the label of the tariff |
| `discountCodes.<code>.label` | the label of a discount code |
| `ranges.<range>.label`, `.description` | a range (range ids are unique in the tree) |
| `supplier.certifications.<id>.label`, `ranges.<range>.certifications.<id>.label` | a static certification |
| `products.<p>.label`, `.description`, `.orderCode` | a product |
| `products.<p>.groups.<id>.label`, `.description` | a group |
| `products.<p>.properties.<id>.label`, `.description` | a property |
| `products.<p>.properties.<id>.values.<value>.label`, `.description` | a value of a choice |
| `products.<p>.components.<id>.label`, `.description` | a component |
| `products.<p>.lines.<id>.label`, `.description` | a line |
| `products.<p>.rules.<id>.message` | the message of a rule |
| `products.<p>.measures.<id>.label` | a measure |
| `products.<p>.performances.<id>.label`, `.description` | a performance |
| `products.<p>.certifications.<id>.label` | a certification |
| `….properties.<id>.price.unavailable`, `….values.<value>.price.unavailable`, `….lines.<id>.price.unavailable` | the text of `unavailable` of a price form |
| `….markets.message` | the message of a market restriction (on a product, a range, a value, a line, a component) |
| `tables.<table>.rows.<row key>.<column>` | the label column of a table that a `valuesFrom` reads (the key column gives the row) |
| `basketLines.<id>.label`, `.description`, `.price.unavailable` | a basket line (§9.9) |
| `basketRules.<id>.message` | the message of a basket rule (§9.9) |
| `blocks.<b>.…` | the same members as a product, except `label`, `description`, `orderCode`; a block's texts have the block's key |

The text of an item defined in a block has the key of the block (`blocks.win_common.properties.opening.label`), not of each product that uses it: one translation serves every product. A component with `positions` has the key of the base id. The wording of a label is a suffix: `<key>` and `<key>.technical` are the trade wording, `<key>.simple` the wording for an end customer. A description has `<item>.description` for its default variant and `<item>.description.<variant>` for another one (`default` is not a suffix). Not translatable: ids, codes, `supplier.name`, units, `unitText`, `standard`, `reference`, `level`, the labels of `media`, expressions and texts inside `visual`.

**Which text wins.** For each tag of the lookup list (§2.3) a catalogue entry for that tag wins over the inline text of the same tag; the texts of a catalogue follow the same fallback chain, so a `fr-BE` catalogue need only hold what differs from `fr`. A catalogue gives texts and nothing else: it does not add a property, does not change a `false` variant of a description (§2.6) and changes no amount, no rule, no id, no order of anything. `p.label` and expressions never read a catalogue (§2.3).

**Layers.** The catalogues of the package come first. A program MAY supply more layers at evaluation time, such as those of a country distributor, then of a dealer: the later layer wins over the earlier one for the same tag and key. A layer has the shape of a catalogue file and is checked like one, but it is not declared and not part of the package: it changes no hash. The reference reader receives the layers as `loadTariff(path, { catalogues })` or `evaluate(tariff, input, { catalogues })`.

**Validation.** A validator reports: an error for a catalogue that is not an object of the shape above, whose `language` is not a locale tag or differs from the file name or from the tag it is declared under, whose message is not a text, whose key does not follow the grammar above (an index, a wrong root, a wrong member) or is a message label that is not valid (§2.9); a warning for a key that follows the grammar but names no text of the tariff (the item does not exist); an error for a language of `tariff.languages` with no text; for each declared language, an information line of coverage (texts written, texts that fall back). A reader SHOULD offer the list of the translatable texts of a tariff with their text for a locale, and the list of those that have no text for it: `oqf i18n extract <tariff> --locale <tag>` and `oqf i18n missing <tariff> --locale <tag>`.

### 2.9 Message labels

A message label (§2.3) is read in one of two ways, told apart by the text itself.

**Placeholders.** A text without a typed argument (below) has placeholders only: `{`, a path of §8.4 and `}`, with no space inside (`{width}`, `{operation.code}`). It is resolved in the scope of the item at the time the message is produced. A number is replaced by its canonical text (§2.2), `null` by an empty text, a boolean by `true` or `false`, a text by itself. A `{` that does not start a placeholder, and any `}` outside a placeholder, stand for themselves; there is no escape and no quoting, an apostrophe is an apostrophe (with `n` equal to 1.5, `x{{n}}y` gives `x{1.5}y`, and `{ n }` and `{n+1}` are not placeholders). A name that does not resolve is a validation error (§15 rule 3).

**ICU MessageFormat.** A text that has at least one typed argument, `{path, type…}`, is an ICU MessageFormat text, the whole of it. The subset:

| Form | Meaning |
|---|---|
| `{path}` | the canonical text, as above; spaces inside the braces are allowed (`{ path }`) |
| `{path, number}` | the number in the format of the locale of the text (grouping, decimal mark); `{path, number, integer}` rounds to an integer, `{path, number, percent}` multiplies by 100 and adds `%`; a value that is not a number gives an empty text |
| `{path, plural, =0 {…} one {…} other {…}}` | chooses by the number: first an exact branch `=N`, then the plural category of the locale of the text (`zero one two few many other`, CLDR); `other` is required; `#` in a branch is the number (minus the `offset:n` if given), formatted for the locale; a value that is not a number gives `other` with an empty `#` |
| `{path, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}` | the same with the ordinal categories |
| `{path, select, red {…} other {…}}` | chooses by the text of the value (case-sensitive); `other` is required |

Apostrophe quoting follows ICU: `''` is an apostrophe; an apostrophe before `{` or `}` (or `#` in a plural) quotes up to the next apostrophe, so `'{'` is a brace; any other apostrophe is itself. `{`…`}` inside a branch may nest another argument. A syntax error (a missing `other`, an unbalanced brace, an unknown type) is a validation error (§15 rule 3).

The **locale of a text** is the tag under which the text was found (§2.3): the plural rules and the number formats are those of that locale, so a French text read for a `fr-BE` request has French plural rules (0 is `one`). A reader uses the plural rules of CLDR (`Intl.PluralRules` in JavaScript, or the ICU library of its language). **Why two readings.** The first drafts of 0.1 defined `{path}` with no escape; keeping that reading for every text without a typed argument keeps those texts valid and unchanged, while a text that uses `plural`, `select` or `number` is a full ICU text. A text that has a typed argument is read entirely as ICU: in it `{{n}}` is an error and an apostrophe before a brace quotes. 

**What is not formatted.** Amounts, quantities and dates in a result are raw: decimal strings and numbers (§2.2, §12). Formatting them for display (currency symbol, date format) is the job of the program, with the locale of its user; only the argument `{path, number}` of a message label formats a number, with the locale of the text.

---

## 3. Tariff document

```json
{
  "oqf": "0.4",
  "tariff": {
    "id": "acme_outdoor", "version": "2026.2", "label": "ACME Outdoor 2026",
    "validFrom": "2026-03-01", "validTo": "2027-02-28",
    "currency": "EUR", "defaultLanguage": "en", "languages": ["en", "de"],
    "translations": { "de": "translations/de.json" },
    "markets": ["DE", "FR"], "defaultMarket": "DE",
    "rounding": { "step": "0.01", "mode": "half-up" },
    "defaultDiscountCode": "std"
  },
  "supplier": { "id": "acme", "name": "ACME Outdoor" },
  "discountCodes": [ { "id": "std", "label": "Standard" } ],
  "ranges": [ { "id": "pergolas", "label": "Pergolas", "products": ["bioclim_px"] } ],
  "products": { "bioclim_px": { } },
  "blocks": { },
  "tables": { }
}
```

- `oqf`, `tariff.id`, `tariff.version`, `tariff.currency` (ISO 4217), `tariff.defaultLanguage`, `supplier` and `products` are required.
- `supplier`: `id` and `name` are required; `address`, `phone`, `email`, `website` (strings), `media` and `certifications` (§4.6) are optional, and so is `whiteLabel` (`forbidden`, `allowed` or `required`): whether a dealer may take the name of the supplier out of its own documents (Part 5 §5.2). It has no effect on an evaluation.
- A discount code has `id` (required) and `label`; discount code ids MUST be unique. A range has `id` and `label` (required); range ids MUST be unique in the whole tree.
- `defaultLanguage` and the items of `languages` are locale tags (§2.7), `languages` is absent for a tariff written in one language, and when present it lists every language the tariff is delivered in and includes the default one. `translations` maps a locale tag to the catalogue of the package that holds its texts (§2.8). `markets` lists the countries where the tariff is sold (ISO 3166-1 alpha-2, §2.7); `defaultMarket`, one of them, is the market of an evaluation whose input names none; `marketMode` (`hide`, `block` or `warn`, default `block`) is the effect of a market restriction that does not choose one (§3.1).
- `validFrom`, `validTo` are dates of the calendar, written `YYYY-MM-DD` (ISO 8601); both days are included, and `validFrom` MUST NOT be after `validTo`. The version that applies is the one valid on the **supplier order date**, the date on which the supplier registers the order (Part 2 §3).
- `rounding` defaults to step `0.01`, mode `half-up`. `step` is a decimal string greater than 0. Modes: `half-up`, `half-even`, `up`, `down` (see `round` in §8.6). Amounts in results are written with as many decimals as `rounding.step` is written with (`"0.01"` → 2, `"0.10"` → 2, `"1"` → 0).
- `basketLines` and `basketRules` (optional, root document only) define charges and rules that concern several items of a quote or of an order at once (§9.9).
- `discountCodes` lists the categories a dealer maps to discounts. Every price line carries one (§9.4).
- `ranges` is a tree for browsing: `{ id, label, description?, media?, certifications?, display?, products?: [product ids], ranges?: [ranges] }`. Everything is a range: the tree has no named levels, and what a trade calls a family, a category or a collection is a range inside a range, to any depth. A range contains **either** products **or** ranges, never both non-empty (§15 rule 11). `description` is a description (§2.6), `certifications` are those of the range (§4.6). `display` is an optional hint to the program that shows the range, a word of lower-case letters, digits and hyphens; `list`, `images` and `grid` are RECOMMENDED, a reader MAY ignore the hint and MAY support other words. The tree has no effect on calculation. A product MAY appear in no range (a product sold only inside another one).

### 3.1 Markets

A **market** is a country (§2.7) where products are sold. It carries the rules of that country: which eco-contribution is due, which marks apply, which options are sold there. It is not a language: `language` says how the texts are written (§2.3), `market` says what is sold (§2.7).

**The market of an evaluation.** The input has an optional `market` (§11.1): a country code, or `null` for no market. When the input does not have the member, the market is `tariff.defaultMarket`, else none (`null`). The market is echoed in the result as `market`, when there is one (§12). An input whose market is not a country code (§2.7) is not evaluated, as for the other malformed members of §11.1. Every instance of a component is evaluated in the market of its parent.

**Reading the market.** `market` is a reserved word (§2.1): in an expression it is the text of the market (`'BE'`) or `null`. It is a constant of the evaluation, readable everywhere an expression is: `when`, `allowedWhen`, `visibleWhen`, rules, prices, performances, certifications, eco lines; it is not a property and not an order-stage property (§5.6), and `parent.market` is the same value. `when: "market == 'FR'"` makes the French eco-contribution a line of that market only. A text compared with `market` that is not a country code is reported by a validator as a warning.

**Availability, without an expression.** A range, a product, a component, a value of a choice and a line MAY carry `"markets"`:

```json
{ "id": "frosted", "label": "Frosted", "markets": { "except": ["BE"], "mode": "hide" } }
{ "id": "acoustic", "markets": { "only": ["FR"], "mode": "warn", "message": "Needs a derogation outside France." } }
```

- exactly one of `only` (the countries where the item is available) and `except` (the countries where it is not): a non-empty list of country codes, each also in `tariff.markets` when that list is given;
- `mode` is the effect when the market of the evaluation is not allowed: `hide`, `block` or `warn`; absent, it is the one of the parent, else `tariff.marketMode`, else `block`;
- `message` is an optional message label (§2.3), translatable (key `….markets.message`, §2.8), used by the messages below.

**Effects.** With a market (not `null`) that the restriction does not allow:

| Mode | Value of a choice | Line | Component | Product, and the ranges that hold it |
|---|---|---|---|---|
| `hide` | not in `allowed`, as with `allowedWhen` false; an explicit input for it is listed in `rejected` | not produced | no instance, `count` is 0, no `component-count` message | not listed for that market; an item of it is `blocked` with the built-in message `not-sold-in-market` and carries `"hidden": true` |
| `block` | allowed; when selected, the built-in message `not-sold-in-market` (error) | produced; the same message | instances kept; the same message | listed with `available: false`; the item has the message `not-sold-in-market`, so it is `blocked` |
| `warn` | allowed and orderable; when selected, the built-in message `market-warning` (warning) | produced; the same warning | instances kept; the same warning | listed and orderable; the item has the message `market-warning` |

The message has the `message` of the restriction when it has one, else a text of the reader; its `on` is the property, line or component.

**One message per component.** A component restricted with `block` or `warn` produces ONE message, however many instances it has and whatever its positions (§6): the message is not repeated per instance or per position. Its `on` is the id of the component as written in the tariff (the base id of a component with positions), and it carries `instances`, the list of the instances it concerns: for a component with positions, the expanded ids (§6) of the positions that have at least one instance, in the declared order of the positions (`["side_left", "side_right", "side_front"]`); for any other component, the ranks of its instances, from 1 (`[1, 2, 3]`). A component with no instance has no message. `instances` is present only on the messages of components. In the message label `message`, the placeholder `{positions}` is the text of those positions in declared order, separated by `, ` (`left, right, front`), and the empty text for a component without positions. When the restriction has no `message`, the default text of the reader is the label of the component, followed by its positions in parentheses when it has some, a colon and the effect: `Side screen (left, right, front): not sold in BE` (`block`), `Side screen (left, right, front): requires a derogation in BE` (`warn`). A market that is not in `tariff.markets` restricts every product with the mode of the tariff: the tariff is not sold there. **With no market** (`null`) every restriction is ignored, there is no message, and the result does not say that a market was applied: the result is market-agnostic.

**Inheritance.** A restriction applies downward: a range's to the products it holds and to its sub-ranges, a product's to its values, lines and components. A product held by several ranges is restricted by them only when every one of them restricts it (it is reachable through the others); then the loosest mode among them applies; the restriction of the product itself always applies besides. (A market restriction of a range limits one way of access to a product, so another way keeps it open; a restriction of the dealer conditions, §13.3, is about the products the range holds, so one range is enough.) An item cannot widen what its parent excludes: an `only` that lists a country its parent excludes is a validation error; an `except` only narrows. A child may choose a stricter mode than its parent (`hide` is stricter than `block`, which is stricter than `warn`) and not a looser one: a looser `mode` is a validation error, and a child with no `mode` takes that of its parent. When several restrictions apply to an item, the strictest mode wins.

**Listing.** A reader SHOULD be able to list the ranges and products available for a market: those restricted with `hide` are left out, those with `block` or `warn` are listed with their mode (the reference reader: `oqf list <tariff> --market BE`). The restrictions of the dealer conditions (§13.3) apply to the listing in the same way.

---

## 4. Products and blocks

A **product** is anything that can be configured and priced. A **block** is a reusable bundle of definitions shared by several products (typically all the products of a range).

```json
{
  "label": { "en": { "simple": "Roller shutter for an existing window", "technical": "Renovation roller shutter alu 37" } },
  "description": { "default": "Renovation roller shutter.", "simple": "A shutter that fits on your existing window." },
  "profile": "roller-shutter",
  "use": ["vr_common"],
  "constants": { "max_width": 3100, "colors": ["white", "grey"] },
  "measures": { "weight": { "unit": "KGM", "value": "area * 4.5" } },
  "performances": { "wind_class": { "standard": "EN 13659", "value": "if width > 3000 then '2' else '3'" } },
  "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 13659" } ],
  "discountCode": "vr",
  "groups": [ { "id": "operation", "label": "Operation" } ],
  "steps": [ { "id": "choose_operation", "label": "Operation", "groups": ["operation"] } ],
  "properties": [ ],
  "computed": [ ],
  "components": [ ],
  "rules": [ ],
  "lines": [ ],
  "orderCode": "VR-{width}x{height}",
  "visual": { "type": "shutter/roller", "width": "width" }
}
```

A block has the same members except `label`, `description`, `profile` and `orderCode`. A group has `id` (required), `label` and `description` (§2.6). `steps` is the entry path of the product (§5.7). A product SHOULD have a `label`; `description` is a description (§2.6); `measures` are described in §4.4, `performances` in §4.5, `certifications` in §4.6 and `visual` in §12.1.

### 4.1 Effective definition

The **effective definition** of a product is built by taking, in order, each block named in `use` (a block's own `use` first, recursively), then the product itself:

- `groups`, `properties`, `computed`, `components`, `rules`, `lines` are concatenated in that order;
- `constants` are merged; a later definition replaces an earlier one with the same name;
- `measures` and `performances` are merged by id in the same way;
- `certifications` are merged by certification id: a later definition replaces an earlier one with the same id and keeps its place, the others are added at the end;
- `visual` is built member by member (§12.1);
- `discountCode`: the product's, else the last block that defines one.

A block reached several times (through different `use` chains, or twice in one `use` list) is taken once, at the first position at which it is reached.

`use` chains MUST NOT be circular. After merging, the identifiers of properties, computed values, constants and components MUST be unique together (a component with `positions` counts for its own id and for each expanded id, §6); line ids MUST be unique, and MUST differ from the ids of the properties (the line of a property has the id of the property, §9.1); rule ids MUST be unique; group ids MUST be unique.

### 4.2 Constants

`constants` maps an identifier to a JSON scalar (number, string, boolean, null) or to an array of scalars (a **list**, usable only on the right of `in`: any other use is a validation error, §15 rule 3). A number is written as a JSON number, never as a text: `"price_per_m2": 71.67`, not `"price_per_m2": "71.67"`. The text `"71.67"` is a text, there is no implicit conversion (§8.3), and every calculation that uses it gives `null`. Constants are how products of one range differ while sharing a block: bounds, allowed colours, technical data.

### 4.3 Computed values

`computed` is an array of `{ "id", "expr", "label"?, "semantic"? }`. A computed value is a named expression. Its value at any moment is the value of its expression at that moment (a macro, with no state of its own). Computed values MUST NOT depend on themselves, directly or through other computed values.

### 4.4 Measures

A **measure** is a quantity of the configured item that is not a price: a weight, an area, a volume, a number of pieces. `measures` maps an identifier to `{ "unit", "value", "label"? }`:

```json
"measures": {
  "weight": { "unit": "KGM", "label": "Weight",
              "value": "lookup(glass_kg, glass, kg_m2) * width * height / 1000000 + frame_kg" }
}
```

- `unit` is required: a UN/ECE Recommendation 20 code (§2.5). A measure id MUST have the same unit everywhere in the tariff (§15 rule 11): `weight` is always `KGM`.
- `value` is required: an expression (§8) whose value is the measure of **one unit of the item itself**, its components left out. It reads properties, computed values and constants, and MAY read the instances of its components as a line does (`c.<name>` and the aggregates of §8.6, §6). It MUST NOT read a measure (`measure.<id>`), directly or through computed values, nor an order-stage property (§5.6): the measures add up their instances themselves. A value that is not a number is `null`.
- `label` is a label (§2.3).

**Evaluation.** The measures of an item are computed after its components and before its messages and lines (§11.2 step 4), so that rules, lines, `orderCode` and `visual` can read them, and message placeholders too, with `measure.<id>` (§8.4). A line in the `rate` form (§9.2) prices a measure; the eco-contribution per kilogram is the usual example (§9.7).

**Totals.** For an item and a measure id, the **value** is the own value of the item (0 when the item does not define that id) plus the **total** of the same id of each instance of each of its components; the **total** is the value × `quantity` (§8.4). Numbers are exact and not rounded (§2.2). An item that does not define the measure but whose instances do has it with its own value 0. If a value is `null`, the value and the total of the item are `null`, and so are those of its parents. `measure.<id>` reads the **value** (an expression multiplies by `quantity` when it needs the total). A measure can be read only in an item that defines it (§8.4): to read the weight of the whole in a parent that adds nothing of its own, the parent defines `"value": "0"`.

The result lists them in `measures` (§12). A block MAY define measures.

### 4.5 Performances

A **performance** is a characteristic of the configured product that the supplier states: a thermal transmittance, a solar factor, an acoustic insulation, a classification, a load. It is a parameter of the product that a program shows apart from the options (a performance panel, a comparison) and that travels with the configured item. `performances` maps an identifier to `{ "value", "unit"?, "unitText"?, "standard"?, "label"?, "description"? }`:

```json
"performances": {
  "uw":       { "label": "Thermal transmittance Uw", "unitText": "W/(m²·K)", "standard": "EN ISO 10077-1",
                "value": "grid(uw_by_size, glazing, width)" },
  "acoustic": { "label": "Acoustic insulation Rw+Ctr", "unit": "2N", "standard": "EN ISO 10140",
                "value": "match glazing { 'double' => 32; 'acoustic' => 40 }" },
  "aev":      { "label": "Air, water, wind classification", "standard": "EN 12207, EN 12208, EN 12210",
                "value": "'A*4 E*7B V*A2'" }
}
```

- `value` is required: an expression (§8). It reads the properties, computed values and constants of the item, its measures (`measure.<id>`, §4.4) and the tables, and MAY read the instances of its components as a line does (`c.<name>` and the aggregates of §8.6). It depends on the configuration like any other expression: a choice of glazing, a table by size. Its value is a **number** (`1.3`), a **text** (a class such as `RC2` or `A*4 E*7B V*A2`; a text literal is written between quotes in the expression, `"'RC2'"`) or `null`. Any other value (a boolean) is `null`. `null` means that the performance is unknown for this configuration (a size outside the table, an option that does not state it); it is reported as `null`, never as zero. It MUST NOT read a performance (`performance.<id>`), directly or through computed values, nor an order-stage property (§5.6): a performance does not depend on another one, and it does not change between the stages.
- `unit` is a UN/ECE Recommendation 20 code (§2.5), such as `2N` (decibel) or `KMH` (kilometre per hour). `unitText` is the unit written as a text, for a unit that has no code in the Recommendation or whose code the author does not know (`W/(m²·K)`); it is a display text, a program does not interpret it. One of the two is RECOMMENDED for a numeric value that has a unit; a dimensionless number (a solar factor) and a class text have none. A performance id MUST have the same `unit` and the same `unitText` (an absent one equals an absent one) everywhere in the tariff (§15 rule 11): `uw` is always `W/(m²·K)`.
- `standard` is the standard or the test method the value is stated under (`EN ISO 10077-1`), a text. `label` is a label (§2.3) and `description` a description (§2.6); neither is copied into the result (a program asks the tariff for them, as for the label of a measure).

**Not aggregated.** Unlike a measure (§4.4), a performance belongs to the item that defines it. Nothing is added up and nothing is copied from the instances of the components into their parent: each instance reports its own performances in its own result, and the parent reports only those it defines. A parent that wants the performance of a child reads it with `c.performance.<id>` (§8.4), as it reads any other name of the first instance.

**Evaluation.** The performances of an item are computed right after its measures (§11.2 step 4), so that its messages, lines, `orderCode` and `visual` can read them with `performance.<id>` (§8.4), and message placeholders too: a rule "Uw must not exceed 1.3 for this range" is `"when": "performance.uw > 1.3"`. No property definition, no member of a component (`presentWhen`, `visibleWhen`, `bind`) and no measure reads a performance: they are computed before it (§15 rule 5). A performance is read only in the item that defines it; a child never sees the performances of its parent (`parent.performance.<id>` is `null`, as for the measures, §4.4). A performance changes no price and no total, unless a line reads it.

The result lists them in `performances` (§12). A block MAY define performances. The profiles recommend ids, units and standards for each trade (`profiles/`).

### 4.6 Certifications

A **certification** is a mark, a certificate or a conformity statement that the supplier, a range or a product carries: the CE marking with its harmonised standard, a national quality mark, an energy or acoustic label, a management-system certificate, a coating quality label. It is a structured fact that a program shows as a badge or a logo, and that travels with the configured item. `certifications` is an array of `{ "id", "scheme", "label"?, "reference"?, "level"?, "validTo"?, "media"?, "url"?, "when"? }`:

```json
"certifications": [
  { "id": "ce", "scheme": "CE", "label": "CE marking", "reference": "EN 14351-1",
    "media": [ { "path": "media/ce.svg", "role": "icon" } ] },
  { "id": "acotherm", "scheme": "ACOTHERM", "level": "Th11 AC1", "validTo": "2027-12-31",
    "when": "glazing in ['triple', 'acoustic']" }
]
```

- `id` is an identifier (§2.1), unique in its list. `scheme` is required: the code of the certification scheme, in capital letters, digits and hyphens, at most 64 characters (`CE`, `NF`, `ACOTHERM`, `ISO-9001`, `QUALICOAT`). The codes are free, as those of the eco schemes are (§9.7); a supplier or a profile may publish a list.
- `reference` is the standard or the number of the certificate (`EN 14351-1`, a certificate number); `level` is the class or level obtained, a text (`Th11 AC1`); `validTo` is the last day of validity, `YYYY-MM-DD` (§3). A reader copies `validTo` and never reads the clock: the program that shows or orders compares it with its own date.
- `label` is a label (§2.3). `media` are media (§2.4); the logo of the mark is a medium with the role `icon`. `url` is a text, the address of the certificate or of the scheme. Neither `media` nor `url` is copied into the result.
- **Where it is written.** `certifications` is a member of `supplier`, of a range (§3), of a product and of a block. Those of the supplier and of the ranges are **static**: they describe the company or the range, MUST NOT have a `when`, and a program reads them in the tariff; they are not copied into any result. Those of a product and of a block describe the configured item.
- `when` is an expression, true when absent. It is read like the `when` of a line: properties, computed values, constants, `quantity`, measures, performances and the instances. It MUST NOT read an order-stage property (§5.6): the certifications do not change between the stages. The certification **applies** to the configured item when `when` is `true`; it may depend on the configuration (the NF mark only below a given size, a label only with a given glazing).

The effective definition merges the certifications of the blocks and of the product by `id` (§4.1). The certifications of the supplier and of the ranges are not part of the effective definition of a product. As for the performances, the certifications of an instance are those of its own product: nothing is copied between the instances and their parent. A certification changes no price and no total.

The result lists the applicable ones in `certifications` (§12).

---

## 5. Properties

A **property** is something the user chooses or enters.

```json
{ "id": "operation", "type": "choice", "label": "Operation", "group": "operation",
  "semantic": "operation", "stage": "quote", "required": true,
  "visibleWhen": "true", "discountCode": "motor",
  "default": [ { "when": "width > 2000", "value": "radio" }, { "first": true } ],
  "values": [
    { "id": "strap", "label": "Sangle", "allowedWhen": "width <= 2000" },
    { "id": "radio", "label": "Radio motor", "code": "MR", "semantic": "operation.motor.radio",
      "data": { "torque": 20 }, "price": "129.00" }
  ] }
```

Common members:

| Member | Meaning | Default |
|---|---|---|
| `id` | identifier | required |
| `type` | `choice`, `number`, `boolean`, `text` | required |
| `label`, `group`, `semantic`, `media` | presentation | — |
| `stage` | `quote` or `order` (§5.6) | `quote` |
| `prompt` | `recommended` or `optional`: how strongly the entry path asks for the property (§5.7) | `recommended` |
| `visibleWhen` | expression; the property exists only when it is `true` | `true` |
| `required` | boolean or expression | `false` |
| `default` | candidates (§5.5) | none |
| `price` | price of the property itself (§9.2) | none |
| `discountCode` | code of the lines this property produces | inherited |
| `lineVisibility` | `customer` or `dealer`: visibility of the lines this property produces (§9.5) | `customer` |
| `net` | boolean: the lines this property produces are net (§9.1, §13) | `false` |

Wherever a member accepts an expression, a JSON `true`, `false` or number is accepted as a literal, and a string is an expression (§8).

### 5.1 `choice`

`values` is an ordered array of values; `valuesFrom` generates them from a table (§5.2). Exactly one of the two is required.

A value has `id` (required; value id, unique in the property), `label` (when absent, the id is shown), and optionally `code` (supplier code), `semantic`, `media`, `allowedWhen` (expression, default `true`), `data` (object: identifier → JSON scalar; the keys `code` and `label` are not allowed), `price` (§9.2), `discountCode`, `net` (§9.1; it wins over the `net` of the property).

The value of a choice property is always a text: the id of the selected value, or `null`. There is no implicit conversion between numbers and value ids: a number, a boolean or `null` designates no value, and `text()` (§8.5) converts a number to a text.

### 5.2 `valuesFrom`

```json
"valuesFrom": { "table": "fabrics", "id": "ref", "label": "name", "code": "ref",
                "where": "row.collection == collection", "price": "row.surcharge" }
```

Each row of a `rows` table (§7.2) gives one value, in table order: `id`, `label` and `code` name columns (`table` and `id` are required; the id cell is converted to text as by `text()`); every column of the row whose name is neither `code` nor `label` becomes a `data` entry. `p.code` and `p.label` read the columns named by `valuesFrom.code` and `valuesFrom.label` (§8.4). `where` is the value's `allowedWhen`; inside `where` and `price`, `row.<column>` reads the row, every column included. Two rows MUST NOT give the same id.

### 5.3 `number`

Members: `unit` (§2.5), `min`, `max` (number or expression), `step` (a JSON number greater than 0), `integer` (boolean). The value is a number or `null`. A `min` or a `max` whose value is `null` is not checked.

### 5.4 `boolean` and `text`

`boolean`: the value is `true` or `false`; without input and without default it is `false`.
`text`: `maxLength` (an integer of at least 1, default 255, counted in Unicode code points as `len` does); the value is a text or `null`. The empty text is a text: it satisfies `required`.

### 5.5 Defaults

`default` is one **candidate** or an ordered array of candidates. A candidate is:

- a JSON scalar: that literal value (for a choice: a value id, which is a text);
- `{ "value": scalar, "when"?: expression }`;
- `{ "expr": expression, "when"?: expression }`: the value of the expression;
- `{ "first": true, "when"?: expression }` (choice only): the first allowed value in declared order.

A candidate **applies** when its `when` is absent or `true`, and, for a choice, when the value it designates is allowed. The default is given by the first candidate that applies. When none applies there is no default: the property stays unset (`null`). Nothing is ever selected silently beyond what the candidates say, and nothing is put back silently: an explicit empty input (§11.1) leaves the property empty.

### 5.6 Stages

A `quote` property is needed to price and quote. An `order` property is needed only to manufacture (drain side, cable exit). An order-stage property is required only when the evaluation stage is `order` (§11.1).

Dependencies go one way, from the order stage to the quote stage:

- no definition of a quote-stage property reads an order-stage property: neither its `visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required` or `where`, nor the `price` of the property or of its values;
- no customer-visible line reads an order-stage property, neither in its price nor in its `when`;
- neither the `presentWhen` nor the `visibleWhen` of a component reads an order-stage property, and a `bind` whose target property in the child is a quote-stage property does not read one either (a `bind` to an order-stage property of the child MAY: manufacturing information goes down);
- an order-stage property MAY read quote-stage properties.

A read is a read directly, through computed values or through `c.<name>` (§6). Each break of these rules is a validation error (§15 rule 6). A read through `parent.` is not checked at validation (§8.4); it is closed by a rule of evaluation: in a child, `parent.<name>` of an order-stage property of the parent is `null` when the evaluation stage is `quote`, and has its value when the stage is `order`. An order-stage property MAY produce lines with `"lineVisibility": "dealer"` (reinforced pallet); with the default `customer` it MUST NOT produce any.

### 5.7 Entry path

A product that is configured by a person has an order in which its questions are best asked. A product, or a block, MAY define `steps`: an ordered list of steps.

```json
"groups": [ { "id": "size" }, { "id": "look" }, { "id": "fitting" } ],
"steps": [
  { "id": "dimensions", "label": "Dimensions", "groups": ["size"] },
  { "id": "appearance", "label": "Appearance", "description": "Colour and glazing.", "groups": ["look"] },
  { "id": "installation", "groups": ["fitting"] }
]
```

A step has `id` (required, an identifier), `label` and `description` (§2.6), and `groups`: the ids of groups (§4), in the order they are to be asked. `steps` of the effective definition (§4.1) are the `steps` of the blocks in the order of `use`, then those of the product, concatenated as `groups` are.

**Order of the questions.** The order in which the properties are to be asked is the order of the steps, then, inside a step, the order of its `groups`, then, inside a group, the order in which the properties are declared in the effective definition. A property that is in no group, or in a group that no step lists, comes after all the others, in declaration order. The order of the questions is not the order of evaluation (§11.2): it changes no value and no price.

**Force of a question.** Three forces exist, each from a member that already existed or from `prompt`:

| Force | How it is written | Meaning |
|---|---|---|
| mandatory | `required` true (§5) | the evaluation reports `required` while the property is empty (§11.2) |
| recommended | not required, `prompt` `recommended` (the default) | the supplier advises asking it; if it is skipped, the default applies (§5.5) |
| optional | not required, `prompt` `optional` | it is not part of the path, and is offered only on request (a « more options » place of the program) |

`prompt` is `recommended` or `optional`; it never changes a calculation, a message, a line or an allowed value. A property that is `required` is mandatory whatever its `prompt`.

*Informative.* The program that shows the entry path chooses its mode: a short path that asks the mandatory questions only, or a longer one that asks the mandatory and the recommended questions; the optional ones are always available on request. The format gives the force of each question, and the screen decides what to do with it.

**To price is not to order.** Being mandatory to **price** (to know the price) is not being mandatory to **order**. It is written with `required` and the stage (§5.6): a `required` property of stage `quote` is needed to price; a `required` property of stage `order` is needed only to order and does not hold up the quote. For example, the side on which a window opens is not asked at the quote and is needed to manufacture:

```json
{ "id": "opening_side", "type": "choice", "group": "fitting", "stage": "order",
  "required": true, "prompt": "recommended",
  "values": [ { "id": "left" }, { "id": "right" } ] }
```

Evaluated at the stage `quote`, this property is not required and the price is complete; evaluated at the stage `order`, it is required. In both cases it is the same price.

**Results.** For a product that has steps, the result lists them, with whether each is complete (§12). A step is **complete** when none of its properties is required and empty at the evaluated stage: a property counts when it is in one of the groups of the step, is visible, is required (the `required` message of §11.2 would be given) and has the value `null`.

*Informative.* The format has no function that gives « the next question »: choosing a value changes the result (§11), and the screen then moves to the next question of the path, or to the next step when `complete` says that the step is done. What comes next is a decision of the screen, from the order above and from the result.

---

## 6. Components (products in products)

A product MAY contain other products: a pergola contains side screens, a window contains a shutter. Each place where a product can go is a **component**.

```json
{ "id": "left_screen", "label": "Left side screen", "semantic": "side.left",
  "accepts": ["screen_zip"], "min": 0, "max": 1,
  "bind": { "width": { "expr": "projection - 120", "locked": true },
            "frame_color": { "expr": "structure_color" } } }
```

| Member | Meaning | Default |
|---|---|---|
| `id`, `label`, `semantic` | identity; `semantic` names the slot in the profile | `id` required |
| `accepts` | product ids that may be placed here | required, at least one |
| `min`, `max` | number of instances the user may place, integers of at least 0; `min` MUST NOT be greater than `max`, **counted with its default**: a component with `"min": 2` and no `max` is invalid, because `max` is `1` when it is not written. `"max": null` means **no maximum** | `0`, `1` |
| `presentWhen` | expression; see below | none |
| `visibleWhen` | expression; when not `true` the component has no instance: instances of the input are not used, `count` is `0`, and no `component-count` message is produced | `true` |
| `bind` | child property id → `{ "expr", "locked"? }` | none |
| `positions` | at least two distinct identifiers: the component is repeated, once per position (below) | none |
| `assembly` | `"integrated"` or `"supplied"`: how the instance reaches the customer in relation to its parent (**Assembly**, below). Presentation only | not stated |

**Who decides the instances.**
- Without `presentWhen`, the **user** places instances: the input lists them (§11.1). Fewer than `min` is an error message `component-count`; instances beyond `max` (when it is not `null`) are ignored and reported by the same message. Only instances whose product is accepted count. A component that is not visible gets no such message.
- With `presentWhen`, the **tariff** decides: there is exactly one instance when the expression is `true`, none otherwise. `min` MUST be 0 or absent, and `max` MUST be 1 or absent (`null` is refused). The input of such a component lists at most one instance: the entries after the first are ignored and listed in `ignored` as `components.<id>[<index>]` (§11.1). The instance's product is the one named by the first entry if it is accepted; otherwise that entry is ignored and listed in the same way, and the first of `accepts` is used. When the expression is not `true`, the entries of the input are not used and not listed, as for a property that is not visible. This is how an option of the parent ("with left screen") brings a sub-product.

**Positions.** A component MAY carry `"positions": ["l1", "l2", "w1", "w2"]` (at least two distinct identifiers) to avoid writing the same component several times (the four sides of a pergola). It stands for one component per position, in the declared order, with the id `<id>_<position>` (`store_l1`) and the same members. In its `bind`, `presentWhen` and `visibleWhen`, the name `position` is the text of the position. The input and the result use the expanded ids; in the result, the entry of such a component carries also `"of": "store"` (the id written in the tariff) and `"position": "l1"`. `count(c)`, `present(c)` and the aggregates of §8.6 accept the expanded id or the base id (then every position, in the declared order of the positions, then of the instances); `c.<name>` accepts only the expanded id (a validation error with the base id). The expanded ids take part in the uniqueness of names (§4.1), and so does the base id. In the scope of a **child**, `position` is the text of the position of the component that holds it (`null` if that component has no positions, or if the product is evaluated alone) and `index` is the rank of the instance in its component, from 1 (1 for a product evaluated alone). In an expression of `bind` (parent scope), `position` is the text of the position of the component and `index` the rank of the instance being bound. `position` and `index` are reserved words (§2.1).

**Assembly.** A component MAY carry `"assembly"`, which says how its instances reach the customer in relation to the parent:
- `"integrated"`: made and delivered **built into the parent**: the roller shutter of a window-and-shutter unit, whose box is part of the window frame;
- `"supplied"`: delivered **with the parent**, in the same item, and fitted or assembled on site: the side screens of a pergola, a motor delivered separately.

Absent means that the tariff does not say. In both cases the instance belongs to the item of its parent: it is not an article of its own, it is not ordered or produced apart, and its price is part of the price of the item (§9.3). `assembly` is **never read by a calculation**: it changes no value, no price, no measure, no message, no status and no visual, and no expression reads it. It is for the programs that show the item (§12.4). It is written once for the component: for a component with `positions` every expanded component has it, and in the result the entry of the component carries it (§12). A supplier whose products differ (a pergola whose screens are integrated in one range and supplied in another) writes two components, or two products, each with its own `assembly`.

**Binding.** `bind` gives values to properties of the child, computed in the **parent** scope.
- `locked: true`: the child property takes this value; the user cannot change it, and an explicit input for that property is reported in `rejected` (§12). A locked binding whose expression gives `null` means "no value", for every type: the value is `null` (`false` for a boolean), the origin `bound`, there is no message; `required` still applies. A locked binding whose value has the wrong type for the property (the value of a choice is a text, §5.1), or is not an allowed value of a choice, gives the child the message `binding-rejected` (error) on that property, the value `null` (`false` for a boolean) and the origin `none`. A number or a text of the right type that is outside the bounds of the property keeps the bound value, and `binding-rejected` replaces `out-of-range`.
- otherwise the value is the child's first default candidate; the user may override it.

**Reading across levels.**
- In a child, `parent.<name>` reads the parent scope (`null` when the product is evaluated alone). At the quote stage a child does not see the order-stage properties of its parent (§5.6). A child never sees the instances of its parent: a `c.<name>` read made in the parent scope through `parent.` (for example by a computed value of the parent that reads `c.<name>`, read from the child as `parent.<computed>`) gives `null`; so does a read of `parent.measure.<id>`, which adds up the instances (§4.4), and of `parent.performance.<id>`, which is computed after them (§4.5). `count(c)` and `present(c)` stay readable through `parent.`, because they do not depend on the instances.
- In a parent, `count(c)` is the number of instances of component `c`, `present(c)` is `count(c) > 0`, and `c.<name>` reads the scope of the **first** instance (`null` when there is none). The aggregates `sum_of(c, e)`, `min_of`, `max_of`, `count_of`, `any_of` and `all_of` (§8.6) read the instances of `c` as a whole.
- Property definitions of the parent (`visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`), and the `presentWhen`, `visibleWhen` and `bind` of its components, MUST NOT read `c.<name>` or `measure.<id>` nor use an aggregate, directly or through computed values; they MAY use `count` and `present` (of other components for the `presentWhen` and the `visibleWhen` of a component: the presence of a component MUST NOT depend on itself through `count` and `present`, §15 rule 4). Rules, lines, `orderCode` and `visual` of the parent MAY read `c.<name>` and `measure.<id>` and use the aggregates.
- The instances are computed in the effective order of the components, then in the order of the instances of each one (§11.2); none of them depends on another one.

A child is a full product: its own properties, rules, lines, discount codes, and its own components. There is **no limit to the depth**: a contained product may contain products, which may contain products. The same product MAY be sold alone and inside a component. A product MUST NOT contain itself, directly or indirectly.

A simple accessory priced inside the parent is better written as an **option** (a property with a `price`). A component is for something that has its own options, its own feasibility, or that is also sold alone.

---

## 7. Tables

`tables` maps identifiers to tables. A table is a **grid** or a **rows** table.

### 7.1 Grid

```json
{ "type": "grid",
  "axes": [ { "id": "height", "values": [1000, 1500, 2000], "lookup": "ceil" },
            { "id": "width",  "values": [800, 1200, 1600],  "lookup": "ceil" } ],
  "values": [ ["120.00", "150.00", "185.00"],
              ["140.00", "176.00", "214.00"],
              ["163.00", "204.00", null] ] }
```

A grid has **one to eight axes**. An axis has an `id` (an identifier, for documentation only), `values`, and a `type`:

- `number` (default): the values are strictly increasing JSON numbers; the position is found with `lookup` (below);
- `text`: the values are distinct texts; the position is the value equal to the argument (case-sensitive; the empty text is a text like any other), and `lookup`, when present, MUST be `exact`. A text axis MAY also contain `null`, once among its `values`: it is the position of a `null` argument (a property that is unset or not visible). Without `null` in the axis, a `null` argument gives `null`. A text axis is how a grid depends on a choice (the operation, the product variant) as well as on dimensions.

`values` is nested as deep as there are axes: with one axis it is a flat array and `values[i]` is the cell for `axes[0].values[i]`; with two axes `values[i][j]` is the cell for `axes[0].values[i]` and `axes[1].values[j]`; and so on, one level per axis. A cell is a number (a decimal string, or a JSON number as allowed by §2.2) or `null` (not available).

`lookup` selects the position on an axis for an argument `x`:

| Mode | Position |
|---|---|
| `exact` | the axis value equal to `x` |
| `ceil` (default) | the smallest axis value ≥ `x` |
| `floor` | the largest axis value ≤ `x` |

When there is no such position, or the argument does not have the type of the axis, the result is `null`: a `null` argument (an unset choice for instance) gives `null`, unless it finds the `null` of a text axis, and so does a text for a number axis, even a text that looks like a number such as the value id `'1'`. The price is then unavailable (§9.3); this is intended. There is never extrapolation.
A grid with three axes, the first one a text axis (a price by operation, height and width):

```json
{ "type": "grid",
  "axes": [ { "id": "operation", "type": "text", "values": ["strap", "radio"] },
            { "id": "height", "values": [1000, 2000] },
            { "id": "width",  "values": [800, 1200] } ],
  "values": [ [ ["100.00", "110.00"], ["130.00", "140.00"] ],
              [ ["200.00", "210.00"], ["230.00", null] ] ] }
```


### 7.2 Rows

```json
{ "type": "rows",
  "columns": [ { "id": "ref", "type": "text" }, { "id": "torque", "type": "number" } ],
  "key": "ref",
  "rows": [ ["m10", 10], ["m20", 20] ] }
```

`columns[].id`, `columns[].type` and `key` are required. Column `type` is `text`, `number` or `boolean`. A cell is a value of that type or `null`; a number cell is a JSON number or a decimal string. `key` names the column that identifies a row; key cells MUST be unique and not `null`.

---

## 8. Expressions

One small language is used for every rule. It is total: no loop, no recursion, no assignment, no clock, no randomness. The same expression with the same inputs gives the same value in every reader.

### 8.1 Values

`null`, booleans, numbers (decimal), texts. A **list** exists only as a constant or as a literal on the right of `in`. `null` means "no value": unset property, missing table cell, impossible operation.

### 8.2 Grammar

```
expr     = or
or       = and { "or" and }
and      = not { "and" not }
not      = "not" not | cmp
cmp      = add [ ( "==" | "!=" | "<" | "<=" | ">" | ">=" ) add
               | "in" ( list | add ".." add | path ) ]
add      = mul { ( "+" | "-" ) mul }
mul      = unary { ( "*" | "/" ) unary }
unary    = "-" unary | primary
primary  = number | text | "true" | "false" | "null"
         | "(" expr ")"
         | "if" expr "then" expr "else" expr
         | "match" expr "{" arm { ";" arm } [ ";" ] "}"
         | name "(" [ expr { "," expr } ] ")"
         | path
arm      = ( literal { "," literal } | "else" ) "=>" expr
literal  = [ "-" ] number | text | "true" | "false" | "null"
list     = "[" [ expr { "," expr } ] "]"
path     = name { "." name }
name     = letter { letter | digit | "_" }            (lower-case letters only; function names follow the same rule)
number   = digit { digit } [ "." digit { digit } ]
text     = "'" { any character except ' and \ | "\'" | "\\" } "'"
```

A name has only lower-case ASCII letters, digits and `_`: a capital letter or an accented letter in a name is a syntax error. White space (space, tab, line feed, carriage return) separates tokens and is otherwise ignored. There are no comments. `if … then … else …` extends as far to the right as possible. In a `match`, `else` MAY appear only as the last arm.

### 8.3 Operators

| Operator | Result |
|---|---|
| `a + b`, `a - b`, `a * b`, `a / b` | both numbers → number (§2.2); otherwise `null` |
| `- a` | number → number; otherwise `null` |
| `a < b`, `<=`, `>`, `>=` | both numbers → numeric order; both texts → order by Unicode code point; otherwise `null` |
| `a == b`, `a != b` | always a boolean. Equal when both are `null`, or both booleans with the same value, or both numbers with the same numeric value (`1.0 == 1`), or both texts with the same characters (case-sensitive). Different types are not equal |
| `a in [x, y, …]`, `a in list_constant` | `true` when `a == x` for some element, else `false` |
| `a in lo .. hi` | `a >= lo and a <= hi` |
| `not a` | `true` → `false`, `false` → `true`, anything else → `null` |
| `a and b` | `false` if either is `false`; `true` if both are `true`; otherwise `null` |
| `a or b` | `true` if either is `true`; `false` if both are `false`; otherwise `null` |
| `if c then a else b` | `a` when `c` is `true`; `b` otherwise (also when `c` is `null`) |
| `match x { p1, p2 => a; else => b }` | the expression of the first arm with a literal `p` such that `x == p`; the `else` arm when none; `null` when none and no `else` |

`and`, `or`, `if` and `match` evaluate only the operands they need. Wherever the specification says an expression "is `true`" (conditions `visibleWhen`, `allowedWhen`, `when`, `required`, `presentWhen`, `where`), `false`, `null` and any non-boolean count as not true.

### 8.4 Names and paths

A one-segment path `name` is resolved in the **current scope**, in this order: property (its current value), computed value, constant, `quantity` (the quantity of the item, a number); `position` (the position of the component that holds the item, a text, or `null`) and `index` (its rank in that component, from 1; 1 for a product evaluated alone) are described in §6; `market` (the market of the evaluation, a text, or `null`) is described in §3.1. A name that resolves to nothing is a validation error, never a silent zero.

Two-segment paths:

| Path | Value |
|---|---|
| `p.k`, `p` a choice property | entry `k` of the `data` of the selected value; `p.code` and `p.label` read its `code` and its label (§2.3: the technical wording in the default language, read from the document only, never from a catalogue; the id when the value has no label); `null` when nothing is selected or the selected value has no such entry. A key `k` that no value of `p` has is a validation error |
| `c.name`, `c` a component | `name` resolved in the scope of the first instance of `c`; `null` without instance |
| `performance.id` | the value of the performance `id` of the item itself (§4.5): a number, a text or `null`; no aggregation. `null` when read from a child through `parent.` (a child never sees the performances of its parent, §4.5). `id` MUST be a performance of the effective definition of the item; `performance` alone, or with more segments, is a validation error |
| `measure.id` | the value of the measure `id` of the item (§4.4): its own value plus the totals of its instances; `null` when that value is `null`, and when read from a child through `parent.` (a child never sees what adds up its instances, §6). `id` MUST be a measure of the effective definition of the item; `measure` alone, or with more segments, is a validation error |
| `item.product`, `item.total` | only in the expression `e` of an aggregate over `items` (§8.6, §9.9), where it is read in the scope of each item: `item.product` is the id of the product of the item (a text), `item.total` its `total` (§9.3: a number, eco-contribution excluded, or `null` when it is unavailable or on request). Anywhere else a validation error; any other member is a validation error |
| `parent.name` | `name` resolved in the parent scope; `null` without parent, or when the parent has no such name, or when `name` is an order-stage property of the parent and the evaluation stage is `quote` (§5.6) |
| `market` | the market of the evaluation (§3.1): a country code as a text, or `null`; the same in every item of the evaluation; `market` has no member |
| `row.col` | column `col` of the current row (only in `valuesFrom`) |

Longer paths chain these rules (`parent.operation.torque`).

Validation of names across levels: `c.name` MUST resolve in at least one product accepted by `c` (so `c.measure.id` reads the measure of the first instance, and `c.performance.id` the performance of the first instance), and is `null` for an instance whose product has no such name. `parent.name` is not checked at validation, because the same product may be placed in several parents or sold alone.

### 8.5 Type helpers

`is_null(x)`, `is_number(x)`, `is_text(x)` → boolean. `if_null(x, y)` → `x` unless it is `null`, then `y` (only the needed operand is evaluated).
`number(x)`: a number → itself; a text that is a decimal string → that number; otherwise `null`.
`text(x)`: a number → its canonical text; a boolean → `'true'` or `'false'`; a text → itself; `null` → `null`.
`format(x, d)`: number `x` rounded half-up to `d` decimals (integer 0…12), written with exactly `d` decimals and without sign when the result is zero (`format(-0.001, 2)` is `'0.00'`); otherwise `null`.

### 8.6 Functions

Unless stated otherwise, a function returns `null` when an argument has the wrong type or is `null`.

| Function | Result |
|---|---|
| `min(a, b, …)`, `max(a, b, …)` | smallest, largest of one or more numbers |
| `abs(x)` | absolute value |
| `round(x, step, mode)` | `x` rounded to a multiple of `step` (> 0). `mode`: `'half-up'` nearest, ties away from zero; `'half-even'` nearest, ties to the even multiple; `'up'` toward +∞; `'down'` toward −∞. `step` defaults to `1`, `mode` to `'half-up'` |
| `floor(x)`, `ceil(x)` | `round(x, 1, 'down')`, `round(x, 1, 'up')` |
| `len(t)` | number of Unicode code points of text `t` |
| `concat(a, b, …)` | texts joined; a number argument is replaced by its canonical text; any other argument (a boolean, `null`) gives `null` |
| `contains(t, s)`, `starts_with(t, s)`, `ends_with(t, s)` | boolean, case-sensitive |
| `substring(t, start, length)` | the code points whose position (0-based) is in `[start, start + length)` and inside the text; `length` optional (to the end); `start` and `length` are integers, else `null`; a negative `start` cuts the window at the beginning of the text (`substring('ab', -1, 3)` is `'ab'`) |
| `upper(t)`, `lower(t)` | Unicode simple case mapping |
| `replace(t, s, r)` | every occurrence of `s` replaced by `r`; `null` when `s` is the empty text |
| `grid(table, a)`, `grid(table, a, b)`, `grid(table, a, b, c, …)` | cell of a grid table (§7.1), with one argument per axis; `null` when out of range or empty |
| `lookup(table, key, column)` | cell of the row whose key equals `key` (rule of `==`); `null` when no such row |
| `has(table, key)` | `true` when such a row exists, else `false` (also when `key` is `null`) |
| `count(c)`, `present(c)` | instances of component `c` (§6); `c` may be the base id of a component with positions |
| `sum_of(c, e)` | sum of `e` over the instances of `c`; `0` without instance; `null` if `e` is not a number for an instance |
| `min_of(c, e)`, `max_of(c, e)` | smallest, largest `e`; `null` without instance, or if `e` is not a number for an instance |
| `count_of(c, e)` | number of instances for which `e` is `true` |
| `any_of(c, e)`, `all_of(c, e)` | `true` if `e` is `true` for at least one instance, for every instance (`all_of` is `true` without instance); otherwise `false` |

`table`, `column` and `c` are written as bare names (`lookup(motors, operation.ref, torque)`); they are not evaluated. In an aggregate, `c` is a component (the expanded id or the base id of §6) and `e` is an expression computed **in the scope of each instance**: its properties, computed values and constants, and `parent.x` to go up. An aggregate is allowed where `c.<name>` is (§6), and each name of `e` MUST resolve in at least one product accepted by `c` (§15 rule 3). In a line or a rule of a **basket** (§9.9), `c` is the name `items`: the items of the basket, whatever their product; `count(items)` and `present(items)` also exist there, and each name of `e` MUST resolve in at least one product of the tariff. An item whose product has no such name gives `null` for it, which is not `true` (so `count_of(items, finish == 'lacquer')` counts only the items that have a `finish` with that value).

### 8.7 JSON form

An expression MAY also be stored as a JSON tree instead of a string (useful for generated tariffs):
`{"lit": scalar}`, `{"ref": ["width"]}`, `{"op": "+", "args": [e, e]}` (also `-` with one argument, `not`, `and`, `or`, the comparisons, `in`), `{"range": [lo, hi]}`, `{"list": [e…]}`, `{"if": [c, a, b]}`, `{"match": e, "arms": [ { "when": [literal…], "then": e }… ], "else": e }`, `{"call": "name", "args": […]}` where a table, column or component argument is `{"name": "motors"}`. Both forms have exactly the same meaning. Inside a tree every operand is itself a tree (never a bare string, number or boolean); `lit` holds a JSON scalar; the literals of a `match` arm are JSON scalars; `{"name": …}` appears only as an argument of a call. Because a bare JSON string is always the text form, a text literal in the JSON form is written `{"lit": "abc"}`. `+`, `*`, `/`, `and`, `or`, `in` and the comparisons take two arguments, `-` one or two, `not` one. A JSON tree takes the place of an expression string, in a member that accepts an expression (§5); in `visual` the objects are walked, so a tree cannot be used there (write the text form).

---

## 9. Pricing

Evaluating a product gives **price lines**. Each line has an amount in the tariff currency and a discount code. Prices are supplier list prices before dealer conditions (§13).

Every amount of a tariff, of a result and of an order is **exclusive of tax**: value-added tax and any other sales tax are never included, eco-contributions (§9.7) included. The program that invoices adds the tax, choosing the rate from the tax category of each line (§9.8); a tariff MUST NOT state prices including tax.

### 9.1 Where lines come from

- `lines` of the product and its blocks: `{ "id", "label"?, "description"?, "kind"?, "scheme"?, "taxCategory"?, "when"?, "price", "discountCode"?, "visibility"?, "showZero"?, "net"? }`. `kind` is `base`, `fee` (default) or `eco`; a line of kind `eco` has a `scheme` (§9.7), no other line has one. `taxCategory` is described in §9.8. The line exists when `when` is absent or `true`.
- a property with `price`: one line when the property is visible and its value is not `null`, not `false` and not the number zero;
- a choice value with `price`: one line when that value is selected. A property MUST NOT have both its own `price` and values with `price`.

Lines produced by properties have `kind` `option`, the property id as `id`, and as `label` the property label, or `<property label>: <value label>` for a priced value. A line of `lines` without `label` has no `label` in the result.

### 9.2 Price forms

`price` is an expression (the unit amount), or one of:

| Form | Amount |
|---|---|
| `{ "amount": e }` | `e` |
| `{ "rate": r, "quantity": q, "unit"?, "quantityStep"?: s, "minQuantity"?: m }` | `r × q′`, where `q′` is `q`, then rounded up to a multiple of `s` if `s` is given (an exact computation, not the division of §2.2), then raised to `m` if `m` is given and larger |
| `{ "percent": p, "of": "base" \| "previous" \| "lower" \| [line ids] }` | `p / 100 ×` the sum of the rounded amounts of: all `base` lines; or all lines before this one in result order (§9.3); or, with `lower`, all own lines whose level is strictly lower than this one (below); or the listed lines, which MUST come before this one. `p / 100` is a division, rounded as §2.2 says |
| `{ "grid": table, "at": [a, b, …] }` | `grid(table, a, b, …)`: one expression per axis of the grid |
| `{ "onRequest": true }` | no amount: the price is on request (below) |

In the `rate` form `rate` and `quantity` are required; in the `percent` form `percent` and `of`; in the `grid` form `grid` and `at`. `unit` is a unit code (§2.5) for display. A price form given as an object MAY carry `"unavailable": <message label>` (§2.3): when its amount is `null`, the message `price-unavailable` has this text (placeholders allowed), for instance "Dimensions not available"; the code of the message does not change. For a plain expression, write `{ "amount": e, "unavailable": … }`. An amount MAY be negative (a reduction): it is rounded and added like any other, `minAmount` raises an amount that is lower than it and is not a way to forbid a reduction. Any form MAY add `"minAmount": e`: the amount, before rounding (§9.3), is raised to it when lower.

The `onRequest` form is alone in its object, apart from `x-` members. The line it gives has no amount: it is omitted and the item gets the message `price-on-request`, of severity `request` (§9.3). A `percent` form that refers to a line on request is unavailable.

In the `percent` form: `of` MAY list property ids (the ids of their lines); `base`, `previous` and listed ids see every line, dealer lines included but eco lines excluded (below), a line that is omitted for a zero amount or that was not produced counting as zero; "before" means before in result order (§9.3); when a line it refers to is unavailable (§9.3), the amount is `null`. A `rate` form whose `quantityStep` is not greater than 0, or any form with a `null` operand, gives an unavailable amount. **Levels.** A price form given as an object MAY carry `"level"`, an integer from 0 to 9 (default 0): the level of the line it produces. To give a level to a plain expression, write `{ "amount": e, "level": n }`. `"of": "lower"` is the sum of the rounded amounts of all own lines of the item whose level is strictly lower than the level of this line, dealer lines included; a line omitted for a zero amount counts as zero, and an unavailable line makes the amount unavailable, as for the other values of `of`. A `percent` form with `of: "lower"` MUST have a level of at least 1. Lines are computed by increasing level (§9.3). `base`, `previous` and the listed ids keep their meaning, but a line they refer to must be known when this line is computed: when it has a higher level, the amount is unavailable, and a listed line MUST NOT have a higher level than this line (validation error).

A line of kind `base` MUST NOT use `of: "base"`. A line that uses `of: "previous"` as the first line of the result order is valid: the sum is empty and the amount is zero.

An eco line (§9.7) is **never part of a percent base**: `previous` and `lower` do not count the eco lines, and a list `of` MUST NOT name one (§15 rule 2). An eco line may itself be a percentage of the other lines.

### 9.3 Result order and rounding

Own lines of an item are produced in this order:

1. `lines` of kind `base`, in effective order;
2. property lines, in effective property order;
3. `lines` of kind `fee`, in effective order;
4. `lines` of kind `eco`, in effective order (§9.7).

Lines are computed by increasing level (§9.2), and in the order above within a level; the level does not change the order of the lines in the result.

Each amount is rounded with the tariff `rounding` rule **before** any sum or percentage uses it. Then:

- an amount of zero: the line is omitted, unless `showZero` is `true`;
- an amount that is `null` or not a number: the line is omitted and the item gets the message `price-unavailable` (error) naming the line;
- a price `{ "onRequest": true }`: the line is omitted and the item gets the message `price-on-request` (severity `request`) naming the line. A reader shows "price on request", not "price unavailable".

Lines of component instances stay in the result of their instance (§12); they are not copied into the parent.

`unitTotal` of an item is the sum of its own lines **other than eco lines** (customer and dealer lines alike: it is the supplier list total) plus, for every component instance, that instance's `total`. The eco-contribution is not in it (§9.7). `total` is `unitTotal × quantity`, rounded with the tariff rounding rule. When any line other than an eco line of the item or of its instances is unavailable or on request, `unitTotal` and `total` are `null`; the status is then at best `on-request` (§11.2): nothing is ordered at an unknown price. An eco line that is unavailable or on request gives its message like any other line, and so keeps the item from being ordered, but it does not make `unitTotal` `null`.

### 9.4 Discount codes

The discount code of a line is the first defined among: the line or value, the property, the effective product (§4.1), `tariff.defaultDiscountCode`. It MUST be one of `discountCodes`. Every line of `lines`, and every property or value with a `price`, MUST end up with a code, whatever its condition: a tariff in which one of them could have no code is invalid. The `discountCode` of a block takes part only in the code of the effective product (§4.1); it is not the code of the lines written in that block.

### 9.5 Visibility

`"visibility": "customer"` (default) or `"dealer"`. A dealer line is a charge for the dealer that is not shown as such to the end customer (reinforced pallet). Readers MUST keep the two apart in results. Lines of `lines` take `visibility`; lines produced by a property take its `lineVisibility`.

### 9.6 Net lines

A **net** amount is one that the discounts of the dealer do not touch (§13). `"net": true` MAY be set on a line of `lines`, on a property (for the lines it produces) or on a choice value (it wins over the property). In the result, a net line carries `"net": true`; the member is absent otherwise. A line of kind `eco` is net in every case (§9.7); its result does not carry the member.

### 9.7 Eco-contribution

An **eco-contribution** is a charge paid to a take-back scheme, an organisation that collects and recycles a kind of product at the end of its life. It is invoiced apart from the price of the product, and its rate depends on the scheme, not on the commercial discount of the product.

A line of kind `eco` MUST carry a `scheme`: the code of the scheme, in capital letters, digits and hyphens, at most 64 characters (`FR-REP-PMCB`, `FR-DEEE`, `FR-DEA`). The codes are free; a supplier or a profile may publish a list. A line of another kind MUST NOT carry a `scheme`. An eco line MAY carry a `taxCategory` (§9.8). Its amount is written with the price forms of §9.2, so it comes from the selections (`when`, a table by value), the dimensions and the measures (`measure.weight`, §4.4); nothing is read from outside the tariff.

An eco line differs from the other lines in four points:

- it is **not included** in `unitTotal` or `total` (§9.3), nor in the purchase and sale totals of the dealer conditions (§13);
- it is **always net**: the discounts of the dealer never apply to it, nor does the coefficient: it is passed on to the buyer at the same amount (§9.6, §13);
- it is **never part of a percent base** (§9.2);
- its amounts are reported **per scheme** in the member `eco` of the result.

`eco` lists one entry per scheme, in order of first appearance: first the schemes of the own eco lines in result order (§9.3), then the schemes that only the instances have, in the order of the instances. An entry is `{ "scheme", "taxCategory"?, "unitAmount", "total" }`:

- `unitAmount` is the sum of the rounded amounts of the own eco lines of the scheme, plus the `total` of the same scheme of each component instance;
- `total` is `unitAmount × quantity`, rounded with the tariff rounding rule (the `unitAmount` is that of the entry, already rounded line by line: `0.33 × 3` gives `0.99` whatever the line was before its rounding);
- `taxCategory` is that of the first own eco line of the scheme that has one, else that of the first instance entry that has one. A scheme has one tax category in a tariff (§15 rule 11).

A scheme has an entry when one of its lines is in `lines` or is unavailable: a scheme whose lines are all omitted because their amount is zero has none. When an eco line of a scheme is unavailable or on request, or an entry of an instance has `null` amounts, `unitAmount` and `total` of the scheme are `null`. `eco` is absent when there is no entry. The own eco lines still appear in `lines`, with `kind` `eco` and their `scheme`.

### 9.8 Tax category

`taxCategory` is an optional short code on a line of `lines`, on a property (for the lines it produces) or on a choice value (it wins over the property): lower-case letters, digits and hyphens, the first one a letter, at most 32 characters. `standard`, `reduced` and `exempt` are RECOMMENDED. The line of the result carries the same member. It changes no amount and no total: the program that applies value-added tax, or another tax, chooses the rate from the category; the tariff states no rate.

### 9.9 The basket: lines and rules over several items

Some charges do not belong to one item: a set-up fee that is due **once per order**, whatever the quantities; a fee that falls with the number of lacquered pieces in the order; a carriage that is free above an amount; a discount above a cumulated surface; a handling fee for an order made only of spare parts. They depend on **all the items** of a quote or of an order, so no product can carry them.

A **basket** is the list of the items of a quote, or of an order (Part 2), evaluated together. Evaluating it evaluates each item (§11) exactly as it would be evaluated alone, then the **basket lines** and the **basket rules** of the tariff, which read the items. The rule applies to a quote and to an order alike: a quote is a basket of items at the stage `quote`, an order a basket of items at the stage `order` (Part 2 §4 checks the basket of an order).

**Where they are defined.** The root document of the tariff has two optional arrays, `basketLines` and `basketRules` (they are not written in an included file, §1.2).

```json
"basketLines": [
  { "id": "lacquer_fee", "label": "Lacquering set-up (once per order)", "net": true,
    "price": { "grid": "lacquer_fee", "at": ["sum_of(items, if finish == 'lacquer' then quantity else 0)"] } },
  { "id": "off_list_fee", "label": "Colour outside the preferred list",
    "when": "any_of(items, palette == 'special')", "price": "150.00" },
  { "id": "spare_parts_fee", "label": "Spare-parts order",
    "when": "count(items) > 0 and all_of(items, item.product == 'spare')", "price": "160.00" },
  { "id": "carriage", "label": "Carriage (free from 1500.00)",
    "when": "count(items) > 0 and sum_of(items, item.total) < 1500", "price": "45.00" },
  { "id": "volume_discount", "label": "Volume discount (60 m² or more)",
    "when": "sum_of(items, measure.area * quantity) >= 60", "price": "- sum_of(items, item.total) * 3 / 100" }
],
"basketRules": [
  { "id": "minimum", "effect": "forbid", "on": "carriage",
    "when": "count(items) > 0 and sum_of(items, item.total) < 50", "message": "The minimum order amount is 50.00." }
],
"tables": { "lacquer_fee": { "type": "grid", "axes": [ { "id": "pieces", "values": [0, 1, 2, 3], "lookup": "floor" } ],
                              "values": ["0.00", "220.00", "110.00", "0.00"] } }
```

**A basket line** has the members of a line of `lines` (§9.1): `id`, `label`, `description`, `when`, `price`, `discountCode`, `visibility`, `showZero`, `net`, `taxCategory`; the `kind` is `fee` (it MAY be left out), and it has no `scheme` and no `markets`. Its `price` is any price form of §9.2: an expression, `amount`, `rate`, `percent`, `grid`, `onRequest`, `minAmount`, `level`, `unavailable`. The amount is the amount of the basket: it is **never multiplied by a quantity** (a fee "once per order" is written as the fee). Its discount code is its own `discountCode`, else `tariff.defaultDiscountCode`, and one of them MUST exist (rule 8). `"net": true`, `visibility`, `taxCategory` and `showZero` mean what they mean for a line. A `percent` form takes its base among the basket lines: `of` is `previous`, `lower` (with a `level`, §9.2) or a list of basket line ids that come before the line and do not have a higher level; `base` is not allowed, since a basket has no base lines. Amounts are rounded with the tariff rule before any use (§9.3), lines are computed by increasing level and kept in the order of the array. An amount of zero is not a line, a `null` amount gives `price-unavailable`, an `onRequest` price gives `price-on-request` (§9.3).

**A basket rule** is `{ "id", "effect", "message", "when", "on"?, "showOnQuote"? }`, as a rule of §10 with a condition `when` (a `combination` is not allowed); `on`, when given, names a basket line. A rule whose `when` is `true` gives a message `rule`, as in §10.

**What the expressions read.** There is no property, no computed value, no constant and no `quantity` in a basket. An expression of a basket line or rule reads:

- `market`, the market of the basket (below);
- the **items**, through `count(items)`, `present(items)` and the aggregates `sum_of`, `min_of`, `max_of`, `count_of`, `any_of`, `all_of` (§8.6), whose first argument is the name `items`. The second argument is read **in the scope of each item**: its properties, computed values and constants, `quantity`, `market`, `measure.<id>`, `performance.<id>`, `c.<name>` and the other reads of §8.4, plus `item.product` and `item.total` (§8.4). An item whose product does not have a name reads `null` for it;
- the tables (`grid`, `lookup`, `has`) and the other functions of §8.5 and §8.6.

`items.<name>` is not a path (a validation error): the items are read through the aggregates only. The tiers of a fee that falls with a number are a grid with a `floor` axis, whose first value (0 here) gives the cell of "none": `grid(lacquer_fee, n)` with the axis `[0, 1, 2, 3]` is `0.00`, `220.00`, `110.00`, then `0.00` from 3 pieces on. To count **pieces** write `sum_of(items, if e then quantity else 0)`; to count **items** (lines of the quote) write `count_of(items, e)`.

**Input.** A basket is evaluated from `{ "items": [ input, … ], "market"?, "language"? }`. Each entry of `items` is an input of §11.1 (`product`, `stage`, `values`, `components`, `quantity`, …), and an input is evaluated as it is: an item that does not name a `market` has the default market of the tariff, not the market of the basket. `market` (a country code or `null`, §2.7) is the market of the basket lines and rules, by default the `defaultMarket` of the tariff, else none; `language` (§2.7) is the language of the texts of the basket and, for an item that names none, of its texts (it changes no amount). `items` MAY be empty. An item that cannot be evaluated (§11.1) gives an error for the whole basket and no result.

**Result.**

```json
{ "oqf": "0.4", "tariff": { "id": "acme_windows", "version": "2026.1" }, "market": "FR", "status": "ok",
  "items": [ { "product": "window", "…": "the complete result of §12 of each item, in the order of the input" } ],
  "messages": [ { "code": "rule", "rule": "minimum", "severity": "error", "on": "carriage", "text": "…" } ],
  "lines": [ { "id": "carriage", "kind": "fee", "label": "…", "amount": "45.00", "discountCode": "std", "visibility": "customer" } ],
  "itemsTotal": "300.00", "total": "345.00" }
```

- `items`: the result of each item, equal to what `evaluate` gives for that input.
- `messages`: the messages of the basket only (rules, `price-unavailable`, `price-on-request`), in this order; those of the items are in their own results.
- `lines`: the lines of the basket, as the lines of an item (§12), without `scheme`.
- `itemsTotal`: the sum of the `total` of the items (the eco-contribution is outside it, §9.7); `null` when one of them is `null`. `total`: `itemsTotal` plus the amounts of `lines`, rounded with the tariff rule; `null` when `itemsTotal` is `null` or a line of the basket is unavailable or on request. For an empty basket both are zero.
- `status`: `blocked` when a message of the basket, or the status of an item, is an error; otherwise `on-request` when one of them is `request`; otherwise `ok` (§11.2).
- `market`: the market of the basket, present only when there is one.

The amounts of the basket are **list amounts**, before the dealer conditions (§13). A threshold on an amount after the discounts of the dealer is outside 0.3 (§16).

---

## 10. Rules and messages

`rules` is an array of `{ "id", "effect", "message", "when" or "combination", "on"?, "showOnQuote"? }`. A rule has either a condition `when`, or a `combination` (§10.1), never both.

| Effect | Severity | Meaning |
|---|---|---|
| `forbid` | `error` | the configuration cannot be ordered |
| `warn` | `warning` | orderable; the user must see the message |
| `info` | `info` | information, reminder |
| `request` | `request` | the configuration may be possible: the supplier must be consulted |

When `when` is `true`, or when the `combination` gives its message (§10.1), the item gets a message with the rule id. `message` is a message label (§2.3). `on` names the property, component or line the message is about. `showOnQuote: true` asks for the message to be printed on the customer document.

### 10.1 Combinations

Options that exclude one another are common: this motor does not go in that box, this colour is not made with that slat. A `combination` says so as a table, without an expression:

```json
{ "id": "motor_box", "effect": "forbid", "on": "operation",
  "combination": { "of": ["operation", "box_size"],
                   "forbidden": [ ["solar", "small"], ["strap", null] ] },
  "message": "This motor does not fit in this box." }
```

- `of` names two or more distinct properties of the effective definition (not computed values), of any type.
- Exactly one of `forbidden` and `allowed` is present. Each is an array of **tuples**; a tuple has one JSON scalar per property of `of`, in the same order, which is `null` or has the type of its property (a text for a choice or a text property, a number, a boolean). In a tuple, `null` stands for **any value**.
- A tuple **matches** when, for each position that is not `null`, the current value of the property equals the scalar (rule of `==`, §8.3).
- The rule gives its message when every property of `of` has a value (none is `null`: a property that is unset or not visible keeps the rule silent; a boolean always has a value, so `false` is a value) and:
  - with `forbidden`: some tuple matches;
  - with `allowed`: no tuple matches.
- An empty `allowed` gives the message as soon as every property has a value; an empty `forbidden` never gives it; a tuple made only of `null` matches any values.

A combination never removes a value from the allowed values of a property: that is the role of `allowedWhen` (§5.1). A reader MAY use the combinations to show, before the user chooses, which values would be refused.

### 10.2 Built-in messages

Readers also produce these **built-in messages**:

| Code | Severity | `on` | When |
|---|---|---|---|
| `required` | error | the property | a visible property is required and its value is `null` (order-stage properties: only at stage `order`) |
| `out-of-range` | error | the property | a number property has a value below `min`, above `max`, not an integer while `integer` is true, or such that `value − min` (or `value` when there is no `min`) is not a multiple of `step`; or a text longer than `maxLength` |
| `binding-rejected` | error | the property of the child | a locked binding gives a value the child cannot take (§6) |
| `component-count` | error | the component | fewer instances than `min`, or more than `max` |
| `price-unavailable` | error | the line (its id) | a line amount is `null` (§9.3) |
| `price-on-request` | request | the line (its id) | a line has the price `{ "onRequest": true }` (§9.3) |
| `not-sold-in-market` | error | the property, line or component (none for a product); for a component, once, with `instances` (§3.1) | an item is restricted in the market of the evaluation with the mode `block` (or `hide`, for a product), §3.1 |
| `market-warning` | warning | the property, line or component (none for a product); for a component, once, with `instances` (§3.1) | an item is restricted in the market of the evaluation with the mode `warn`, §3.1 |
| `restricted` | error (`hide`, `block`) or warning (`warn`) | the property (none for a product) | a restriction of the dealer conditions reaches the product, or the input forces a restricted option or value, or a value restricted with `warn` is selected (§13.3); it carries `restriction`, `mode`, `by` and `reason` |
| `unstable` | error | none | evaluation did not settle (§11.2) |

---

## 11. Evaluation

Evaluation is a **pure function**: the same tariff and the same input always give the same result. A reader keeps the user's explicit inputs and re-evaluates; it never rewrites them.

### 11.1 Input

```json
{ "product": "bioclim_px", "stage": "quote", "language": "en", "market": "FR", "quantity": 1,
  "values": { "width": 4500, "lighting": "led" },
  "components": { "left_screen": [ { "product": "screen_zip", "values": { "fabric": "s5_grey" } } ] } }
```

`stage` defaults to `quote`, `quantity` to `1` (a number greater than 0: a JSON number or a decimal string), `language` (a locale tag, §2.7) to the default language of the tariff; it is the language of the texts of the result (§2.3, §2.8). `market` (a country code, §2.7, or `null`) to the `defaultMarket` of the tariff, else none (§3.1); the language and the market are independent. A reader MAY receive translation catalogues besides the input (§2.8); they are not part of it and change no result but its texts. `values` holds only what the user explicitly chose or entered; the input of a `number` property is a JSON number or a decimal string. An instance in `components` has `product` (when absent: the first of `accepts`), `values`, `components`, `quantity`.

An input whose product is unknown, whose `stage` is neither `quote` nor `order`, whose `language` is not a locale tag or whose `market` is neither `null` nor a country code (§2.7), or whose `quantity` (or that of an instance) is not greater than 0 is not evaluated: a reader MUST report an error and MUST NOT return a result.

In `values`, `null` for a `choice`, `number` or `text` property is an input: the user chose to put nothing there, on purpose (§11.3). For a `boolean` property `null` has no such meaning, since `false` exists: it has the wrong JSON type.

Inputs that name an unknown property, or have the wrong JSON type, are ignored and listed in `ignored` of the result. An instance whose product is not accepted by its component is ignored and listed as `components.<id>[<index>]`. An input for a property that is not visible is kept silently: it is neither ignored nor rejected. An instance is evaluated at the stage of its parent. The items of a quote or of an order are evaluated together as a basket (§9.9), whose input lists inputs of this section.

### 11.2 Steps

For an item (product, input, optional parent scope):

1. **Definition.** Build the effective definition (§4.1).
2. **Start.** The current value of every property is its bound locked value if any, else its explicit input if any, else `null` (a boolean without input: `false`).
3. **Passes.** Repeat: for each property in effective order, compute its state (§11.3) and store its value as the current value. Stop after a pass in which no property changed its value, its visibility or its list of allowed values (the first pass always counts as a change, so at least two passes run). If 16 passes do not settle, stop and add the message `unstable`.
4. **Components, measures, performances and certifications.** For each component in effective order, determine its instances (§6) and evaluate each one as an item whose parent scope is this item, applying `bind`. The instances are computed in the effective order of the components, then in the order of the instances of each one (for a component placed by the user, the order of the input); none of them depends on another one. Then compute the measures of the item (§4.4): its own measures in effective order, then those that only its instances have, in order of first appearance. Then its performances (§4.5), in effective order, and its certifications (§4.6): those of the effective definition whose `when` is absent or `true`, in effective order.
5. **Messages.** In this order: `unstable`; built-in messages of properties in effective order (for one property: `binding-rejected`, `required`, `out-of-range`); `component-count` messages; the rules in effective order. The `price-unavailable` messages come after them: they are added during step 6.
6. **Lines** (§9), then `unitTotal` and `total`, then the entries of `eco` (§9.7).
7. **Extras.** `orderCode` and `visual` (§12, §12.1).
8. **Status.** `blocked` when the item or any instance below it has a message of severity `error`; otherwise `on-request` when the item or any instance below it has a message of severity `request`; otherwise `ok`.

During the passes, `count(c)` is: for a component placed by the user, the number of instances in the input, at most `max`; for a component with `presentWhen`, `1` when the component is visible and `presentWhen` is `true` with the current values, else `0`.

During a pass, expressions read the **current** values: values already computed in this pass for properties placed before, values of the previous pass (or of the start) for properties placed after. Tariffs SHOULD declare properties so that each one reads only properties placed before it; then two passes always suffice.

### 11.3 State of a property

1. **Visible** when `visibleWhen` is `true`. A property that is not visible has value `null`, origin `hidden`, an empty `allowed` list for a choice, and produces no message and no line.
2. Otherwise, by type:

**choice** — the **allowed** values are those whose `allowedWhen` is `true`, in declared order. The value of a choice is a text (§5.1).
   - a locked binding (§6): `null` gives value `null`, origin `bound` and no message; a text that is an allowed value gives that value (origin `bound`); anything else (a number, a boolean, a text that is not an allowed value) gives `null`, origin `none` and `binding-rejected`;
   - else the explicit input, if it is an allowed value (origin `input`), or `null` (value `null`, origin `input`: the defaults do not apply, nor does an unlocked binding);
   - else the default (§5.5) (origin `default`); an unlocked binding counts as the first default candidate;
   - else `null` (origin `none`).

**number**, **text** — a locked binding (§6): `null` gives `null` and origin `bound`, with no message; a value of the right type gives that value (origin `bound`), with `binding-rejected` when it is outside the bounds; a value of the wrong type gives `null`, origin `none` and `binding-rejected`. Else the explicit input (origin `input`; a `null` input gives the value `null`, and neither the default nor an unlocked binding applies), else the default (origin `default`), else `null` (origin `none`). An explicit value outside the bounds is kept as entered and gives `out-of-range`; a reader never clamps silently.

**boolean** — the same, ending with `false` (origin `none`) instead of `null`; a locked binding that gives `null` or a value of the wrong type gives `false`.

An explicit `null` on a property with a locked binding is reported in `rejected`, like any input on it. `required` applies to the value `null` whatever its origin.

A default candidate whose value is `null` or has the wrong type for the property does not apply: for a choice, a number, a boolean or `null` designates no value, so such a candidate does not apply; use `text()` to turn a number into a value id.

When an explicit input is not used (choice value not allowed), the result reports it in `rejected` so that the reader can tell the user; the input itself stays in the reader's memory and applies again if it becomes allowed.

---

## 12. Result

```json
{ "oqf": "0.4",
  "tariff": { "id": "acme_outdoor", "version": "2026.2" },
  "product": "bioclim_px", "stage": "quote", "market": "FR", "quantity": 1, "status": "ok",
  "properties": [
    { "id": "width", "visible": true, "value": 4500, "origin": "input" },
    { "id": "lighting", "visible": true, "value": "led", "origin": "input", "allowed": ["none", "led"] } ],
  "components": [ { "id": "left_screen", "instances": [ { "product": "screen_zip", "…": "…" } ] } ],
  "messages": [ { "code": "rule", "rule": "max_area", "severity": "error", "on": "width", "text": "…" } ],
  "lines": [ { "id": "base", "kind": "base", "label": "…", "amount": "9140.00", "discountCode": "pergola", "visibility": "customer" } ],
  "unitTotal": "9630.00", "total": "9630.00",
  "eco": [ { "scheme": "FR-REP-PMCB", "taxCategory": "standard", "unitAmount": "5.58", "total": "5.58" } ],
  "measures": [ { "id": "weight", "unit": "KGM", "value": 310, "total": 310 } ],
  "performances": [ { "id": "wind_resistance", "value": 90, "unit": "KMH" } ],
  "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 14351-1" } ],
  "steps": [ { "id": "dimensions", "complete": true } ],
  "orderCode": "PX-4500x3500", "visual": { "type": "pergola/bioclimatic" },
  "ignored": [], "rejected": [] }
```

- The result of a tariff alone is described by `result.schema.json`; it is what an order carries (Part 2 §2). A result obtained with dealer conditions or supplier agreements (§13) has more members and is described by `priced-result.schema.json`.
- `currency`: optional, the ISO 4217 code of the currency of the amounts, at the root of the result of an item or of a basket. A reader writes it in the result of a tariff whose `oqf` is `0.3` or later, and not for an earlier one. When present it MUST be the `tariff.currency` of the tariff.
- `status`: `blocked`, `on-request` or `ok` (§11.2).
- `market`: the market of the evaluation (§3.1), present only when there is one; it is the market of every instance. `hidden`: `true` when the product is restricted in the market with the mode `hide`; absent otherwise.
- `properties`: every property of the effective definition, in order. Numbers are JSON numbers when they have at most 15 significant digits, else decimal strings. `allowed` is present for choices. `restrictions` is present when restrictions of the dealer conditions grey out or flag the property or some of its values (§13.3); it is a member of a priced result only.
- `messages`: a rule message has `code` `rule`, `rule` (the rule id), `text` (the message label in the requested language, placeholders replaced) and `showOnQuote: true` when the rule asks for it; a built-in message has its code and MAY have a `text` chosen by the reader. `severity` (`error`, `warning`, `info` or `request`) is always present. `on` is the property, component or line concerned. A market message about a component also has `instances` (§3.1): the expanded ids of its positions that have an instance, or the ranks of its instances.
- `lines`: own lines only; `kind` is `base`, `option`, `fee` or `eco`; amounts are decimal strings with the number of decimals of the rounding step. A line that is unavailable or on request is not listed. A net line carries `"net": true` (§9.6). An eco line carries its `scheme` (§9.7), and a line carries its `taxCategory` when it has one (§9.8).
- `unitTotal` and `total` do not include the eco lines (§9.3).
- `eco`: the eco-contribution per scheme (§9.7), present only when there is an entry; the amounts are decimal strings, or `null`.
- `measures`: `[ { "id", "unit", "value", "total" } ]` (§4.4), present only when the item or one of its instances defines a measure. `value` is the measure for one unit, instances included, and `total` is `value × quantity`; numbers are written as the numbers of `properties`: JSON numbers when they have at most 15 significant digits, else decimal strings; `null` when the measure is `null`.
- `steps`: `[ { "id", "complete" } ]` (§5.7), the steps of the effective definition in order, present only when the item has at least one step. `complete` is a boolean. The label and the groups of a step are not in the result. The steps of the instances are in their own results.
- `performances`: `[ { "id", "value", "unit"?, "unitText"?, "standard"? } ]` (§4.5), in the order of the effective definition, present only when the item defines at least one. `value` is a number, written as the numbers of `properties`, or a text, or `null`; `unit`, `unitText` and `standard` are those of the definition, present when it has them. The label and the description are not in the result. The performances of the instances are in their own results: the item lists only its own.
- `certifications`: `[ { "id", "scheme", "label"?, "reference"?, "level"?, "validTo"? } ]` (§4.6), the certifications of the item that apply (§11.2 step 4), in the order of the effective definition, present only when there is one. `label` is the text of the requested language (§2.3), the technical wording first. `media`, `url` and `when` are not in the result. The certifications of the supplier and of the ranges are not copied into any result. The certifications of the instances are in their own results.
- `components`: every component, with its instances as complete results (without `oqf` and `tariff`). A component with positions appears once per position, with its expanded id, and carries also `of` (the id written in the tariff) and `position` (§6). An entry carries `assembly` (`integrated` or `supplied`) when the component declares it (§6), whether or not it has instances.
- `orderCode` and `visual` are present only when the product defines them. `orderCode`: the product's `orderCode` message label with placeholders replaced. `visual`: the effective `visual` object of the product (§12.1) in which every string is an expression replaced by its value (objects and arrays are walked; other JSON values are kept), except the top-level members `type`, `supplier` and `model`, which are texts.

- `ignored`: for the item itself, the ids (strings) of the entries of its input `values` that were ignored (§11.1), in input order, then the entries `components.<id>[<index>]` of its input that were ignored, in the effective order of the components, then in the order of the entries. An instance lists its own.
- `rejected`: `{ "property", "value" }` for each explicit input that was not used: a choice value that is not allowed, an input for a property with a locked binding (§6, §11.3), or an input for an option restricted with `hide` or `block` (§13.3).

This object is the **configured item**: it is what a quote stores, what is signed, and what an order sends.

### 12.1 Visual descriptor

`visual` is the data a program needs to draw the configured product: a picture, a plan, a 3D model. It is an object that a product, or a block, MAY define; the format fixes how it is computed and four reserved members, and leaves the rest to the profiles.

- **Computation.** In the result, every string of `visual` is an expression evaluated in the scope of the item (§8), objects and arrays are walked, other JSON values are kept. As a JSON tree cannot be used there (§8.7), expressions are written in the text form.
- **Reserved members**, at the top level of `visual`, are **literal** texts, not expressions (so `type` is written `"pergola/bioclimatic"`, not `"'pergola/bioclimatic'"`):
  - `type` is the **type path** of the product: lower-case tokens (letters, digits, hyphens) separated by `/`, from the general to the specific, at most 128 characters: `pergola/bioclimatic`, `window/casement/2-leaf`. A renderer SHOULD choose its drawing by the longest prefix of the path that it knows, so that it still draws a `window` when it meets a `window/tilt-turn` it has never seen. A product has one type: it is part of the definition of the product, not of a configuration.
  - `supplier` and `model` are optional texts of at most 128 characters that name the maker and the model, for a renderer that has drawings of its own.
  - `fidelity` is optional and is one of `realistic`, `similar`, `example`. It is what the author guarantees of the visual data: `realistic`, the drawing built from the data shows what will be delivered; `similar`, it shows a product of the same kind, near to the one configured; `example`, it shows an example that is not the configured product. When it is absent the author declares nothing. A validator MUST refuse another text. A program that shows a picture that this format does not describe (an image that is not drawn from the members of the `visual`, a generic photograph) SHOULD mark it as non-contractual; the format does not specify the wording.
- **All other members are free parameters**: dimensions, colours, counts, nested objects and lists, named by the author. The profiles (published separately) recommend, for each type, the common members, their units and their meaning, so that a renderer understands the `visual` of any supplier that follows them.
- **Blocks.** A block MAY define `visual`. The `visual` of the effective definition (§4.1) is built member by member at the top level, in the order of the blocks and then the product: a later member replaces the earlier one with the same name as a whole (the objects are not merged).
- **Components.** The result of every instance of a component carries the `visual` of its own product. A parent that wants a parameter of a child reads it with `c.<name>` (§6).

### 12.1.1 Common members (recommended)

The members below are **recommended** for every profile: when a product has something to say about them, it SHOULD use these names, so that a program can read the `visual` of any supplier. They are all **optional**, a profile MAY add its own, and none of them is required by this specification. As the other members, they are expressions (a text is written between quotes, §8.1). The semantic codes (§5, `semantic`) stay optional too: no member here needs one.

- `environment`: what the product is set in. `support`, one of a small open vocabulary (`house`, `wall`, `terrace`, `road`, `ground`, `roof`, `window-opening`; a program that does not know a word ignores it, and an author MAY use another one); `reveals`, `{ "left", "right" }`, the width of the reveals in mm; `lintel`, the height of the lintel in mm; `depth`, the depth of the opening or of the wall in mm; `mounting`, the way the product is fixed (the words of the profile, as `facade` or `reveal` for a roller shutter); `wallFinish`, a colour (`{ "ral" }` or `{ "hex" }`, with `finish` if wanted).
- `placement`: where an accessory or an option is put on the product it belongs to (a component, §6, or an option). `anchor` is a place on a grid of three by three: `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom`, `bottom-right`, seen from the exterior; `side` is the side of the product, **named as it is named in the entry** of the product (`L1`, `W2`, `left`: no renaming is imposed).
- three layers of dimensions, each `{ "width", "height", "depth"? }` in millimetres, each optional: `opening`, the opening as measured on site; `ordered`, the dimensions of the order; `overall`, the outer dimensions of the product with everything on it. The same product may give two or three of them, and a program must not guess one from another.
- `sides`: the sides of the product, named as they are in the entry (for instance `L1`, `L2`, `W1`, `W2` for the walls of a pergola), an object whose keys are those names and whose values describe what is on each side (a list of items, each one with its own `placement`).

A name already given by a profile of the product (`mounting` of a roller shutter, `width` and `height`) is the one of the profile: these members complete the profiles, they do not replace them.

A `visual` never changes a calculation. It is compared as JSON in the conformance cases (§14), and not in an order check (Part 2 §4).

### 12.2 Changes of the visual (informative)

A program that draws a configuration again after each change of an input does better to redraw only what changed. A reader SHOULD be able to give the difference between two results of the same product, a previous one and the next, as a **JSON Patch** (RFC 6902) limited to the operations `add`, `remove` and `replace`, and to the `visual` trees.

The patch is applied to the **visual tree** of the previous result: `{ "visual"?, "components"? }`, where `visual` is the `visual` of the item and `components` is an object that maps each component id to the list of the visual trees of its instances, in order (it is absent for a product without component). The paths are JSON Pointers (RFC 6901):

- `/visual/...` for the item itself;
- `/components/<id>/<index>/visual/...` for an instance, `<index>` counting from 0 in the list of the instances; and `/components/<id>/<index>/components/...` for the instances of an instance;
- an instance that appears or disappears is one operation on `/components/<id>/<index>`.

An empty patch means that nothing has to be redrawn. The patch changes no result and takes no part in the conformance cases. The reference reader offers `diffVisual`.

### 12.3 From the drawing to the tariff (informative)

A program that draws the product MAY let the user act on the drawing: pull one side of a pergola, move a divider, pick a colour on the model. This is a feature of that program and this specification does not require it. What it proposes is a **change of an input** (the same members as `values`, §11.1), and it is not drawn as a fact: the program submits the changed input to the reader, which evaluates it as it does any other input (§11). The result tells the program what it needs: the `messages` say whether the change can be made (a rule that forbids it gives an `error`, §10), and the `properties` (with `allowed`, the values still allowed, for a choice), the `lines` and the totals give the new possibilities and the new price. The format gives no function that lists the permitted values of a number property: the program reads the `out-of-range` message, or the definition. The program shows the new `visual` of the result, or leaves the previous input in place when the result refuses the change. The format has no separate function for this, and the reader keeps the input it was given (§11).

### 12.4 Presenting components (informative)

A configured item is **one article**, and its instances are part of it. A bay block (a window shortened by the height of a roller-shutter box, with the shutter built into its frame) is one product with a component, not two products: showing the shutter as a second article, with its own quantity, would let a reader think that it has to be made or ordered apart. A program that displays a quote, a summary or an order SHOULD therefore follow these rules; the format fixes no wording.

1. **Under the parent.** Show the instances **under** their parent, inside the same article, at any depth. Do not show an instance as an article of its own, with its own article line, quantity, delivery or production order.
2. **Quantity per parent.** The `quantity` of an instance (§11.1) is the number of that instance **for one unit of the parent**: two side screens in a pergola is one instance with `quantity` 2 (or two instances), whatever the quantity of the article. The quantity of the article is that of the parent; for 3 pergolas the program shows 3 pergolas, each with its 2 screens, not a line of 6 screens.
3. **Wording.** An instance of a component with `assembly` `integrated` reads "of which a roller shutter, integrated" (or "including ... built in"); `supplied` reads "with ... supplied" (or "delivered with"); without `assembly`, a plain "with". The program chooses and translates the words.
4. **Price.** The program MAY show the lines and the `unitTotal` of an instance under its parent, or show the parent's price alone and list the instances as included; both are correct. In both cases the amount of the article is the `unitTotal` of the parent (and its `total` is that unit total times the quantity of the article), and **that `unitTotal` already includes the `total` of every instance** (§9.3): a program that shows the instances' prices MUST NOT add them a second time to the amount of the article.

Measures, performances, certifications and the visual of an instance stay in its own result (§12); the program may show them under the instance or merge them as it sees fit.

---

## 13. Dealer conditions

Conditions are **not** part of a tariff. When a reader applies them it MUST do so line by line:

```json
{ "oqf": "0.4", "supplier": "acme",
  "validFrom": "2026-03-01", "validTo": "2026-12-31",
  "codes": { "pergola": { "discounts": ["38.5", "5"], "coefficient": "2.2" },
             "*":       { "discounts": [],             "coefficient": "2" } } }
```

For a line with amount `a` and discount code `k` (the entry `*` applies to codes not listed):

- `purchase = round(a × Π(1 − dᵢ / 100))`
- `sale = round(purchase × coefficient)`

For a **net** line (§9.6) the discounts do not apply: `purchase = a`, and `sale = round(purchase × coefficient)`; the discount code still gives the coefficient. An **eco line** (§9.7) is passed on to the buyer at exactly the same amount: neither discount nor coefficient applies, whatever its discount code, and `purchase = sale = a`.

with the tariff rounding rule. `discounts` are percentages, each from 0 to 100, both included, and `coefficient` is a factor strictly greater than 0; they are written as numbers or decimal strings (§2.2). A reader MUST refuse conditions that are outside these bounds. A code that is neither listed nor covered by `*` gets no discount and coefficient 1, and so does a rule without `coefficient`. Several conditions documents, of the supplier, of a program and of the dealer, are applied in cascade as **layers** (§13.4). Applying conditions adds `purchase` and, for customer lines, `sale` to each line, and `purchaseUnitTotal`, `purchaseTotal`, `saleUnitTotal`, `saleTotal` to each item (instances included, as in §9.3). `purchaseUnitTotal` is the sum of the rounded `purchase` of the lines of the item other than eco lines (the eco-contribution is outside the totals, §9.3), plus the `purchaseTotal` of each instance; `purchaseTotal = round(purchaseUnitTotal × quantity)`; `saleUnitTotal` and `saleTotal` likewise. Dealer lines (§9.5) have a purchase price and no sale price. The lines of a **basket** (§9.9) are treated in the same way, with the code of the line (a net line, a dealer line, an eco line as above); the items of the basket are treated as above, and the basket gets `purchaseTotal` and `saleTotal`: the sum of the `purchaseTotal` (`saleTotal`) of its items and of the `purchase` (`sale`) of its own lines, rounded; `null` when its `total` is `null`.

The priced result is described by `priced-result.schema.json`.

`supplier` MUST be the `supplier.id` of the tariff the conditions are applied to; a reader MUST refuse the conditions otherwise. `validFrom` and `validTo` are the dates between which the supplier grants the conditions, both ends included: they are for the program that chooses the conditions, and the reader applies the conditions it is given. When the program also gives the reader the date of the order at the supplier (§13.2), a reader MUST refuse conditions whose `validFrom`–`validTo` does not contain that date: conditions out of their period are never applied quietly. The optional member `whiteLabel` is the decision of the supplier for this dealer on the use of its name (Part 5 §5.2); only a document of the layer `supplier` (§13.4) may carry it, and it changes no amount.

**Dated discounts.** A discount valid between two dates is written in one of two ways. Conditions that change as a whole (a new price list of the dealer every year) carry `validFrom` and `validTo`, and the program gives the date. A discount for part of the year on part of the tariff (an autumn promotion on a range, a month on a colour) is an advantage of a supplier agreement with a `period` (§13.1): out of its period it is not applied, and the trace says so (`out-of-period`). The conformance cases `discount-in-period` and `discount-out-of-period` (`conformance/0.1/valid/dealer-restrictions`) show the second way.

A supplier may also grant advantages that depend on a season, a client or a code, on the purchase price: they are in supplier agreements (§13.1). The conditions MAY also hold **restrictions**: products, ranges, options and values the dealer may not quote (§13.3).

### 13.1 Supplier agreements

Dealer conditions (§13) are one set of discounts and coefficients per dealer. A supplier also grants **advantages** that depend on a season, a client, a market or a code typed at a trade show: a promotion on a range, a discount on a colour, a negotiated net price for a model, a franco for a country, a fee offered for a month. An **agreement** is a document that holds such advantages. Like the conditions it is kept outside the tariff, and it is **not** a new kind of price: it acts on the **purchase price** only, in the same pass as the conditions. A list amount is never changed; the sale price follows the purchase price through the coefficient (§13), so an advantage lowers the sale price too.

```json
{ "oqf": "0.4",
  "agreement": { "id": "be-autumn-2026", "version": "1",
                 "label": { "en": "Belgium, autumn 2026" },
                 "validFrom": "2026-09-01", "validTo": "2026-12-31" },
  "supplier": "demo",
  "tariff": { "id": "demo_screens", "versions": ["2026.1"] },
  "for": { "markets": ["BE"] },
  "advantages": [
    { "id": "autumn-screens",
      "label": { "en": "Autumn promotion: screens" },
      "period": { "from": "2026-09-01", "to": "2026-10-31" },
      "target": { "range": "screens" },
      "effect": { "discount": [5] },
      "combine": { "mode": "best", "group": "season" } },
    { "id": "franco-be-300",
      "target": { "basketLine": "transport" },
      "when": "sum_of(items, item.total) >= 300",
      "effect": { "waive": true } } ] }
```

| Member | Meaning | Required |
|---|---|---|
| `oqf` | specification version | yes |
| `agreement` | `id` (a key, §2.1), `version` (a text of at most 32 characters), `label`, and the dates `validFrom` and `validTo` between which the agreement is in force (both ends included) | `id`, `version` yes |
| `supplier` | the supplier that grants it: the `supplier.id` of the tariff | yes |
| `tariff` | `id` of the tariff it is for, and `versions`: the tariff versions it is for (absent: every version) | `id` yes |
| `currency` | the ISO 4217 code of the amounts of the agreement (`netPrice`, `amountOff`, the cells of its tables). When present it MUST be the `tariff.currency` of the tariff, else the agreement is refused. An agreement with a fixed amount SHOULD carry it | no |
| `for` | who it is for: `dealers` (dealer identifiers), `groups` (names of dealer groups, chosen by the supplier), `markets` (country codes, §3.1). Every member given MUST hold, and one entry of its list is enough; a member that is absent means everybody | no |
| `activation` | how the whole agreement is switched on (below) | no |
| `tables` | grid tables (§7.1) that the net prices read, by identifier | no |
| `advantages` | the advantages, at least one | yes |

An **advantage** has:

| Member | Meaning | Required |
|---|---|---|
| `id` | a key, unique in the agreement | yes |
| `label` | a label (§2.3) | no |
| `period` | `{ "from"?, "to"? }`: the dates between which the advantage applies (both ends included), inside those of the agreement | no |
| `target` | the lines it reaches | yes |
| `when` | an expression (§8) that must be true: it reads what a `when` of a line reads (§9.1) for an item line, and what a basket rule reads (§9.9) for a basket line; absent means true | no |
| `effect` | what it does: exactly one of the effects below | yes |
| `visibility` | `dealer` (default) or `customer`: whether the advantage may be mentioned to the end customer | no |
| `combine` | `{ "mode": "stack" \| "best" \| "exclusive", "group"? }`; default `stack`. `group` is required with `best` and refused otherwise | no |
| `priority` | an integer, default 0: the order of processing (smaller first) | no |
| `activation` | how this advantage is switched on, as the agreement's | no |

**Target.** An object with at least one of these members; a member holds a text or a list of texts (one is enough), and every member given MUST match.

| Member | The line … |
|---|---|
| `all` | is any line that is not an eco line (`true`, alone) |
| `product` | belongs to an item, or an instance, of this product |
| `range` | belongs to a product of this range or of a range below it (§3) |
| `property`, `value` | is the line of this property; with `value`, the property has this value selected (`value` needs `property`) |
| `semantic` | is the line of a property, or of its selected value, whose semantic code is this one or is below it, by whole segments (`operation.motor` reaches `operation.motor.radio`, not `operation.motorised`) |
| `discountCode` | has this discount code |
| `line` | has this line id |
| `kind` | has this kind: `base`, `option` or `fee`; never `eco` |
| `basketLine` | is this line of the basket (§9.9); it is not combined with a member that reads an item line |

An eco line (§9.7) is never reached: neither by `all` nor by any member, and a target of kind `eco` is invalid.

**Effects.** Exactly one of:

| Effect | Meaning |
|---|---|
| `discount` | a list of percentages, each above 0 and at most 100, applied in cascade like those of the conditions |
| `netPrice` | the purchase price of the line is this amount, in place of what the tariff and the conditions give: a decimal string, or `{ "grid": <table of the agreement>, "at": [expressions] }` that reads a grid like `grid` (§8.6), one expression per axis. A cell that is `null` or absent gives no price: the advantage does not apply to that configuration |
| `waive` | the purchase price of the line is 0 (`true`) |
| `amountOff` | an amount, above 0, taken off the purchase price; the result is never below 0 |
| `message` | a label (§2.3) that is only recorded in the trace: no price changes |

**Applying agreements.** A reader that applies agreements is given the agreements, in the order the program chose, and a **context** from the program: the date (§13.2), the dealer identifier, the groups of the dealer, the market, the codes typed and the advantages chosen by the dealer. Nothing here reads a clock or an identity: the reader applies what it is given. It treats each line of the result, instances and basket included, as follows; an eco line is not touched.

1. **Agreements and advantages in force.** An agreement is *inactive* when one of these holds, checked in this order, and the first gives its reason: its `activation` is not met (`code-missing`, `not-chosen`, below); `for.dealers`, `for.groups` or `for.markets` does not hold (`not-for-dealer`, `not-for-group`, `not-for-market`); its tariff id or version is not that of the result (`wrong-tariff`); the date is outside `validFrom`–`validTo` (`out-of-period`). An advantage of an active agreement is inactive in the same way for its own `activation` and `period`. A date is required as soon as one agreement, or one advantage, has a period.
2. **Candidates.** The candidates of a line are the advantages in force whose `target` matches the line and whose `when` is true, in this order: smaller `priority` first, then the order of the agreements given to the reader, then the order of the advantages in the document. A `netPrice` that gives no price is dropped (`no-price`).
3. **Net lines.** A net line (§9.6) takes no discount of any kind, so a `discount` and an `amountOff` are refused for it (`net-line`). An advantage whose `target` names the line (`line` or `basketLine`) MAY replace its price with a `netPrice` or cancel it with `waive`; a target that only reaches it by `all`, `product`, `kind` and the like does not.
4. **Combination.** If a candidate is `exclusive`, the first one wins and every other candidate is refused (`exclusive`). Among the candidates of one `best` group (the group is shared by all the agreements), only the one that leaves the lowest purchase price alone is kept, the first in order if they tie; the others are refused (`best-of:<group>`). Then, if a `netPrice` or a `waive` remains, the first one wins and the others are refused (`net-price`, `waived`): a net price is never added to a discount. A `message` is never refused.
5. **Price.** The purchase price starts from the line amount with the discounts of the conditions (§13), **not rounded**. The remaining candidates are applied in order: a `discount` multiplies, an `amountOff` subtracts (to 0 at least), a `waive` gives 0, a `netPrice` gives its amount (rounded with the rounding rule of the tariff). The result is rounded **once**, with the tariff rounding rule: `purchase = round(a × Π(1 − dᵢ / 100) …)`, the discounts of the conditions first, then the steps of the agreements. `sale = round(purchase × coefficient)` as in §13. The totals are those of §13, computed from these `purchase` and `sale`.

**Result.** When a reader applies agreements, each line carries, besides `purchase` and `sale`, `benefits`: the candidates of that line in order, each `{ "agreement", "advantage", "label"?, "effect", "value", "visibility", "status": "applied" | "refused", "reason"?, "by"? }`. For a refused one `reason` is as above and `by` names the winning `{ agreement, advantage }` when there is one; for an applied one that changes the price, `purchaseBefore` and `purchaseAfter` give the amounts around it (rounded for reading: only the last rounding counts). `value` is the discounts, the amount, `true`, or the text of the message in the language of the input. The result as a whole carries `agreements`, one entry per agreement given, in that order: `{ "id", "version", "appliedOn"?, "status": "active" | "inactive", "reason"?, "applied": [advantage ids], "refused": [{ "advantage", "reason" }], "inactive": [{ "advantage", "reason" }] }`. An advantage that did not apply is in `inactive` with `out-of-period`, `code-missing`, `not-chosen`, `no-target` (no line matches), `condition-false` (it reached a line but its `when` was never true) or `no-price`. `appliedOn` is the date the program gave. With no agreement given, the result is exactly that of §13.

**Activation.** `automatic` (default): the advantage or agreement is in force. `code`: it is in force when the program passes a code that matches `codeSha256`; the member `hint` is a label that tells where to find the code. `dealer-choice`: it is in force when the dealer chooses it, the program passing the identifier of the agreement or of the advantage. The fingerprint is the SHA-256, in hexadecimal, of the UTF-8 text `<agreement.id>:<CODE>`, `CODE` being the code typed without the spaces around it and in upper case. It keeps the codes from being read in the file; it does not keep a short code from being guessed: what protects the supplier is that it recalculates the order (§13.2, Part 2).

**Supplier and validity.** A reader MUST refuse an agreement whose `supplier` is not the `supplier.id` of the tariff, and an invalid agreement (§15 rule 12). Agreements say nothing about which advantages a dealer should be offered: the program chooses the agreements it gives to the reader.

### 13.2 The date of an agreement (informative)

The date that counts for a period is **the date on which the order is launched at the supplier**, not the date of the quote and not the date on which the customer signs. The reader receives it from the program (§13.1) and never reads a clock. Between a quote and the launch of the order a customer takes time to decide: a program that quotes with agreements MAY plan an order date for that, today plus a delay that the dealer sets (a month, for example), price the quote with that date, and warn the dealer when a promotion ends before it. This section describes the use; it imposes nothing, and the format keeps no planned date: the dealer's program does.

### 13.3 Restrictions

A supplier does not let every dealer quote everything: a product is not sold in a country, a dealer does not have the training for a motor, a value is being withdrawn. A program may also withdraw what it does not support, and a dealer may decide for itself not to quote a product. The conditions (§13) MAY carry these as **restrictions**: a list of what a dealer may not quote, and how a program shows it. A restriction never changes an amount: it greys out, removes or flags a product, a range, an option (a property) or a value of an option, during the evaluation (§11) and in the listing of the products (§3.1).

```json
{ "oqf": "0.4", "supplier": "veltra",
  "codes": { "*": { "discounts": ["40"], "coefficient": "2" } },
  "restrictions": [
    { "id": "no-xl", "target": { "product": "awning_xl" }, "mode": "hide", "reason": "not-offered" },
    { "id": "screens-be", "target": { "range": "screens" }, "markets": ["BE"], "mode": "block", "reason": "market",
      "message": { "en": "Screens are not sold in Belgium through this dealer.", "fr": "Les screens ne sont pas vendus en Belgique par ce revendeur." } },
    { "id": "radio-gone", "target": { "property": "operation", "value": "radio" }, "reason": "discontinued",
      "message": "Radio motor discontinued: choose the wired motor." },
    { "id": "no-led", "target": { "property": "led" }, "mode": "hide", "by": "dealer", "message": "We do not quote LED strips." },
    { "id": "anthracite-delay", "target": { "property": "color", "value": "anthracite" }, "mode": "warn", "by": "program",
      "message": "Anthracite: six weeks of delay." } ] }
```

| Member | Meaning | Required |
|---|---|---|
| `id` | a key (§2.1), unique in the document; it is echoed in the result | yes |
| `target` | what is restricted (below) | yes |
| `mode` | `hide`, `block` or `warn`; default `block` | no |
| `by` | who decided it: `supplier` (default), `program` (the quoting software, for what it does not support) or `dealer` (the dealer for itself); it changes nothing to the effect and lets a program say where the restriction comes from | no |
| `reason` | a key that classifies the reason, for programs: `market`, `not-offered`, `discontinued`, `training`, `season`, `dealer-choice` and the like; open | no |
| `message` | a label (§2.3): the reason shown to the user, in the language of the evaluation (§2.7, falling back as any label does) | no, SHOULD |
| `tariff` | the id of the tariff the restriction is for; absent: every tariff of the supplier | no |
| `markets` | country codes (§2.7): the restriction applies only when the market of the evaluation is one of them | no |
| `exceptMarkets` | country codes: the restriction applies only when the market of the evaluation is none of them | no |
| `period` | `{ "from"?, "to"? }`: the dates between which the restriction applies, both ends included | no |

**Target.** An object with at least one of `range`, `product`, `property` and `value`; each holds a text or a non-empty list of texts (one is enough), and every member given MUST match:

- without `property`, the target is **products**: the products named by `product`, or held by a range named by `range` or by a range below it (§3), or both when both are given. A range named alone is restricted in the listing too;
- with `property` and without `value`, the target is **an option**: that property, in the products that `product` and `range` reach (every product that has it when neither is given);
- with `property` and `value`, the target is **a value of an option**: that value of that property, in the same products.

A restriction of a product reaches every item of it, the instances of a component included (§6). A product held by several ranges is reached by a restriction of any of them: it names the products the range holds, whereas a market restriction (§3.1) limits one way of access.

**When a restriction applies.** It applies when its `tariff`, if any, is the id of the tariff evaluated, when the market of the evaluation (§3.1) is in `markets` or not in `exceptMarkets`, if either is given, and when the date given by the program (§13.2) is in `period`, if it is given. With no market (`null`), a restriction that has `markets` or `exceptMarkets` does not apply: the evaluation is market-agnostic, as in §3.1. A date is required as soon as a restriction whose `tariff` and markets hold has a `period`: a reader MUST refuse to evaluate without it, even when the period would not reach the item. Several restrictions may reach the same thing: the strictest mode wins (`hide`, then `block`, then `warn`), and among those of that mode the first in order (the documents in the order given, then the order of `restrictions`).

**Effects.**

| Mode | Value of an option | Option (property) | Product, and the range that holds it |
|---|---|---|---|
| `hide` | not in `allowed`; listed in the `restrictions` of the property with the mode `hide`, so that a program leaves it out | not visible (§11.3): the value `null`, no line, as when `visibleWhen` is false | not listed (§3.1); an item of it is `blocked` with the message `restricted` and carries `"hidden": true` |
| `block` | not in `allowed`; listed in the `restrictions` of the property, with its reason (greyed out) | visible, with the value it has without input (its default, §5.5) and its lines; listed in `restrictions`; it cannot be changed | listed with `available: false` and its `restriction`; an item of it is `blocked` with the message `restricted` |
| `warn` | allowed; listed in `restrictions`; when selected, the message `restricted` (warning) | visible and free; listed in `restrictions`; an input for it gives the message `restricted` (warning) | listed and orderable with its `restriction`; an item of it has the message `restricted` (warning) |

**Forcing a restricted choice.** An input that gives a value restricted with `hide` or `block`, or a value to an option restricted with `hide` or `block`, is never used: it is listed in `rejected` (§12), the property takes the value it has without that input, and the item gets the message `restricted` (error) on the property, with the reason. The item is then `blocked` (§11.2): a reader never prices a restricted choice as if it were allowed, and never drops it in silence.

**Defaults.** A value restricted with `hide` or `block` is not allowed, so it is never chosen by a default (§5.5): a `default` that names it is skipped and the next candidate is tried, and `first` takes the first value that is still allowed. When no candidate remains the property has no value, and `required` applies as usual: a program that restricts the only value of a required option makes the item incomplete, and says so. A value restricted with `warn` may be a default; it then gives its warning. A locked binding (§6) that gives a restricted value gives `binding-rejected`, as for any value that is not allowed.

**The message `restricted`.** Its severity is `error` for `hide` and `block`, `warning` for `warn`; `on` is the property (none for a product); it carries `restriction` (the id), `mode`, `by`, `reason` when there is one, and `text`: the `message` of the restriction in the language of the evaluation, else a text of the reader that names what is restricted.

**In the result.** The entry of a visible property (§12) carries `restrictions` when the property is restricted with `block` or `warn`, or one of its values with any mode: one entry per restriction, the one of the property itself first (without `value`), then those of its values in the order of the values, each `{ "value"?, "restriction", "mode", "by", "reason"?, "text"? }`. A program leaves out a value whose entry has the mode `hide`, shows one with `block` greyed out with its `text`, and flags one with `warn`; a value that is not allowed for another reason (`allowedWhen`, §5.2) has no entry, and the program shows it as it does without restrictions. An entry of the listing (§3.1) carries `restriction`, the same object without `value`, and `available: false` for `block`.

**Order with the prices.** The restrictions act during the evaluation, before any price: what is hidden produces no line, what is blocked keeps its default. The discounts and coefficients of the same conditions (§13) and the agreements (§13.1) apply afterwards to the lines that remain, exactly as without restrictions. A reader that applies conditions with restrictions to a result MUST have evaluated it with them.

**Several documents.** A reader MAY be given several conditions documents at once (those of the supplier, of the program and of the dealer): their restrictions add up, the strictest mode winning, and their discounts are applied in cascade (§13.4). Every document MUST be valid (§15 rule 13) and of the supplier of the tariff, or the reader refuses to evaluate.

**Version.** Restrictions have been part of the format since 0.1 and add the member `restrictions`; conditions without it are read as before. A reader that does not implement this section MUST refuse conditions that have `restrictions`, rather than ignore them: a restriction ignored is a product quoted that should not be.

---

### 13.4 Layers of conditions

The conditions of a dealer often come from more than one hand: the supplier grants its discounts, a program or a buying group adds its own, and the dealer adds a discount of its own and sets its sale coefficient. Each writes a conditions document (§13) and names its **layer**. A reader given several documents applies them together, one after the other: the discounts **add up in cascade**, and so do the restrictions.

```json
[ { "oqf": "0.4", "id": "veltra-dealers-2027", "layer": "supplier", "supplier": "veltra",
    "validFrom": "2027-01-01", "validTo": "2027-12-31",
    "codes": { "pergola":   { "discounts": ["35"], "coefficient": "1.8" },
               "accessory": { "discounts": ["20"], "coefficient": "2" } } },
  { "oqf": "0.4", "id": "buying-group", "layer": "program", "supplier": "veltra",
    "codes": { "*": { "discounts": ["3"] } } },
  { "oqf": "0.4", "id": "dealer-own-2027", "layer": "dealer", "supplier": "veltra",
    "validFrom": "2027-01-01", "validTo": "2027-06-30",
    "codes": { "pergola": { "discounts": ["2.5"], "coefficient": "2.2" } } } ]
```

| Member | Meaning | Default |
|---|---|---|
| `layer` | who holds the conditions: `supplier`, `program` or `dealer` | `supplier` |
| `id` | a key that names the document in the trace | none |

**Order.** The layers are applied supplier, then program, then dealer, whatever the order in which the program gives them; documents of the same layer are applied in the order given.

**Discounts.** For a line with amount `a` and discount code `k`, each layer applies the discounts of its rule for `k` (the code, else `*`, else none), after those of the layers before it, and the result is rounded **once**, with the tariff rounding rule:

- `purchase = round(a × Π over the layers Π(1 − dᵢ / 100))`

A net line and an eco line take no discount of any layer (§13). Supplier agreements (§13.1) act after all the layers, on the same unrounded amount, before that one rounding (§13.1).

**Coefficient.** The sale coefficient of a line is the `coefficient` of the **last** layer, in the order above, whose rule for its code gives one; 1 when no layer does. A dealer that writes its own coefficient thus replaces the one the supplier recommends, and a layer that only adds discounts (a buying group) leaves the coefficient out. `sale = round(purchase × coefficient)` as in §13. A rule MAY leave `coefficient` out, in a single document too, where it is then 1.

**Restrictions.** The restrictions of all the layers add up (§13.3): on a target the strictest mode wins, `hide` over `block` over `warn`. A layer never lifts or softens a restriction of another layer: no member of a conditions document does, and a `warn` of the dealer on a value the supplier blocks leaves it blocked. A restriction without `by` takes the layer of its document as `by`.

**Dates and supplier.** Each layer has its own `validFrom` and `validTo`. When the program gives the date of the order at the supplier (§13.2), a reader MUST refuse to apply the layers if one of them is not in force on that date: it never prices with part of the layers. Every layer MUST be valid (§15 rule 13) and of the supplier of the tariff (§13), or the reader refuses them all.

**Trace.** When the conditions are given as a list (even a list of one), the result says which layer gave what:

- every line carries `layers`, one entry per document in the order of application: `{ "layer", "id"?, "code"?, "discounts", "coefficient"?, "purchase" }`. `code` is the rule used (the code or `*`; absent when the layer has no rule for the line), `discounts` the discounts the layer applied (empty for a net line or an eco line), `coefficient` the one it gives, and `purchase` the purchase after this layer, rounded with the tariff rule. The `purchase` of the last entry is the purchase of the line before the agreements.
- every item (component instances included) carries `purchaseByLayer`, one entry per document: `{ "layer", "id"?, "purchaseUnitTotal", "purchaseTotal" }`, computed like `purchaseUnitTotal` and `purchaseTotal` (§13) from the `purchase` of that layer on each line and the `purchaseTotal` of that layer on each instance; `null` when the item has no total. A basket (§9.9) carries `purchaseByLayer` with `purchaseTotal` only, the sum of those of its items and of its own lines.

A single document given as it is, not in a list, gives the result of §13 without the trace. Both shapes, and the members that restrictions (§13.3) and agreements (§13.1) add, are described by `priced-result.schema.json`.

For the three layers above, a pergola line of 4210.00 is bought 4210.00 × 0.65 × 0.97 × 0.975 = 2588.0446…, so `2588.04`; its trace gives `2736.50` after the supplier, `2654.41` after the buying group and `2588.04` after the dealer, and it is sold `round(2588.04 × 2.2) = 5693.69`. An accessory line of 333.33 is bought `258.66` (20 %, then 3 %; the dealer has no rule for it) and sold with the coefficient 2 of the supplier, `517.32`. The cases of `conformance/0.1/valid/conditions-layers` check these amounts, the refusal of a layer out of its period and the restrictions of two layers on the same values.

**Version.** Layers have been part of the format since 0.1 and add the members `layer` and `id`; `coefficient` becomes optional in a rule. A reader that does not implement this section MUST refuse to price with more than one conditions document, and refuse a document that has `layer` or a rule without `coefficient`, rather than apply part of them.

## 14. Conformance cases

A conformance file is `{ "oqf": "0.4", "cases": [ … ] }`. A case has `id`, `description`, `input`, `expect` and optionally `catalogues`: an array of translation layers (§2.8) supplied for that case only, in order, the later one winning. A case is:

```json
{ "id": "led-4500", "description": "LED lighting on a 4.5 m pergola",
  "input": { "product": "bioclim_px", "values": { "width": 4500, "lighting": "led" } },
  "expect": {
    "status": "ok", "unitTotal": "9630.00",
    "properties": { "lighting": { "value": "led", "visible": true, "allowed": ["none", "led"] } },
    "lines": [ { "id": "base", "amount": "9140.00", "discountCode": "pergola" } ],
    "messages": [ { "code": "rule", "rule": "max_area" } ],
    "components": { "left_screen": [ { "status": "ok", "unitTotal": "1620.00" } ] } } }
```

A case MAY also have `conditions` (a conditions document, §13, or a list of them, the layers of §13.4), `agreements` (agreement documents, §13.1) and `context` (`date`, `codes`, `dealer`, `groups`, `choices`: what the program gives, §13.1). The restrictions of `conditions` then apply to the evaluation (§13.3), with the `date` of `context`, and the result compared is the result priced with the conditions and the agreements (§13): its lines carry `purchase` and `sale`, and with a list `layers`. A case whose `expect` is `{ "refused": true }` passes when the reader refuses the conditions (a layer out of its period, §13.4).

`expect` is compared with the result as follows; members that are absent are not checked.

- `status`, `unitTotal`, `total`, `orderCode`, `market`, and for a case with `conditions` `purchaseTotal` and `saleTotal`: equal. `hidden`: equal; `false` expects the member to be absent. `purchaseByLayer` (§13.4): exactly these entries, in this order, each equal as JSON (amounts as text).
- `properties`: for each listed property, each listed member (`value`, `visible`, `origin`, `allowed`, `restrictions`) is equal; an empty `restrictions` expects the member to be absent. Numbers are compared numerically.
- `lines`: the own lines of the item are exactly these, in this order; for each, the listed members are equal (amounts as text: `"9630"` is not `"9630.00"`; `layers`, §13.4, equal as JSON).
- `eco`: the entries of `eco` are exactly these, in this order (none when the result has none); for each, the listed members (`scheme`, `taxCategory`, `unitAmount`, `total`) are equal, amounts as text.
- `measures`: the entries of `measures` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `unit`, `value`, `total`) are equal, numbers compared numerically.
- `performances`: the entries of `performances` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `value`, `unit`, `unitText`, `standard`) are equal; numbers are compared numerically, and a text is never equal to a number.
- `certifications`: the entries of `certifications` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `scheme`, `label`, `reference`, `level`, `validTo`) are equal.
- `messages`: the messages of the item are exactly these, in any order; each expected message matches one result message on its listed members (`code`, `rule`, `severity`, `on`, `instances`, `restriction`, `mode`, `by`, `reason`, `text`; `text` is the message in the language of the input, with its catalogues, §2.8).
- `components`: for each listed component, the instances are exactly as many, and each is compared recursively.
- `assembly`: an object, component id → `"integrated"`, `"supplied"` or `null`: the entry of that component in the result carries that `assembly` (`null`: it carries none, §6).
- `ignored`: equal, as an array of texts, in this order.
- `steps`: the entries of `steps` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `complete`) are equal.
- `visual`: equal as JSON, numbers compared numerically.

A **basket case** has an `input` with `items` in place of `product`, the input of a basket (§9.9): `{ "items": [ input, … ], "market"?, "language"? }`. Its `expect` is compared with the result of the basket:

- `status`, `itemsTotal`, `total`, `market`: equal (amounts as text);
- `lines`: the lines of the basket are exactly these, in this order; for each, the listed members are equal (as the `lines` of an item);
- `messages`: the messages of the basket are exactly these, in any order (as the `messages` of an item);
- `items`: an array with exactly as many entries as the input has items, in the same order; each entry is an `expect` object of an item, compared with the result of that item as above (an empty object `{}` checks nothing for that item).

There is **no tolerance**: amounts match to the last digit. A reader is conformant for a tariff when every case of the tariff passes, and conformant to this specification when it also passes the cases published with it (`examples/` and, when it exists, `conformance/`).

---

## 15. Validation

A tariff is **valid** when it matches the schema and all of the following hold. A reader MUST refuse an invalid tariff. Rules 1 to 9 and 11 apply to every tariff document; rule 10 applies to a package; rule 12 applies to a supplier agreement (§13.1) and rule 13 to dealer conditions (§13, §13.3, §13.4), which are documents of their own.

1. Every identifier, reserved word and uniqueness rule of §2.1 and §4.1 is respected: properties, computed values, constants and components together; line ids, which also differ from the ids of the properties; rule ids; group ids; step ids (§5.7); and, among themselves, the ids of the basket lines and those of the basket rules (§9.9). `item` is a reserved word (§2.1).
2. Every reference exists: groups listed in a `steps` entry (and a group is in one step at most, §5.7), blocks in `use`, products in `ranges` and `accepts`, tables and columns in functions and `valuesFrom`, groups, discount codes, line ids in `percent … of`, components in `count`, `present` and paths, properties in `bind`, `on` and `combination … of`. A `percent … of` list names only lines that come before the line, do not have a higher level and are not eco lines (§9.2), and a line of kind `base` does not use `of: "base"`.
3. Every expression parses, every name resolves (§8.4; `measure.<id>` names a measure of the effective definition, `performance.<id>` a performance of it), every function exists with a correct number of arguments (`grid` has one argument per axis of its table, and so has `at`), a list constant is read only on the right of `in` (§4.2), each name of the expression of an aggregate resolves in at least one product accepted by its component (§8.6), `c.<name>` never names the base id of a component with positions (§6), a basket line or rule reads only `market` and the aggregates over `items`, `item.product` and `item.total` are read only in the expression of such an aggregate, and `items.<name>` is never written (§9.9), and every argument of a message label (§2.9: a rule `message`, a basket rule `message`, `orderCode`, an `unavailable` text, a market `message`), in the document and in the catalogues, resolves, and every message label is valid (a text with a typed argument is a valid ICU text).
4. `use` chains, computed values and component containment are not circular, and the presence of a component does not depend on itself through `count` and `present` (§6).
5. Property definitions of a parent, and the `presentWhen`, `visibleWhen` and `bind` of its components, do not read `c.<name>` or `measure.<id>` and do not use an aggregate, directly or through computed values (§6); the `value` of a measure does not read a measure (§4.4), and no property definition, no member of a component and no measure reads a performance, nor does the `value` of a performance (§4.5).
6. Dependencies go from the order stage to the quote stage (§5.6): no definition of a quote-stage property (its `visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`, `where`, its `price` or that of its values), no customer-visible line (its price or its `when`), customer-visible basket line included (§9.9: the expressions of an aggregate over `items`), no `presentWhen` or `visibleWhen` of a component, no `bind` to a quote-stage property of the child, and no measure (§4.4), no performance (§4.5) and no `when` of a certification (§4.6), reads an order-stage property, directly, through computed values or through `c.<name>`; an order-stage property that produces lines has `lineVisibility` `dealer`.
7. A property does not have both its own `price` and priced values (§9.1).
8. Every line of `lines`, every basket line (§9.9: its own `discountCode`, else `tariff.defaultDiscountCode`), and every property or value with a `price`, ends with a discount code (§9.4), whatever its condition.
9. Table shapes are right: values of a number axis strictly increasing JSON numbers, values of a text axis distinct (`null` once at most), `lookup` of a text axis `exact`, `values` of a grid nested one level per axis with sizes equal to axis sizes, row lengths equal to the number of columns, cell types equal to column types, keys unique.
10. Every case of the package's conformance files passes (for a package).
11. Every other requirement of §2 to §10 that can be checked without evaluating the tariff holds. In particular: value ids are unique in their property, discount code ids are unique, range ids are unique in the whole tree (§3, §5.1); `data` has no key `code` or `label` (§5.1); `step` of a property and `rounding.step` are greater than 0 (§3, §5.3); `min` of a component is not greater than its `max`, taken as `1` when `max` is absent (`"min": 2` alone is refused; `"max": null` is no maximum), and with `presentWhen` `min` is 0 or absent and `max` is 1 or absent (§6); the tuples of a combination have one scalar per property of `of`, each `null` or of the type of its property, and `of` names distinct properties (§10.1); dates are dates of the calendar and `validFrom` is not after `validTo`; every language tag (the keys of a label or of a description, `defaultLanguage`, `languages`, the keys of `translations`, the `language` of a catalogue) has the form of §2.7 and a language of ISO 639-1 (or ISO 639-2/3 when it has no two-letter code) and a script and a country that exist, every country code (`markets`, `defaultMarket`, `only`, `except`) is an assigned ISO 3166-1 alpha-2 code in upper case (a validator MUST check the form and the membership in the two lists; `EU`, `UK`, `419` and the alpha-3 codes are refused); `languages`, when given, lists the default language, has no repetition, and each of its languages other than the default one has at least one text, inline or in a declared catalogue; each file that `translations` declares exists, is named `<tag>.json` after its key, carries that `language`, and has only keys that follow §2.8 and message labels that are valid; `markets` restrictions have exactly one of `only` and `except`, a non-empty list, a valid `mode`, countries in `tariff.markets` when it is given, do not widen the restriction of their parent and do not loosen its mode (§3.1), and `defaultMarket` is in `markets`; unit codes and the currency have the form that Part 0 §2 gives them (a validator is not required to look them up in the registries); `positions` has at least two distinct identifiers, and `assembly` is `integrated` or `supplied` (§6); the path of a medium is relative and has no `..` (§2.4); `level` is an integer from 0 to 9, and a `percent` of `lower` has a level of at least 1 (§9.2); a range holds products or ranges, not both (§3), and its `display` has the form of §3; a `description` has the shape of §2.6 (a text, or variants with the member `default`, the other texts keyed by language tags); a measure has a `unit` of the form of §2.5 and a `value` (§4.4), and a measure id has the same unit in the whole tariff; a basket line has the kind `fee` or none, no `scheme` and no `markets`, a `percent` of a basket line is not of `base` and lists basket lines that come before it without a higher level, and the `on` of a basket rule is a basket line (§9.9); a line of kind `eco` has a `scheme`, no other line has one, the scheme has the form of §9.7 and one tax category in the whole tariff, and a `taxCategory` has the form of §9.8; a performance has a `value` (§4.5), a `unit` of the form of §2.5, a `unitText` and a `standard` that are non-empty texts, and a performance id has the same `unit` and the same `unitText` in the whole tariff; a certification has an identifier `id` unique in its list, a `scheme` of the form of §4.6 and a `validTo` that is a date of the calendar, and the certifications of the supplier and of the ranges have no `when` (§4.6); in a `visual`, `type` has the form of §12.1, `type`, `supplier`, `model` and `fidelity` are texts, and `fidelity` is `realistic`, `similar` or `example`; `prompt` of a property is `recommended` or `optional` (§5.7); a medium has a `role` among `photo`, `icon`, `drawing`, `document` and `model`, and a `fallback` that is a relative path like `path` (§2.4).

12. Rule 12 applies to an **agreement document** (§13.1), not to a tariff. The document matches `agreement.schema.json`, and: every date is a date of the calendar, `validFrom` is not after `validTo`, and `from` is not after `to` in a `period`; advantage ids are unique; every `when` and every expression of `at` parses; an effect has exactly one member; the percentages of a `discount` are above 0 and at most 100 and an `amountOff` is above 0; a `netPrice` that reads a grid names a table of the agreement and gives one expression per axis, and the tables of an agreement are grids that have the shape of rule 9; an `activation` of mode `code` has a `codeSha256` of 64 hexadecimal digits and no other mode has one; the mode `best` has a `group` and no other mode has one; a `target` has at least one member, `all` is alone, `value` comes with `property`, `basketLine` is not combined with a member that reads an item line, and the kind `eco` is refused; every country code of `for.markets` is valid (rule 11). When the agreement is checked against the tariff it is applied to: `supplier` and `tariff.id` are those of the tariff, `currency`, when present, is its `tariff.currency`, and every product, range, property, value, line, discount code and basket line that a `target` names exists in it. A validator SHOULD warn about a `semantic` that no property or value of the tariff has, about `tariff.versions` that does not list the version of the tariff, and about the `period` of an advantage that does not meet the validity of the agreement (it never applies).

13. Rule 13 applies to a **conditions document** (§13, §13.3, §13.4), not to a tariff. The document matches `conditions.schema.json`, and: `layer` is `supplier`, `program` or `dealer` and `id` is a key; every rule of `codes` has `discounts`, each from 0 to 100, both included (its `coefficient` may be absent, and is strictly greater than 0 when present); every date is a date of the calendar, `validFrom` is not after `validTo`, and `from` is not after `to` in a `period`, which has at least one of them; restriction ids are unique; `mode` is `hide`, `block` or `warn` and `by` is `supplier`, `program` or `dealer`; a `target` has at least one of `range`, `product`, `property` and `value`, and `value` comes with `property`; a restriction has at most one of `markets` and `exceptMarkets`, and their country codes are valid (rule 11) and not repeated. When the conditions are checked against the tariff they are applied to: `supplier` is the `supplier.id` of the tariff, and for a restriction whose `tariff` is the id of that tariff, every range, product, property and value its target names exists in it (a property in at least one of the products the target reaches; a value among the values of that property). A restriction without `tariff` may name what another tariff of the supplier has: what this tariff does not have is not reached.

A block is checked in the context of every product that uses it. In a package of `0.1` or `0.2`, a file that is present but not listed in the manifest gives a warning and is never read. A package that breaks §1.1 or §1.2 (from `0.3` a file that is not listed, a symbolic link, a hash that does not match, a key defined twice, an included file that includes, an unsafe path, a manifest that does not describe `tariff.json`, a declared catalogue that is missing) is rejected: a reader MUST NOT read it.

A validator SHOULD also warn about an undeclared file in `translations/`, a key of a catalogue that names no text of the tariff, a text compared with `market` that is not a country code, and give the coverage of each declared language (§2.8). It SHOULD also warn when a property reads a property declared after it (§11.2), when a block is used by no product, when the `price` of a `number` property does not read that property, directly or through a computed value (a lump sum where a price per unit was most likely meant, §9.1), and when a constant or a `data` entry is a text that has the form of a decimal string (`"71.67"`): it is a text, and most likely a number was meant (§4.2).

---

## 16. Not in 0.4

Left for later versions, with the module that will hold them: restrictions by region below the country (a subdivision of ISO 3166-2, which the input does not carry), by stage, by quantity or by a condition on the values of the item (an expression in a restriction: "no radio motor above 5 m"; the rules of the tariff, §10, do it for the supplier), and restrictions of a line or of a component other than through its product (§13.3); discounts of a layer on the sale price (a discount to the customer), and a layer that lifts a restriction of another (§13.4); an extra line added by an agreement (a free gift, a service), a cap on the total of the advantages of a line, a threshold on purchase amounts in `when`, the legal signature of an agreement and its proof, the move of the discounts of §13 into a base agreement (the conditions of §13 and the agreements of §13.1 live side by side), a threshold or a basket line that reads the amounts **after** the dealer conditions (a carriage free above a purchase amount; the basket is evaluated from the tariff and the input alone, so its amounts are list amounts, §9.9), a choice or a value made once for the whole basket (a delivery mode, a delivery address, a print file: the items carry their own properties), a basket line restricted to some markets (it reads `market` in its `when`), eco-contribution lines of a basket and their totals per scheme, basket lines in an included file, a basket in the compiled mode of a reader; a function that gives the next question, and entry-path settings of the dealer (the program chooses its mode, §5.7); a vocabulary of the common members of §12.1.1 closed by the format (it stays open; the reader checks the form of the reserved members only); a request to change the input from the drawing as a function of the reader (§12.3 describes the use, the reader evaluates the input as for any other); variants, extensions and private-use subtags of language tags, ICU `date`, `time` and `choice` arguments and number skeletons, gender and other grammatical agreement beyond `select`, texts of `media` labels and of `visual` in catalogues, a market per order line other than the item's own, package signatures (00), several suppliers in one package (01), free values for a choice (02), quantity break prices (05), the exchange of commercial conditions other than the agreements of §13.1 (13), configurator bridge (14). The order and its acknowledgement are in Part 2. The vocabulary of semantic codes and the profiles are published separately (`profiles/`).

# OpenQuote Format 0.1 — Part 1: Core (working draft)

Status: **working draft 0.1**. This file is normative, in English. It is Part 1 of the specification; Part 0 ([part-0-foundations.md](part-0-foundations.md)) gives the references, the terms and the conformance classes, and Part 2 ([part-2-order.md](part-2-order.md)) the order. The design notes (`notes/`) keep the rationale and the open issues; where they differ from this file, this file wins.

The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

OpenQuote Format describes **configurable products and their prices**: what can be chosen, what can be manufactured, what it costs. It does not describe screens: how choices are shown (lists, tiles, 3D) is left to each program. A program that reads tariffs is called a **reader**.

The format was designed for **made-to-measure products**: windows, doors, shutters, blinds, awnings, pergolas, gates, garage doors. Such a product has several dimensions, many options that depend on one another, exclude one another or are refused beyond a limit, and a price computed from all of them. The format gives each of these a place: number properties and grids with several axes (§5.3, §7.1), conditions on values and combinations of values (§5.1, §10.1), and price lines (§9).

Nothing in the format is specific to these products, so it can describe other configurable products: a product is a set of properties, rules, prices and contained products, whatever it is. The vocabulary of a trade (what a property means, which elements a product type has) is published separately, in **profiles**.

Contents: 1 Documents · 2 Common definitions (2.7 language and country codes, 2.8 translation catalogues, 2.9 message labels) · 3 Tariff document (3.1 markets) · 4 Products and blocks · 5 Properties · 6 Components (products in products) · 7 Tables · 8 Expressions · 9 Pricing · 10 Rules and messages · 11 Evaluation · 12 Result · 13 Dealer conditions · 14 Conformance cases · 15 Validation · 16 Not in 0.1

---

## 1. Documents

| Document | Purpose | Schema |
|---|---|---|
| Tariff document | Products, options, rules, tables, prices | `schemas/0.1/tariff.schema.json` |
| Result | What a reader returns for one configuration | `schemas/0.1/result.schema.json` |
| Conformance cases | Inputs and expected results shipped with a tariff | `schemas/0.1/cases.schema.json` |
| Dealer conditions | Discounts and coefficients, kept outside the tariff | `schemas/0.1/conditions.schema.json` |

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
```

`manifest.json` MUST contain `oqf` (specification version), `tariff.id`, `tariff.version`, and `files`: an array of `{ "path", "sha256" }` for every other file of the package, the translation catalogues included (§2.8). A reader MUST reject a package when a listed hash does not match. A hash is written in hexadecimal and is compared without regard to case. `tariff.id` and `tariff.version` of the manifest MUST be those of `tariff.json`; a reader MUST reject the package otherwise. A path in `include`, in `files` or in an archive MUST be relative, MUST NOT contain `..` and MUST NOT start with `/`; a reader MUST reject the package otherwise. A published `tariff.version` MUST NOT change; a correction is a new version.

A reader MUST read a package given as a directory, and MUST also accept a single tariff document outside a package (useful for small tariffs and tests). Reading the ZIP form is optional (Part 0 §4.2).

### 1.2 Includes

The root document MAY contain `"include": ["tariff/a.json", …]`. Each included file is a JSON object that MAY contain `products`, `blocks`, `tables` (objects, merged by key) and `ranges`, `discountCodes` (arrays, appended in order). The same key defined twice is an error: the package is rejected. Included files MUST NOT contain `include`. An included file MAY carry `x-` members; they are ignored (Part 0 §4.4).

---

## 2. Common definitions

### 2.1 Identifiers

An **identifier** matches `^[a-z][a-z0-9_]{0,63}$`. Products, blocks, tables, table columns, properties, computed values, constants, measures, components, groups, lines, rules and data keys are named by identifiers. The words `true false null if then else match in and or not parent row quantity position index measure performance market` are reserved and MUST NOT be used as identifiers. The names of functions (`min`, `count`, …) are not reserved: a name followed by `(` is a call, any other use of a name is a property, a computed value or a constant. A pattern `^…$` matches only when the whole string matches it (a final line feed is not allowed).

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

`media` is an array of `{ "path", "role"?, "label"? }`. `path` is relative to the package root (`media/led.jpg`): it MUST NOT start with `/` and MUST NOT contain `..`. `role` is `photo`, `icon`, `drawing` or `document`. Media never change a calculation.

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

**Reading rule.** Lower case is a language, upper case is a country. A tag with both is a language as used in that country: `fr-BE` is French as written in Belgium, `fr-CH` French as written in Switzerland. A **market** (§3.1) is always a country code alone (`BE`): it is where the product is sold, not how it is written. A text is never keyed by a country alone: `BE` cannot key a text, because a country may have several languages (Belgium has `nl-BE`, `fr-BE` and `de-BE`). The grammar of a **locale tag** is `<language>[-<Script>][-<COUNTRY>]`, that is `^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2})?$`; the language is in ISO 639-1 and the country in ISO 3166-1 alpha-2 (the codes that are assigned, not the reserved ones). No other subtag of BCP 47 (variant, extension, private use) is allowed in 0.1.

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
| `de-1996`, `x-private` | a variant or private-use subtag is not part of 0.1 |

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
{ "oqf": "0.1", "language": "fr-BE", "review": "machine",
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
| `blocks.<b>.…` | the same members as a product, except `label`, `description`, `orderCode`; a block's texts have the block's key |

The text of an item defined in a block has the key of the block (`blocks.win_common.properties.opening.label`), not of each product that uses it: one translation serves every product. A component with `positions` has the key of the base id. The wording of a label is a suffix: `<key>` and `<key>.technical` are the trade wording, `<key>.simple` the wording for an end customer. A description has `<item>.description` for its default variant and `<item>.description.<variant>` for another one (`default` is not a suffix). Not translatable in 0.1: ids, codes, `supplier.name`, units, `unitText`, `standard`, `reference`, `level`, the labels of `media`, expressions and texts inside `visual`.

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
  "oqf": "0.1",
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
- `supplier`: `id` and `name` are required; `address`, `phone`, `email`, `website` (strings), `media` and `certifications` (§4.6) are optional.
- A discount code has `id` (required) and `label`; discount code ids MUST be unique. A range has `id` and `label` (required); range ids MUST be unique in the whole tree.
- `defaultLanguage` and the items of `languages` are locale tags (§2.7), `languages` is absent for a tariff written in one language, and when present it lists every language the tariff is delivered in and includes the default one. `translations` maps a locale tag to the catalogue of the package that holds its texts (§2.8). `markets` lists the countries where the tariff is sold (ISO 3166-1 alpha-2, §2.7); `defaultMarket`, one of them, is the market of an evaluation whose input names none; `marketMode` (`hide`, `block` or `warn`, default `block`) is the effect of a market restriction that does not choose one (§3.1).
- `validFrom`, `validTo` are dates of the calendar, written `YYYY-MM-DD` (ISO 8601); both days are included, and `validFrom` MUST NOT be after `validTo`. The version that applies is the one valid on the **supplier order date**, the date on which the supplier registers the order (Part 2 §3).
- `rounding` defaults to step `0.01`, mode `half-up`. `step` is a decimal string greater than 0. Modes: `half-up`, `half-even`, `up`, `down` (see `round` in §8.6). Amounts in results are written with as many decimals as `rounding.step` is written with (`"0.01"` → 2, `"0.10"` → 2, `"1"` → 0).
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

**Inheritance.** A restriction applies downward: a range's to the products it holds and to its sub-ranges, a product's to its values, lines and components. A product held by several ranges is restricted by them only when every one of them restricts it (it is reachable through the others); then the loosest mode among them applies; the restriction of the product itself always applies besides. An item cannot widen what its parent excludes: an `only` that lists a country its parent excludes is a validation error; an `except` only narrows. A child may choose a stricter mode than its parent (`hide` is stricter than `block`, which is stricter than `warn`) and not a looser one: a looser `mode` is a validation error, and a child with no `mode` takes that of its parent. When several restrictions apply to an item, the strictest mode wins.

**Listing.** A reader SHOULD be able to list the ranges and products available for a market: those restricted with `hide` are left out, those with `block` or `warn` are listed with their mode (the reference reader: `oqf list <tariff> --market BE`).

---

## 4. Products and blocks

A **product** is anything that can be configured and priced. A **block** is a reusable bundle of definitions shared by several products (typically all the products of a range).

```json
{
  "label": { "en": { "simple": "Roller shutter for an existing window", "technical": "Renovation roller shutter alu 37" } },
  "description": { "default": "Renovation roller shutter.", "simple": "A shutter that fits on your existing window." },
  "profile": "roller_shutter",
  "use": ["vr_common"],
  "constants": { "max_width": 3100, "colors": ["white", "grey"] },
  "measures": { "weight": { "unit": "KGM", "value": "area * 4.5" } },
  "performances": { "wind_class": { "standard": "EN 13659", "value": "if width > 3000 then '2' else '3'" } },
  "certifications": [ { "id": "ce", "scheme": "CE", "reference": "EN 13659" } ],
  "discountCode": "vr",
  "groups": [ { "id": "operation", "label": "Operation" } ],
  "properties": [ ],
  "computed": [ ],
  "components": [ ],
  "rules": [ ],
  "lines": [ ],
  "orderCode": "VR-{width}x{height}",
  "visual": { "type": "shutter/roller", "width": "width" }
}
```

A block has the same members except `label`, `description`, `profile` and `orderCode`. A group has `id` (required), `label` and `description` (§2.6). A product SHOULD have a `label`; `description` is a description (§2.6); `measures` are described in §4.4, `performances` in §4.5, `certifications` in §4.6 and `visual` in §12.1.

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
| `min`, `max` | number of instances the user may place; `min` MUST NOT be greater than `max` | `0`, `1` |
| `presentWhen` | expression; see below | none |
| `visibleWhen` | expression; when not `true` the component has no instance: instances of the input are not used, `count` is `0`, and no `component-count` message is produced | `true` |
| `bind` | child property id → `{ "expr", "locked"? }` | none |
| `positions` | at least two distinct identifiers: the component is repeated, once per position (below) | none |

**Who decides the instances.**
- Without `presentWhen`, the **user** places instances: the input lists them (§11.1). Fewer than `min` is an error message `component-count`; instances beyond `max` are ignored and reported by the same message. Only instances whose product is accepted count. A component that is not visible gets no such message.
- With `presentWhen`, the **tariff** decides: there is exactly one instance when the expression is `true`, none otherwise. `min` MUST be 0 or absent, and `max` MUST be 1 or absent. The input of such a component lists at most one instance: the entries after the first are ignored and listed in `ignored` as `components.<id>[<index>]` (§11.1). The instance's product is the one named by the first entry if it is accepted; otherwise that entry is ignored and listed in the same way, and the first of `accepts` is used. When the expression is not `true`, the entries of the input are not used and not listed, as for a property that is not visible. This is how an option of the parent ("with left screen") brings a sub-product.

**Positions.** A component MAY carry `"positions": ["l1", "l2", "w1", "w2"]` (at least two distinct identifiers) to avoid writing the same component several times (the four sides of a pergola). It stands for one component per position, in the declared order, with the id `<id>_<position>` (`store_l1`) and the same members. In its `bind`, `presentWhen` and `visibleWhen`, the name `position` is the text of the position. The input and the result use the expanded ids; in the result, the entry of such a component carries also `"of": "store"` (the id written in the tariff) and `"position": "l1"`. `count(c)`, `present(c)` and the aggregates of §8.6 accept the expanded id or the base id (then every position, in the declared order of the positions, then of the instances); `c.<name>` accepts only the expanded id (a validation error with the base id). The expanded ids take part in the uniqueness of names (§4.1), and so does the base id. In the scope of a **child**, `position` is the text of the position of the component that holds it (`null` if that component has no positions, or if the product is evaluated alone) and `index` is the rank of the instance in its component, from 1 (1 for a product evaluated alone). In an expression of `bind` (parent scope), `position` is the text of the position of the component and `index` the rank of the instance being bound. `position` and `index` are reserved words (§2.1).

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

`table`, `column` and `c` are written as bare names (`lookup(motors, operation.ref, torque)`); they are not evaluated. In an aggregate, `c` is a component (the expanded id or the base id of §6) and `e` is an expression computed **in the scope of each instance**: its properties, computed values and constants, and `parent.x` to go up. An aggregate is allowed where `c.<name>` is (§6), and each name of `e` MUST resolve in at least one product accepted by `c` (§15 rule 3).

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

Inputs that name an unknown property, or have the wrong JSON type, are ignored and listed in `ignored` of the result. An instance whose product is not accepted by its component is ignored and listed as `components.<id>[<index>]`. An input for a property that is not visible is kept silently: it is neither ignored nor rejected. An instance is evaluated at the stage of its parent.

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
{ "oqf": "0.1",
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
  "orderCode": "PX-4500x3500", "visual": { "type": "pergola/bioclimatic" },
  "ignored": [], "rejected": [] }
```

- `status`: `blocked`, `on-request` or `ok` (§11.2).
- `market`: the market of the evaluation (§3.1), present only when there is one; it is the market of every instance. `hidden`: `true` when the product is restricted in the market with the mode `hide`; absent otherwise.
- `properties`: every property of the effective definition, in order. Numbers are JSON numbers when they have at most 15 significant digits, else decimal strings. `allowed` is present for choices.
- `messages`: a rule message has `code` `rule`, `rule` (the rule id), `text` (the message label in the requested language, placeholders replaced) and `showOnQuote: true` when the rule asks for it; a built-in message has its code and MAY have a `text` chosen by the reader. `severity` (`error`, `warning`, `info` or `request`) is always present. `on` is the property, component or line concerned. A market message about a component also has `instances` (§3.1): the expanded ids of its positions that have an instance, or the ranks of its instances.
- `lines`: own lines only; `kind` is `base`, `option`, `fee` or `eco`; amounts are decimal strings with the number of decimals of the rounding step. A line that is unavailable or on request is not listed. A net line carries `"net": true` (§9.6). An eco line carries its `scheme` (§9.7), and a line carries its `taxCategory` when it has one (§9.8).
- `unitTotal` and `total` do not include the eco lines (§9.3).
- `eco`: the eco-contribution per scheme (§9.7), present only when there is an entry; the amounts are decimal strings, or `null`.
- `measures`: `[ { "id", "unit", "value", "total" } ]` (§4.4), present only when the item or one of its instances defines a measure. `value` is the measure for one unit, instances included, and `total` is `value × quantity`; numbers are written as the numbers of `properties`: JSON numbers when they have at most 15 significant digits, else decimal strings; `null` when the measure is `null`.
- `performances`: `[ { "id", "value", "unit"?, "unitText"?, "standard"? } ]` (§4.5), in the order of the effective definition, present only when the item defines at least one. `value` is a number, written as the numbers of `properties`, or a text, or `null`; `unit`, `unitText` and `standard` are those of the definition, present when it has them. The label and the description are not in the result. The performances of the instances are in their own results: the item lists only its own.
- `certifications`: `[ { "id", "scheme", "label"?, "reference"?, "level"?, "validTo"? } ]` (§4.6), the certifications of the item that apply (§11.2 step 4), in the order of the effective definition, present only when there is one. `label` is the text of the requested language (§2.3), the technical wording first. `media`, `url` and `when` are not in the result. The certifications of the supplier and of the ranges are not copied into any result. The certifications of the instances are in their own results.
- `components`: every component, with its instances as complete results (without `oqf` and `tariff`). A component with positions appears once per position, with its expanded id, and carries also `of` (the id written in the tariff) and `position` (§6).
- `orderCode` and `visual` are present only when the product defines them. `orderCode`: the product's `orderCode` message label with placeholders replaced. `visual`: the effective `visual` object of the product (§12.1) in which every string is an expression replaced by its value (objects and arrays are walked; other JSON values are kept), except the top-level members `type`, `supplier` and `model`, which are texts.

- `ignored`: for the item itself, the ids (strings) of the entries of its input `values` that were ignored (§11.1), in input order, then the entries `components.<id>[<index>]` of its input that were ignored, in the effective order of the components, then in the order of the entries. An instance lists its own.
- `rejected`: `{ "property", "value" }` for each explicit input that was not used: a choice value that is not allowed, or an input for a property with a locked binding (§6, §11.3).

This object is the **configured item**: it is what a quote stores, what is signed, and what an order sends.

### 12.1 Visual descriptor

`visual` is the data a program needs to draw the configured product: a picture, a plan, a 3D model. It is an object that a product, or a block, MAY define; the format fixes how it is computed and three reserved members, and leaves the rest to the profiles.

- **Computation.** In the result, every string of `visual` is an expression evaluated in the scope of the item (§8), objects and arrays are walked, other JSON values are kept. As a JSON tree cannot be used there (§8.7), expressions are written in the text form.
- **Reserved members**, at the top level of `visual`, are **literal** texts, not expressions (so `type` is written `"pergola/bioclimatic"`, not `"'pergola/bioclimatic'"`):
  - `type` is the **type path** of the product: lower-case tokens (letters, digits, hyphens) separated by `/`, from the general to the specific, at most 128 characters: `pergola/bioclimatic`, `window/casement/2-leaf`. A renderer SHOULD choose its drawing by the longest prefix of the path that it knows, so that it still draws a `window` when it meets a `window/tilt-turn` it has never seen. A product has one type: it is part of the definition of the product, not of a configuration.
  - `supplier` and `model` are optional texts of at most 128 characters that name the maker and the model, for a renderer that has drawings of its own.
- **All other members are free parameters**: dimensions, colours, counts, nested objects and lists, named by the author. The profiles (published separately) recommend, for each type, the common members, their units and their meaning, so that a renderer understands the `visual` of any supplier that follows them.
- **Blocks.** A block MAY define `visual`. The `visual` of the effective definition (§4.1) is built member by member at the top level, in the order of the blocks and then the product: a later member replaces the earlier one with the same name as a whole (the objects are not merged).
- **Components.** The result of every instance of a component carries the `visual` of its own product. A parent that wants a parameter of a child reads it with `c.<name>` (§6).

A `visual` never changes a calculation. It is compared as JSON in the conformance cases (§14), and not in an order check (Part 2 §4).

### 12.2 Changes of the visual (informative)

A program that draws a configuration again after each change of an input does better to redraw only what changed. A reader SHOULD be able to give the difference between two results of the same product, a previous one and the next, as a **JSON Patch** (RFC 6902) limited to the operations `add`, `remove` and `replace`, and to the `visual` trees.

The patch is applied to the **visual tree** of the previous result: `{ "visual"?, "components"? }`, where `visual` is the `visual` of the item and `components` is an object that maps each component id to the list of the visual trees of its instances, in order (it is absent for a product without component). The paths are JSON Pointers (RFC 6901):

- `/visual/...` for the item itself;
- `/components/<id>/<index>/visual/...` for an instance, `<index>` counting from 0 in the list of the instances; and `/components/<id>/<index>/components/...` for the instances of an instance;
- an instance that appears or disappears is one operation on `/components/<id>/<index>`.

An empty patch means that nothing has to be redrawn. The patch changes no result and takes no part in the conformance cases. The reference reader offers `diffVisual`.

---

## 13. Dealer conditions

Conditions are **not** part of a tariff. When a reader applies them it MUST do so line by line:

```json
{ "oqf": "0.1", "supplier": "acme",
  "validFrom": "2026-03-01", "validTo": "2026-12-31",
  "codes": { "pergola": { "discounts": ["38.5", "5"], "coefficient": "2.2" },
             "*":       { "discounts": [],             "coefficient": "2" } } }
```

For a line with amount `a` and discount code `k` (the entry `*` applies to codes not listed):

- `purchase = round(a × Π(1 − dᵢ / 100))`
- `sale = round(purchase × coefficient)`

For a **net** line (§9.6) the discounts do not apply: `purchase = a`, and `sale = round(purchase × coefficient)`; the discount code still gives the coefficient. An **eco line** (§9.7) is passed on to the buyer at exactly the same amount: neither discount nor coefficient applies, whatever its discount code, and `purchase = sale = a`.

with the tariff rounding rule. `discounts` are percentages and `coefficient` a factor, written as numbers (§2.2). A code that is neither listed nor covered by `*` gets no discount and coefficient 1. Applying conditions adds `purchase` and, for customer lines, `sale` to each line, and `purchaseUnitTotal`, `purchaseTotal`, `saleUnitTotal`, `saleTotal` to each item (instances included, as in §9.3). `purchaseUnitTotal` is the sum of the rounded `purchase` of the lines of the item other than eco lines (the eco-contribution is outside the totals, §9.3), plus the `purchaseTotal` of each instance; `purchaseTotal = round(purchaseUnitTotal × quantity)`; `saleUnitTotal` and `saleTotal` likewise. Dealer lines (§9.5) have a purchase price and no sale price.

`supplier` MUST be the `supplier.id` of the tariff the conditions are applied to; a reader MUST refuse the conditions otherwise. `validFrom` and `validTo` are the dates between which the supplier grants the conditions: they are for the program that chooses the conditions, and the reader applies the conditions it is given.

---

## 14. Conformance cases

A conformance file is `{ "oqf": "0.1", "cases": [ … ] }`. A case has `id`, `description`, `input`, `expect` and optionally `catalogues`: an array of translation layers (§2.8) supplied for that case only, in order, the later one winning. A case is:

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

`expect` is compared with the result as follows; members that are absent are not checked.

- `status`, `unitTotal`, `total`, `orderCode`, `market`: equal. `hidden`: equal; `false` expects the member to be absent.
- `properties`: for each listed property, each listed member (`value`, `visible`, `origin`, `allowed`) is equal. Numbers are compared numerically.
- `lines`: the own lines of the item are exactly these, in this order; for each, the listed members are equal (amounts as text: `"9630"` is not `"9630.00"`).
- `eco`: the entries of `eco` are exactly these, in this order (none when the result has none); for each, the listed members (`scheme`, `taxCategory`, `unitAmount`, `total`) are equal, amounts as text.
- `measures`: the entries of `measures` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `unit`, `value`, `total`) are equal, numbers compared numerically.
- `performances`: the entries of `performances` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `value`, `unit`, `unitText`, `standard`) are equal; numbers are compared numerically, and a text is never equal to a number.
- `certifications`: the entries of `certifications` are exactly these, in this order (none when the result has none); for each, the listed members (`id`, `scheme`, `label`, `reference`, `level`, `validTo`) are equal.
- `messages`: the messages of the item are exactly these, in any order; each expected message matches one result message on its listed members (`code`, `rule`, `severity`, `on`, `instances`, `text`; `text` is the message in the language of the input, with its catalogues, §2.8).
- `components`: for each listed component, the instances are exactly as many, and each is compared recursively.
- `ignored`: equal, as an array of texts, in this order.
- `visual`: equal as JSON, numbers compared numerically.

There is **no tolerance**: amounts match to the last digit. A reader is conformant for a tariff when every case of the tariff passes, and conformant to this specification when it also passes the cases published with it (`examples/` and, when it exists, `conformance/`).

---

## 15. Validation

A tariff is **valid** when it matches the schema and all of the following hold. A reader MUST refuse an invalid tariff. Rules 1 to 9 and 11 apply to every tariff document; rule 10 applies to a package.

1. Every identifier, reserved word and uniqueness rule of §2.1 and §4.1 is respected: properties, computed values, constants and components together; line ids, which also differ from the ids of the properties; rule ids; group ids.
2. Every reference exists: blocks in `use`, products in `ranges` and `accepts`, tables and columns in functions and `valuesFrom`, groups, discount codes, line ids in `percent … of`, components in `count`, `present` and paths, properties in `bind`, `on` and `combination … of`. A `percent … of` list names only lines that come before the line, do not have a higher level and are not eco lines (§9.2), and a line of kind `base` does not use `of: "base"`.
3. Every expression parses, every name resolves (§8.4; `measure.<id>` names a measure of the effective definition, `performance.<id>` a performance of it), every function exists with a correct number of arguments (`grid` has one argument per axis of its table, and so has `at`), a list constant is read only on the right of `in` (§4.2), each name of the expression of an aggregate resolves in at least one product accepted by its component (§8.6), `c.<name>` never names the base id of a component with positions (§6), and every argument of a message label (§2.9: a rule `message`, `orderCode`, an `unavailable` text, a market `message`), in the document and in the catalogues, resolves, and every message label is valid (a text with a typed argument is a valid ICU text).
4. `use` chains, computed values and component containment are not circular, and the presence of a component does not depend on itself through `count` and `present` (§6).
5. Property definitions of a parent, and the `presentWhen`, `visibleWhen` and `bind` of its components, do not read `c.<name>` or `measure.<id>` and do not use an aggregate, directly or through computed values (§6); the `value` of a measure does not read a measure (§4.4), and no property definition, no member of a component and no measure reads a performance, nor does the `value` of a performance (§4.5).
6. Dependencies go from the order stage to the quote stage (§5.6): no definition of a quote-stage property (its `visibleWhen`, `allowedWhen`, `default`, `min`, `max`, `required`, `where`, its `price` or that of its values), no customer-visible line (its price or its `when`), no `presentWhen` or `visibleWhen` of a component, no `bind` to a quote-stage property of the child, and no measure (§4.4), no performance (§4.5) and no `when` of a certification (§4.6), reads an order-stage property, directly, through computed values or through `c.<name>`; an order-stage property that produces lines has `lineVisibility` `dealer`.
7. A property does not have both its own `price` and priced values (§9.1).
8. Every line of `lines`, and every property or value with a `price`, ends with a discount code (§9.4), whatever its condition.
9. Table shapes are right: values of a number axis strictly increasing JSON numbers, values of a text axis distinct (`null` once at most), `lookup` of a text axis `exact`, `values` of a grid nested one level per axis with sizes equal to axis sizes, row lengths equal to the number of columns, cell types equal to column types, keys unique.
10. Every case of the package's conformance files passes (for a package).
11. Every other requirement of §2 to §10 that can be checked without evaluating the tariff holds. In particular: value ids are unique in their property, discount code ids are unique, range ids are unique in the whole tree (§3, §5.1); `data` has no key `code` or `label` (§5.1); `step` of a property and `rounding.step` are greater than 0 (§3, §5.3); `min` of a component is not greater than its `max`, and with `presentWhen` `min` is 0 or absent and `max` is 1 or absent (§6); the tuples of a combination have one scalar per property of `of`, each `null` or of the type of its property, and `of` names distinct properties (§10.1); dates are dates of the calendar and `validFrom` is not after `validTo`; every language tag (the keys of a label or of a description, `defaultLanguage`, `languages`, the keys of `translations`, the `language` of a catalogue) has the form of §2.7 and a language of ISO 639-1 (or ISO 639-2/3 when it has no two-letter code) and a script and a country that exist, every country code (`markets`, `defaultMarket`, `only`, `except`) is an assigned ISO 3166-1 alpha-2 code in upper case (a validator MUST check the form and the membership in the two lists; `EU`, `UK`, `419` and the alpha-3 codes are refused); `languages`, when given, lists the default language, has no repetition, and each of its languages other than the default one has at least one text, inline or in a declared catalogue; each file that `translations` declares exists, is named `<tag>.json` after its key, carries that `language`, and has only keys that follow §2.8 and message labels that are valid; `markets` restrictions have exactly one of `only` and `except`, a non-empty list, a valid `mode`, countries in `tariff.markets` when it is given, do not widen the restriction of their parent and do not loosen its mode (§3.1), and `defaultMarket` is in `markets`; unit codes and the currency have the form that Part 0 §2 gives them (a validator is not required to look them up in the registries); `positions` has at least two distinct identifiers (§6); the path of a medium is relative and has no `..` (§2.4); `level` is an integer from 0 to 9, and a `percent` of `lower` has a level of at least 1 (§9.2); a range holds products or ranges, not both (§3), and its `display` has the form of §3; a `description` has the shape of §2.6 (a text, or variants with the member `default`, the other texts keyed by language tags); a measure has a `unit` of the form of §2.5 and a `value` (§4.4), and a measure id has the same unit in the whole tariff; a line of kind `eco` has a `scheme`, no other line has one, the scheme has the form of §9.7 and one tax category in the whole tariff, and a `taxCategory` has the form of §9.8; a performance has a `value` (§4.5), a `unit` of the form of §2.5, a `unitText` and a `standard` that are non-empty texts, and a performance id has the same `unit` and the same `unitText` in the whole tariff; a certification has an identifier `id` unique in its list, a `scheme` of the form of §4.6 and a `validTo` that is a date of the calendar, and the certifications of the supplier and of the ranges have no `when` (§4.6); in a `visual`, `type` has the form of §12.1 and `type`, `supplier` and `model` are texts.

A block is checked in the context of every product that uses it. In a package, a file that is present but not listed in the manifest gives a warning. A package that breaks §1.1 or §1.2 (a hash that does not match, a key defined twice, an included file that includes, an unsafe path, a manifest that does not describe `tariff.json`, a declared catalogue that is missing) is rejected: a reader MUST NOT read it.

A validator SHOULD also warn about an undeclared file in `translations/`, a key of a catalogue that names no text of the tariff, a text compared with `market` that is not a country code, and give the coverage of each declared language (§2.8). It SHOULD also warn when a property reads a property declared after it (§11.2), when a block is used by no product, when the `price` of a `number` property does not read that property, directly or through a computed value (a lump sum where a price per unit was most likely meant, §9.1), and when a constant or a `data` entry is a text that has the form of a decimal string (`"71.67"`): it is a text, and most likely a number was meant (§4.2).

---

## 16. Not in 0.1

Left for later versions, with the module that will hold them: variants, extensions and private-use subtags of language tags, ICU `date`, `time` and `choice` arguments and number skeletons, gender and other grammatical agreement beyond `select`, texts of `media` labels and of `visual` in catalogues, a market per order line other than the item's own, package signatures (00), several suppliers in one package (01), free values for a choice (02), quantity break prices (05), commercial conditions exchange and targeted promotions (13), configurator bridge (14). The order and its acknowledgement are in Part 2. The vocabulary of semantic codes and the profiles are published separately (`profiles/`).

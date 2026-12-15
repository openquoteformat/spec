# OpenQuote Format 0.1 — Part 0: Foundations (working draft)

Status: **working draft 0.1**. This file is normative, in English.

This part gives what the other parts rely on: the documents they refer to, the meaning of the words they use, and what it means to conform.

Contents: 1 Parts · 2 Normative references · 3 Terms and definitions · 4 Conformance · 5 Versions

---

## 1. Parts

| Part | File | Content |
|---|---|---|
| 0 | `part-0-foundations.md` | References, terms, conformance (this file) |
| 1 | `oqf-0.1.md` | Core: tariff document, expressions, evaluation, result, dealer conditions, their layers and their restrictions, supplier agreements, conformance cases |
| 2 | `part-2-order.md` | Order and acknowledgement |

Profiles (`profiles/`), guides (`guides/`) and design notes (`spec/0.1/en/notes/`) are not normative.

---

## 2. Normative references

| Reference | Used for |
|---|---|
| RFC 2119, *Key words for use in RFCs to Indicate Requirement Levels* | MUST, MUST NOT, SHOULD, MAY |
| RFC 8259, *The JavaScript Object Notation (JSON) Data Interchange Format* | every document |
| RFC 3629, *UTF-8, a transformation format of ISO 10646* | encoding of every document |
| JSON Schema, draft 2020-12 | the schemas in `schemas/0.1/` |
| The Unicode Standard | code points, order of texts, simple case mapping |
| ISO 4217, *Codes for the representation of currencies* | `tariff.currency` |
| ISO 8601-1, calendar dates in the form `YYYY-MM-DD` | every date |
| BCP 47 (RFC 5646), *Tags for Identifying Languages*, restricted as Part 1 §2.7 says | language tags of labels, descriptions and catalogues |
| RFC 4647, *Matching of Language Tags*, section 3.4 (lookup) | the fallback chain of a text (Part 1 §2.3) |
| ISO 639-1 (two-letter language codes; ISO 639-2/3 where a language has none) and ISO 15924 (four-letter scripts) | the language and the script of a locale tag |
| Unicode CLDR plural rules and ICU MessageFormat (the subset of Part 1 §2.9) | plural categories and message labels with arguments |
| UN/ECE Recommendation 20, *Codes for Units of Measure Used in International Trade* | units |
| ISO 3166-1, alpha-2 country codes (upper case, assigned codes only) | markets, the country of a locale tag and addresses (Part 1 §2.7) |
| FIPS 180-4, *Secure Hash Standard* (SHA-256) | hashes of package files and of tariffs |
| RFC 6902, *JavaScript Object Notation (JSON) Patch*, and RFC 6901, *JavaScript Object Notation (JSON) Pointer* | informative: the changes of a visual (Part 1 §12.2) |
| ZIP File Format Specification (APPNOTE), deflate or stored entries | the `.oqf` package |

Informative: EN 12216 (shutters, external blinds, internal blinds: terminology), EN 12433 (industrial, commercial and garage doors and gates: terminology) and EN 12519 (windows and pedestrian doors: terminology) are the base of the vocabulary of the profiles.

---

## 3. Terms and definitions

**tariff** — the description, by one supplier, of products that can be configured and of their prices, for a period.

**tariff document** — the JSON document that holds a tariff (Part 1 §3).

**package** — a tariff document with its parts, its conformance cases and its media, as a directory or a ZIP archive (Part 1 §1.1).

**supplier** — the party that publishes a tariff and manufactures or supplies the products.

**dealer** — the party that configures products for an end customer, buys them from the supplier and resells them.

**end customer** — the party the dealer sells to.

**product** — anything that can be configured and priced (Part 1 §4).

**block** — a bundle of definitions shared by several products (Part 1 §4).

**effective definition** — the definition of a product once its blocks are merged into it (Part 1 §4.1).

**property** — something the user chooses or enters: a choice, a number, a yes or no, a text (Part 1 §5).

**value** — one of the choices of a choice property; also, the current content of any property.

**option** — in trade language, a property whose values have a price. It is not a separate construct of the format.

**component** — a place, in a product, where another product can go (Part 1 §6).

**instance** — one product placed in a component.

**item** — a product being evaluated with its input: the root product of an evaluation, or an instance.

**ordered item** — an entry of the `items` of an order: an input and the result computed for it (Part 2 §2).

**position** — one of the named places a component stands for when it carries `positions` (Part 1 §6): the four sides of a pergola, for instance. Each position gives one component, and the instances placed in it are ordinary instances.

**scope** — the names an expression can read in an item: its properties, computed values, constants, `quantity`, `position` and `index` (Part 1 §8.4).

**table** — data referred to by expressions: a grid or a rows table (Part 1 §7).

**expression** — a formula of the language of Part 1 §8.

**rule** — a condition that, when true, gives a message that forbids, warns or informs (Part 1 §10).

**price line** — an amount produced by the evaluation, with its discount code (Part 1 §9).

**discount code** — the category of a price line, to which a dealer's conditions are attached.

**dealer conditions** — discounts and coefficients agreed between a supplier and a dealer; they are not part of a tariff (Part 1 §13).

**layer of conditions** — one of several conditions documents applied together in cascade, held by the supplier, a program (a buying group) or the dealer itself: their discounts follow each other and their restrictions add up (Part 1 §13.4).

**restriction** — a product, a range, an option or a value that the dealer conditions withdraw from what a dealer may quote, hidden, greyed out with a reason or flagged; decided by the supplier, the program or the dealer itself (Part 1 §13.3).

**supplier agreement** — a document in which a supplier grants advantages on the purchase price (a promotion on a range, a negotiated net price, a franco), for a period and for some dealers, groups, markets or a code; it is not part of a tariff (Part 1 §13.1).

**stage** — `quote` or `order`: whether an evaluation is made to price, or to manufacture (Part 1 §5.6).

**input** — what the user explicitly chose or entered, given to an evaluation (Part 1 §11.1).

**result**, **configured item** — what an evaluation returns for an item (Part 1 §12).

**conformance case** — an input with the result expected for it (Part 1 §14).

**locale tag** — a language, or a language as used in a country, written `fr`, `fr-BE`, `zh-Hant-TW` (Part 1 §2.7).

**market** — a country (an ISO 3166-1 alpha-2 code) where products are sold, which carries the rules of that country (Part 1 §3.1).

**catalogue** — a file of the texts of one locale, kept outside the tariff document (Part 1 §2.8).

**order** — configured items sent by a dealer to a supplier (Part 2).

**acknowledgement** — the supplier's answer to an order (Part 2).

**supplier order date** — the date on which the supplier registers an order (Part 2 §3). The version of a tariff that applies to an order is the one valid on that date (Part 1 §3).

**reader** — a program that evaluates tariffs.

**validator** — a program that decides whether a tariff is valid (Part 1 §15).

**converter** — a program or a method that produces a tariff from another description. Converters are outside this specification.

**profile** — the shared vocabulary of a product type: its elements, its components, its semantic codes.

**semantic code** — a code that says what a property, a value or a component is, whatever the supplier calls it.

**identifier**, **key**, **value id** — the three kinds of names (Part 1 §2.1).

---

## 4. Conformance

### 4.1 Documents

| Class | Conforms when |
|---|---|
| **Tariff document** | it matches its schema and satisfies rules 1 to 9 and 11 of Part 1 §15 |
| **Package** | its layout and manifest follow Part 1 §1.1, its tariff document conforms, and every case of its conformance files passes (rule 10) |
| **Result** | it is what Part 1 §11 gives for some input and some conforming tariff |
| **Conformance file**, **conditions document**, **agreement document** | they follow Part 1 §14, §13, §13.1 and their schemas |
| **Order**, **acknowledgement** | they follow Part 2 and their schemas; for an order, the check of Part 2 §4 accepts it |

### 4.2 Programs

| Class | Conforms when |
|---|---|
| **Validator** | it declares valid every conforming tariff document and invalid every other |
| **Reader, level 1 (pricing)** | it refuses invalid tariffs; for every conforming tariff and every input it returns the result of Part 1 §11 and §12; it passes every case of `examples/` and `conformance/`; when it applies dealer conditions it follows Part 1 §13, applies their restrictions (§13.3) and applies several documents as layers in cascade (§13.4), and when it applies supplier agreements it follows Part 1 §13.1. It reads a package given as a directory and a tariff document alone; reading the ZIP form (`.oqf`) is optional |
| **Reader, level 2 (ordering)** | level 1, and it writes conforming orders and checks orders as in Part 2 §4 |

A reader is free in everything this specification does not define: how choices are shown, in which order, with which pictures, in two or three dimensions.

### 4.3 Claims

A claim of conformance states the specification version, the class and, for a reader, the level: "conforming OpenQuote Format 0.1 reader, level 2". While the specification is a working draft, a claim also names the draft it was made against, and holds only for that draft.

### 4.4 Extensions

A document MAY carry members whose name starts with `x-`. A reader MUST ignore the extension members it does not know: it neither checks nor evaluates them. An extension MUST NOT change the result of an evaluation. A document that needs an extension to be evaluated correctly does not conform.

This applies to every JSON object that this specification defines with a fixed list of members, including price forms, table axes and columns, default candidates, combinations and the nodes of the JSON form of expressions (Part 1 §8.7). It does not apply to an object whose members are names chosen by the author (`products`, `blocks`, `tables`, `constants`, `data`, `bind`, `visual`, `measures`, the `values` and `components` of an input, the `properties` and `components` of an expected result, the `codes` of dealer conditions, the `tables` of an agreement) nor to the languages of a label or of a description text, nor to the variants of a description: a name there is an identifier, a key or a language tag, never an extension.

---

## 5. Versions

The specification version is written `major.minor` in the member `oqf` of every document.

- A change of **minor** version only adds: a tariff that conforms to `1.2` conforms to `1.3`.
- A change of **major** version may break.
- Before `1.0`, every version may break: `0.1` documents are not promised to conform to `0.2`.

A reader states the versions it accepts and MUST refuse a document whose version it does not accept.

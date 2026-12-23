# OpenQuote Format 0.4 — Part 0: Foundations (working draft)

Status: **working draft 0.4**. This file is normative, in English.

This part gives what the other parts rely on: the documents they refer to, the meaning of the words they use, and what it means to conform.

Contents: 1 Parts · 2 Normative references · 3 Terms and definitions · 4 Conformance · 5 Versions · 6 Changes from 0.3 · 7 Earlier changes (0.1 to 0.3) · 8 Security

---

## 1. Parts

| Part | File | Content |
|---|---|---|
| 0 | `part-0-foundations.md` | References, terms, conformance (this file) |
| 1 | `oqf-0.4.md` | Core: tariff document, expressions, evaluation, result, dealer conditions, their layers and their restrictions, supplier agreements, conformance cases |
| 2 | `part-2-order.md` | Order and acknowledgement (optional module) |
| 3 | `part-3-print.md` | Print: documents made from a package, as HTML and PDF (optional module) |
| A | `annex-a-functions.md` | Function reference of Part 3, generated from `print/0.4/functions.json` (normative) |
| 4 | `part-4-factory.md` | Factory: supplier order forms, from an order to a filling plan and to PDF forms (optional module) |
| 5 | `part-5-edition.md` | Dealer edition: what a dealer puts forward, renames and prints from a tariff, under whose name and at which prices (optional module) |

Profiles (`profiles/`) and guides (`guides/`) are not normative.

---

## 2. Normative references

| Reference | Used for |
|---|---|
| RFC 2119, *Key words for use in RFCs to Indicate Requirement Levels* | MUST, MUST NOT, SHOULD, MAY |
| RFC 8259, *The JavaScript Object Notation (JSON) Data Interchange Format* | every document |
| RFC 7493, *The I-JSON Message Format* | no duplicate member names in an object (§8) |
| RFC 3629, *UTF-8, a transformation format of ISO 10646* | encoding of every document |
| JSON Schema, draft 2020-12 | the schemas in `schemas/0.4/` |
| The Unicode Standard | code points, order of texts, simple case mapping |
| ISO 4217, *Codes for the representation of currencies* | `tariff.currency` |
| ISO 8601-1, calendar dates in the form `YYYY-MM-DD` | every date |
| BCP 47 (RFC 5646), *Tags for Identifying Languages*, restricted as Part 1 §2.7 says | language tags of labels, descriptions and catalogues |
| RFC 4647, *Matching of Language Tags*, section 3.4 (lookup) | the fallback chain of a text (Part 1 §2.3) |
| ISO 639-1 (two-letter language codes; ISO 639-2/3 where a language has none) and ISO 15924 (four-letter scripts) | the language and the script of a locale tag |
| Unicode CLDR plural rules and ICU MessageFormat (the subset of Part 1 §2.9) | plural categories and message labels with arguments |
| Liquid template language (LiquidJS 10 implements it) | the templates of Part 3 §5 |
| CommonMark | the Markdown pages of Part 3 §6 |
| HTML Living Standard; CSS Paged Media Module Level 3; CSS Fragmentation Module Level 3 | the documents of Part 3 and their pages |
| ISO 32000 (PDF) and ISO 19005 (PDF/A) | the PDF output of Part 3 §8 and §11 |
| ISO/IEC 18004 (QR Code) | `qrcode` of Part 3 §11.1 |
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

**module** — an optional part of a package, with its own folder and its own conformance (§4.5). Part 3 is the `print` module Part 4 is the `factory` module and Part 5 is the `edition` module.

**print module**, **print renderer**, **print model**, **template**, **tag**, **amount mark** — Part 3 §1.3.

**factory module**, **order form**, **filling plan**, **factory planner**, **factory renderer** — Part 4. The module is the folder `factory/` of a package; the planner turns an order into a plan; the renderer turns a plan into HTML and PDF forms.

**edition**, **dealer settings file**, **mark**, **signature**, **white label**, **neutral document**, **network**, **given package**, **edition renderer** — Part 5 §1.3.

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
| **Print module** | the folder `print/` of a package follows Part 3 §2 to §4, its documents match their schemas, and rules P1 to P9 of Part 3 §15 hold |
| **Print document** | it is made by a print renderer and passes the check of Part 3 §13 |
| **Factory module** | the folder `factory/` of a package follows Part 4, its documents match their schemas, and rules F1 to F14 of Part 4 hold |
| **Factory plan** | it is what Part 4 gives for an order and a package, and it passes the check of Part 4 |
| **Edition**, **dealer settings file** | they match their schemas and follow Part 5 §3 to §6 |
| **Given package** | it is a conforming package that follows Part 5 §8 |

### 4.2 Programs

| Class | Conforms when |
|---|---|
| **Validator** | it declares valid every conforming tariff document and invalid every other |
| **Reader, level 1 (pricing)** | it refuses invalid tariffs; for every conforming tariff and every input it returns the result of Part 1 §11 and §12; it passes every case of `examples/` and `conformance/`; when it applies dealer conditions it follows Part 1 §13, applies their restrictions (§13.3) and applies several documents as layers in cascade (§13.4), and when it applies supplier agreements it follows Part 1 §13.1. It reads a package given as a directory and a tariff document alone; reading the ZIP form (`.oqf`) is optional |
| **Reader, level 2 (ordering)** | level 1, and it writes conforming orders and checks orders as in Part 2 §4 |
| **Print renderer** | it implements Part 3 and Annex A, asks every amount of a reader of level 1, marks every amount (Part 3 §7.2) and offers the check of Part 3 §13 |
| **Factory planner** | it implements the planning of Part 4 (order to plan) and the check of a plan; it needs no PDF library and MAY run in a browser |
| **Factory renderer** | it implements the rendering of Part 4 (plan to HTML and to PDF forms with real fields) and the complete check of Part 4; it shows no amount (Part 4) |
| **Edition renderer** | it is a print renderer that implements Part 5, and rules E1 to E12 hold for what it writes |

A reader that ignores the folders `print/`, `factory/` and `edition/` of a package conforms: Parts 3, 4 and 5 are modules (§4.5). A reader is free in everything this specification does not define: how choices are shown, in which order, with which pictures, in two or three dimensions.

### 4.3 Claims

A claim of conformance states the specification version, the class and, for a reader, the level: "conforming OpenQuote Format 0.4 reader, level 2", "conforming OpenQuote Format 0.4 print renderer", "conforming OpenQuote Format 0.4 factory planner", "conforming OpenQuote Format 0.4 factory renderer" or "conforming OpenQuote Format 0.4 edition renderer". While the specification is a working draft, a claim also names the draft it was made against, and holds only for that draft.

### 4.4 Extensions

A document MAY carry members whose name starts with `x-`. A reader MUST ignore the extension members it does not know: it neither checks nor evaluates them. An extension MUST NOT change the result of an evaluation. A document that needs an extension to be evaluated correctly does not conform. One exception: a member `print`, or a member whose name begins with `x-print`, at the root of a tariff document is not ignored; it makes the document invalid (Part 3 rule P4).

This applies to every JSON object that this specification defines with a fixed list of members, including price forms, table axes and columns, default candidates, combinations and the nodes of the JSON form of expressions (Part 1 §8.7). It does not apply to an object whose members are names chosen by the author (`products`, `blocks`, `tables`, `constants`, `data`, `bind`, `visual`, `measures`, the `values` and `components` of an input, the `properties` and `components` of an expected result, the `codes` of dealer conditions, the `tables` of an agreement) nor to the languages of a label or of a description text, nor to the variants of a description: a name there is an identifier, a key or a language tag, never an extension.

### 4.5 Optional modules

The core is Part 1. Every other part is a **module**: a program may implement none, one or several of them, and a package may carry the files of none, one or several of them.

| Module | Part | Folder of a package | Name in `modules` |
|---|---|---|---|
| order | 2 | none (orders are separate documents) | none |
| print | 3 | `print/` | `print` |
| factory | 4 | `factory/` | `factory` |
| edition | 5 | `edition/` | `edition` |

Rules:

1. A reader of level 1 that ignores a module stays conformant. A module MUST NOT change the result of an evaluation (Part 1 §11).
2. The member `modules` of the manifest of a package lists the modules whose folder it carries (Part 1 §1.1). A package that carries `print/` MUST list `print`, a package that carries `factory/` MUST list `factory`, and a package that carries `edition/` MUST list `edition`. A reader ignores a module name it does not know.
3. The files of a module are files of the package: they are in `files` with their hashes (Part 1 §1.1).
4. The module `factory` and the folder `factory/` are defined by Part 4. Part 4 also reserves some names without defining them (for example `group`, `send`, `writers`, and the script role `item`): a package MUST NOT use a reserved name for anything else.
5. A tariff document carries nothing for any module (Part 3 §1.2). `supplier.whiteLabel` (Part 1 §3) is not an exception: it is a right that the supplier gives, whatever the program that uses it.

---

## 5. Versions

The specification version is written `major.minor` in the member `oqf` of every document.

- A change of **minor** version only adds: a tariff that conforms to `1.2` conforms to `1.3`.
- A change of **major** version may break.
- Before `1.0`, every version may break. `0.2` was made to be a superset of `0.1` (§7), `0.3` is a superset of `0.2`, and `0.4` of `0.3`: every `0.3` document is valid in `0.4` once its member `oqf` is changed (§6), but this is not promised for later versions.

A reader states the versions it accepts and MUST refuse a document whose version it does not accept. A reader of 0.4 accepts `0.1`, `0.2`, `0.3` and `0.4` for every document it reads (tariff, package manifest, dealer conditions, supplier agreement, translation catalogue, order) and refuses any other, `0.5` included. The edition and the dealer settings file begin with `0.4`. The documents read together need not be of the same version.

---

## 6. Changes from 0.3

0.4 is 0.3 plus one optional module, Part 5 (Dealer edition). Nothing in Parts 1 to 4 changes except what is listed here (and the new rows of §1 to §4 of this part). A program of 0.3 refuses a document marked `"oqf": "0.4"`. The complete list is in [changes-0.3-0.4.md](changes-0.3-0.4.md).

- **Added**: Part 5 (Dealer edition): the module `edition` and its folder `edition/`, the edition, the dealer settings file, the edition renderer, and rules E1 to E12.
- **Added** (Part 1 §3, §13): the optional member `whiteLabel` of `supplier` in a tariff and of the dealer conditions of the layer `supplier` (Part 5 §5.2).
- **Added** (Part 3 §4.1): the optional members `options`, `optionGroups` and `presets` of the settings of a print model (Part 5 §7); the variables that a template receives from an edition (Part 3 §5.5).
- **Changed**: §4.5 and Part 1 §1.1: `edition` is a module like `print` and `factory`.
- **Changed**: paths and version strings: the specification is in `spec/0.4/`, Part 1 is `oqf-0.4.md`, the schemas are in `schemas/0.4/`, and they accept `"oqf": "0.1"`, `"0.2"`, `"0.3"` and `"0.4"`. The conformance suites of 0.1, 0.2 and 0.3 stay where they are and still hold, but for the four cases of 0.3 that refuse the version `0.4` as unknown (listed in `conformance/0.4/README.md`); `conformance/0.4/` adds the cases of Part 5.
- **Unchanged**: the expressions, the evaluation and its amounts, the order, the factory module, supplier agreements and conformance cases. No price changes.

---

## 7. Earlier changes (0.1 to 0.3)

**From 0.2 to 0.3.** 0.3 is 0.2 plus one optional module, Part 4 (Factory), and the corrections listed below. Nothing in Parts 1, 2 and 3 changes except what is listed here (and the new rows of §1 to §4 of this part). A program of 0.2 refuses a document marked `"oqf": "0.3"`. The complete list, with the new members and documents, is in [changes-0.2-0.3.md](../../0.3/en/changes-0.2-0.3.md).

- **Added**: Part 4 (Factory): the module `factory`, its folder `factory/`, the filling plan, the factory planner and the factory renderer, and rules F1 to F14.
- **Added**: the classes of §4.1 (factory module, factory plan) and of §4.2 (factory planner, factory renderer).
- **Changed**: §4.5 and Part 1 §1.1: `factory` is no longer reserved for a later version, it is defined by Part 4. The note `0.3-factory.md` of 0.2 is replaced by Part 4 and is not part of 0.3.
- **Reserved**: in the manifest of the factory module, the names that Part 4 keeps without defining them: `group`, `send`, `writers` and the script role `item`.
- **Changed**: paths and identifiers: the specification is in `spec/0.3/`, Part 1 is `oqf-0.3.md`, the schemas are in `schemas/0.3/`, and the conformance suites of the modules are in `conformance/0.3/`.
- **Changed**: the version strings. The schemas of 0.3 accept `"oqf": "0.1"`, `"oqf": "0.2"` and `"oqf": "0.3"`.
- **Corrected** (Part 1): the security rules of a package (§8 of this part, Part 1 §1.1): a file that is not listed refuses a package of 0.3 and symbolic links are refused; the bounds of a discount and of a coefficient of dealer conditions (Part 1 §13); the check of `modules` for 0.3 (Part 1 §1.1); the schema of a priced result (`priced-result.schema.json`); the member `currency` of a result and of an agreement.
- **Corrected** (Part 2): what the `result` of an order is and how a dealer with restrictions writes it; no member of the dealer's prices in a result; no component or instance in excess; `taxCategory` compared; the members `tariff.contentSha256` and `tariff.currency`; the basket of an acknowledgement.
- **Corrected** (Part 3): a script is allowed in a page, and the renderer cuts the network and reads no file outside the folder of the document while it renders, a blocked request failing the check and breaking rule P2 (§2.3); a print model keeps `tariff.version` when what computes is the same (§2.2); a tariff that is not in `EUR` is refused (§7.7, rule P7); rule P7 also covers `target.sha256`, the hash of `tariff.json`; a page with no script has no `window.oqfReady` to set (§10).
- **Corrected** (Part 4, since its first draft): the network cut while a form is rendered (§2.3), and the other corrections of [changes-0.2-0.3.md](../../0.3/en/changes-0.2-0.3.md) §7.
- **Unchanged**: the expressions, the evaluation and its amounts, supplier agreements (but for `currency`), and conformance cases. No price changes.

**From 0.1 to 0.2.** 0.2 is 0.1 plus one optional module. Nothing in Parts 0, 1 and 2 changes except what is listed here (and the new rows of §1 to §4 of this part); a program that implements 0.1 and ignores `print/` implements 0.2.

- **Changed**: Part 2 (order and acknowledgement) is now an optional module (§4.5). The text of Part 2 is unchanged; what changes is that a reader of level 1 need not implement it, and a reader of level 2 does.
- **Changed**: Part 1 §1.1 (package): the layout lists `print/`, the manifest has the member `modules`, and the files of a module are listed in `files` with their hashes like every other file of the package.
- **Changed**: paths and identifiers: the specification is in `spec/0.2/`, Part 1 is `oqf-0.2.md`, the schemas are in `schemas/0.2/` with the `$id` base of that folder, and references to `spec/0.1/`, `schemas/0.1/` and `oqf-0.1.md` follow. The conformance suite stays in `conformance/0.1/`.
- **Added**: Part 3 (Print) and Annex A (function reference), with their schemas `print-manifest.schema.json`, `print-settings.schema.json` and `functions.schema.json`.
- **Added**: the member `modules` of the package manifest (Part 1 §1.1) and §4.5 of this part (optional modules, conformance classes of the print module and of the print renderer).
- **Added**: the folder `print/` in the layout of a package (Part 1 §1.1), the rule that its files are hashed in `files`, and rule P4 (a tariff carries nothing for printing).
- **Reserved**: the module name `factory` and the folder `factory/` (Part 4, announced for 0.3).
- **Independent versions**: the version of a package manifest and the version of its tariff are independent. A manifest of 0.2 (with `modules`) MAY accompany a tariff whose `oqf` is `"0.1"`, and a reader of 0.2 reads a tariff of 0.1 (the schemas of 0.2 accept both).
- **Changed**: the version strings. The schemas of 0.2 accept `"oqf": "0.1"` and `"oqf": "0.2"`.
- **Unchanged**: the tariff document, expressions, evaluation, results, dealer conditions, supplier agreements, conformance cases, the order and the acknowledgement.

---

## 8. Security

A package is **untrusted data**: whoever opens it did not write it, and it may have been modified on the way. A program that reads a package, a conditions document, an agreement, an order or an acknowledgement applies the following rules.

1. **No network.** Nothing in a package makes a program connect to anything. A document made from a package loads nothing from outside it (Part 3, Part 4).
2. **Scripts.** A script of a package runs either in a sandbox that gives it only what its module declares (Part 4 §7), or in a renderer that has no network and reads no file outside the folder of the document (Part 3). A program that cannot do so refuses to run it.
3. **Paths.** A path written in a package (in `include`, `files`, `media`, a module or an archive) is relative, uses `/`, has no `..` segment, no `\` and no drive letter, and does not start with `/`. A package has no symbolic link. A reader MUST reject a package that breaks one of these rules.
4. **Archive.** A ZIP archive has no two entries with the same path. A reader states its limits and SHOULD accept at least 10 000 files, 200 MB once decompressed, and a depth of 100 levels (nested folders, nested JSON values, nested expressions).
5. **JSON.** An object has no two members with the same name (RFC 7493): a reader MUST refuse such a document rather than keep one of the values, since two programs could keep different ones.
6. **Limits.** Going over a limit is a clear error that names it, never a crash, a hang or a partial result.
7. **Orders.** An order holds personal data: names, contacts, a delivery address, a site reference and free text, which may name an end customer. It is sent to the supplier it names and to nobody else; a program does not add it to a document or a service that the user did not ask for. An order carries none of the dealer's purchase or sale prices per item (Part 2 §2).

# The format in brief (working draft 0.2)

> Guide, not normative.

A summary of the normative text: [oqf-0.2.md](../spec/0.2/en/oqf-0.2.md).

## What a tariff contains

A tariff is a **package**: a directory (or a `.oqf` zip) of JSON files, with the images beside them.

| Building block | Role | Example |
|---|---|---|
| **Ranges** | The tree for browsing the catalogue. No effect on calculation. | Pergolas, Vertical screens |
| **Product** | What is configured and priced. | BioClim PX pergola |
| **Block** | What several products share, written once. | The options common to all the shutters of a range |
| **Property** | What the user chooses or enters: a choice in a list, a number, yes/no, text. | Width, Operation, Colour |
| **Value** | One possible choice in a list, with its price if any. | Radio motor, + 189 € |
| **Component** | A place where **another product** goes. | Left screen of a pergola |
| **Table** | A price grid with one or several inputs (dimensions, and choices such as the operation), or a data table. | Price by width and projection; list of fabrics |
| **Rule** | Forbids, warns or informs, with a message. A table of combinations says which options exclude one another. | Maximum area 28 m²; this motor does not go in that box |
| **Price line** | An amount, with its **discount code**. | Base price, lighting, eco-contribution |

## Options and products inside products

- An **option** is a property whose values have a price. This is the most common case: motorisation, colour, remote control.
- A **contained product** is a real product placed inside another: it has its own options, its own rules, its own prices and its own discount codes. The same product can be sold alone.
- Two ways to place it:
  - the user places it ("I add a screen on the left");
  - an option of the parent product brings it ("front closure: screen" makes the front screen appear).
- The parent can **impose** values on the child (the screen's width comes from the pergola's projection and is locked) or only **suggest** them (the box colour follows the structure colour but can still be changed).
- The child can read the parent ("no motor if the pergola has no power supply"), and the parent can count its children ("factory fitting: 60 € per screen").

Complete example: [examples/pergola](../examples/pergola/).

## How the price is calculated

1. Every line has an amount and a **discount code**. The tariff gives the supplier's list prices; the dealer's discounts and coefficient stay **outside the tariff**.
2. Price forms available: fixed amount, price per unit of measure (per m², per metre, with a minimum and rounding of the quantity), percentage of other lines, grid, or formula.
3. Each line is rounded **before** it is added. Calculations use exact decimals, never binary numbers.
4. The dealer's conditions apply **line by line**: purchase = amount minus the discounts of the code, sale = purchase × coefficient. An eco-contribution line is the exception: it is passed on at the same amount (purchase = sale).

## Beyond the price

The same package also carries what a program needs around the price. None of it changes a total.

- **Descriptions with variants** (§2.6): a range, product, option or value can have a `description` with a `default` text and optional `simple` (end customer), `detailed` (trade), `factory` and `supplier` wordings. `false` on a variant means "none, on purpose".
- **Ranges are a tree** (§3): a range holds either products or sub-ranges, as deep as needed, with a `display` hint (`list`, `images`, `grid`).
- **Measures** (§4.4): a weight in `KGM`, an area, a count. A product writes its own value; the format adds the components. A price line can use a measure (`measure.weight`).
- **Performances and certifications** (§4.5, §4.6): stated characteristics of the product (a thermal transmittance, an acoustic insulation, a wind class) and its marks (CE, NF, ISO 9001…), kept as structured members of the configured item so that a program can show them apart, as a table or as badges. They may depend on the configuration, change no price, and are not added up over the components.
- **Eco-contribution per scheme** (§9.7): a line of kind `eco` names the take-back `scheme` it is paid to. It is listed apart in the `eco` member of the result, never inside `unitTotal` or `total`, and the dealer passes it on at exactly the same amount: no discount, no coefficient (§13).
- **Tax category** (§9.8): a `taxCategory` (`standard`, `reduced`, `exempt`) on a line, so that the program that applies VAT knows the rate to use. The tariff states no rate.
- **Visual descriptor** (§12.1): a `visual` object with a `type` path (`window/casement`, `pergola/bioclimatic`) and the members that the [profile](../profiles/README.md) of the product type recommends, so a renderer can draw any supplier's product. `diffVisual` (§12.2) gives the JSON Patch between two visuals, to redraw only what changed.

## What is guaranteed

- **The same result everywhere.** The calculation is a pure function: the same tariff and the same choices give the same result, whatever the software and whatever the order of clicks.
- **Nothing is chosen silently.** The tariff gives an ordered list of defaults. If none applies, the option stays "not chosen", and blocks if it is required.
- **Nothing is corrected silently.** A dimension out of bounds is kept as entered and reported. A choice that has become impossible is reported, and comes back if it becomes possible again.
- **A missing price blocks.** An empty cell in a grid is never worth zero.
- **Quote and order kept apart.** Manufacturing options are required only at the order and never change the price shown to the customer. A charge that belongs to the dealer (reinforced pallet) is a separate line.
- **Tests shipped with the tariff.** Each package can carry cases: "with these choices, here is the expected price to the cent". A program is conformant when it passes them all.

## What exists today

| Item | Where | Status |
|---|---|---|
| Specification text | `spec/0.2/en/oqf-0.2.md` | working draft 0.2 |
| JSON Schemas | `schemas/0.2/` | written, checked against the examples and 190 faulty documents |
| Roller shutter example | [examples/roller-shutter](../examples/roller-shutter/) | 9 cases computed by hand |
| Pergola with screens example | [examples/pergola](../examples/pergola/) | 9 cases computed by hand |
| Bicycle example, three levels | [examples/bicycle](../examples/bicycle/) | 5 cases computed by hand |
| Reference reader | the `reader/` folder of the `tools` repository | validates, calculates, replays the cases; all the hand-computed cases of the examples and of the conformance suite pass |

To try it:

```bash
node ../tools/reader/bin/oqf.js test examples/pergola/tariff.json examples/pergola/cases.json
```

## Printing (optional, from 0.2)

A package can carry a folder `print/` that says how its tariff is printed: price lists, product sheets, catalogues, as HTML and PDF. The tariff carries nothing for printing, and a printed price is never copied: every amount is asked from a reader when the document is made, and marked so that a check can ask for it again.

![From the package to the checked PDF](../spec/0.2/assets/build-chain.svg)

An illustrative price list of the roller-shutter example, in two styles:

![A price list in the classic style](../spec/0.2/assets/render-classic.png)

Read [Part 3](../spec/0.2/en/part-3-print.md) (start with §1, §2 and §7), then the [function reference](../spec/0.2/en/annex-a-functions.md). A reader that ignores `print/` stays conformant.

## Order forms and documents of a dealer (optional, drafts 0.3 and 0.4)

Two drafts add an optional module each, and change nothing in the way a price is computed:

- **Factory** ([Part 4](../spec/0.3/en/part-4-factory.md), draft 0.3): the order form of the supplier, filled from an order, as a PDF with real fields. Guide: [order forms](order-forms.md).
- **Dealer edition** ([Part 5](../spec/0.4/en/part-5-edition.md), draft 0.4): a dealer prints the tariff of a supplier with its favourites, its names, its logo and its sale prices, without touching the tariff. Guide: [make your own documents](make-your-own-documents.md).

## What is not there yet

See §16 of [Part 3](../spec/0.4/en/part-3-print.md) for print, §13 of [Part 5](../spec/0.4/en/part-5-edition.md) for the documents of a dealer; for the core, §16 of the [specification](../spec/0.2/en/oqf-0.2.md).

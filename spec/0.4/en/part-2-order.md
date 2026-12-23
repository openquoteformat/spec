# OpenQuote Format 0.4 — Part 2: Order (working draft)

Status: **working draft 0.4**. This file is normative, in English.

Part 1 ([oqf-0.4.md](oqf-0.4.md)) defines the tariff and the result of a configuration. This part defines how configured items are **sent to the supplier** and how the supplier **answers**, without anything being typed again. Section numbers of Part 1 are written "Part 1 §n".

The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

Contents: 1 Scope · 2 Order document · 3 Rules of an order · 4 Checking an order · 5 Acknowledgement · 6 Not in 0.4

---

## 1. Scope

An **order** carries one or more configured items from a dealer to a supplier, with the identity of the tariff they were configured with. An **acknowledgement** is the supplier's answer.

How the documents travel (file, e-mail, web service, EDI) is not defined here. Both documents are JSON, UTF-8, described by `schemas/0.4/order.schema.json` and `schemas/0.4/acknowledgement.schema.json`.

An order does not carry dealer conditions (Part 1 §13), nor the content of the supplier agreements (Part 1 §13.1): the supplier knows what it granted. It names the agreements the dealer relied on, and the codes typed, so that the supplier can recalculate.

---

## 2. Order document

```json
{
  "oqf": "0.4",
  "order": {
    "id": "D-2026-00417", "date": "2026-11-12",
    "reference": "Smith site", "requestedDelivery": "2026-12-08",
    "comment": "Morning delivery"
  },
  "supplier": { "id": "demo" },
  "dealer": {
    "id": "GB-0042", "name": "Northern Shutters", "account": "C01234",
    "contact": { "name": "A. Taylor", "email": "commandes@example.com", "phone": "+44 20 7946 0000" }
  },
  "delivery": {
    "name": "Northern Shutters, depot",
    "address": { "lines": ["12 Workshop Street"], "postalCode": "AB1 2CD", "city": "Exampleton", "country": "GB" },
    "contact": { "name": "Reception", "phone": "+44 20 7946 0001" },
    "instructions": "Dock no. 2"
  },
  "tariff": { "id": "demo_outdoor", "version": "2026.1", "sha256": "…", "contentSha256": "…", "currency": "EUR" },
  "items": [
    { "line": 1, "mark": "Terrasse sud",
      "input": { "product": "bioclim_px", "stage": "order", "values": { "width": 4500, "drain_side": "left" } },
      "result": { "…": "the result of Part 1 §12 for this input" } }
  ]
}
```

| Member | Meaning | Required |
|---|---|---|
| `oqf` | specification version | yes |
| `order.id` | the dealer's order number: a non-empty string of at most 64 characters | yes |
| `order.date` | date the dealer issues the order (ISO 8601 date) | yes |
| `order.reference` | free text: site, end customer file | no |
| `order.requestedDelivery` | requested delivery date | no |
| `order.comment` | free text for the supplier | no |
| `order.market` | the market of the basket lines and rules (Part 1 §9.9): a country code or `null`; absent means the default market of the tariff | no |
| `supplier.id` | the supplier the order is for (a key, Part 1 §2.1) | yes |
| `dealer.id` | the dealer's identifier (a non-empty string) | yes |
| `dealer.name`, `dealer.account`, `dealer.contact` | name, customer account number at the supplier, contact | `name` yes |
| `delivery` | where to deliver: `name`, `address`, `contact`, `instructions` | no |
| `tariff` | the tariff the items were configured with: `id`, `version`, and `sha256`, `contentSha256`, `currency` | `id`, `version` yes |
| `items` | the ordered items, at least one | yes |
| `basket` | the lines the tariff defines for the order as a whole (Part 1 §9.9): `{ "lines", "itemsTotal", "total" }`, below | when the tariff has `basketLines` or `basketRules` |
| `agreements` | the supplier agreements (Part 1 §13.1) that the dealer's program applied to the prices of the order: `[{ "id", "version", "codes"? }]`, `codes` being the codes typed | no |
| `purchaseTotal` | the purchase total the dealer's program obtained with the conditions and the agreements (decimal string); informative | no |

A **contact** is `{ "name"?, "email"?, "phone"? }`. An **address** is `{ "lines": [1 to 4 strings], "postalCode"?, "city", "country" }`, `country` being an ISO 3166-1 alpha-2 code.

`tariff.sha256` is the SHA-256, in lower-case hexadecimal, of the bytes of `manifest.json` for a package, or of the tariff document when the tariff is a single document.

`tariff.contentSha256` is the hash of **what computes**. For a package it is made of `tariff.json` and of each file of its `include`: for each, one line made of its SHA-256 in lower-case hexadecimal, two spaces, its path in the package and a line feed (LF); the lines are sorted by path (compared as UTF-8 bytes), and `contentSha256` is the SHA-256 of their concatenation, in UTF-8. For a tariff that is a single document outside a package, without `include`, it is the SHA-256 of the document. With `include`, it is computed as for a package: one line for the document, under its file name, and one for each file of its `include`, under its path, both relative to the folder of the document. It does not change when a form, a print model, a picture or a translation of the package changes, whereas `sha256` does.

A program SHOULD write both. Hashes are compared without regard to case.

`tariff.currency` is optional: the ISO 4217 code of the amounts of the order. When present it MUST be the `tariff.currency` of the tariff, and so MUST the `currency` of a result of the order (Part 1 §12).

An **ordered item** (an entry of `items`, Part 0 §3) has:

| Member | Meaning | Required |
|---|---|---|
| `line` | line number in the order: an integer of at least 1, unique in the order | yes |
| `mark` | free text that identifies the item on site ("Kitchen window") | no |
| `input` | the input of Part 1 §11.1, with `stage` equal to `order` | yes |
| `result` | the result of Part 1 §12 for that input, with the tariff alone | yes |

The `result` of an ordered item is that of its `input` with the **tariff alone**: without dealer conditions, therefore without their restrictions, and without supplier agreements. It MUST NOT carry, at any level (instances and basket lines included), a member that these add: `purchase`, `sale`, `layers` and `benefits` on a line; `purchaseUnitTotal`, `purchaseTotal`, `saleUnitTotal`, `saleTotal`, `purchaseByLayer` and `agreements` on an item or a basket; `restrictions` on a property; a message `restricted`. The check refuses the order and names the member (§4). The member `purchaseTotal` of the order itself stays allowed, as an information.

The **basket** of an order is what the tariff adds to the items as a whole: a set-up fee due once per order, a carriage, a discount for the quantity of the order (Part 1 §9.9). It has the members of the result of a basket that depend on no text: `lines` (the lines of the basket, as the lines of an item, Part 1 §12), `itemsTotal` (the sum of the `total` of the items, eco-contribution excluded) and `total` (`itemsTotal` plus the lines). The items are those of the order, evaluated together by the tariff; the dealer's program writes what it obtained.

```json
"basket": { "lines": [ { "id": "carriage", "kind": "fee", "amount": "45.00", "discountCode": "std", "visibility": "customer" } ],
            "itemsTotal": "300.00", "total": "345.00" }
```

The quantity of an ordered item is `input.quantity`. The **market** of an ordered item is `input.market` and `result.market` (Part 1 §3.1): each item has its own, since one order may hold items sold in different countries; the country of the delivery address is not the market unless the input says so.

---

## 3. Rules of an order

1. An order is for **one supplier and one tariff version**. Items configured with several tariffs go in several orders.
2. `tariff.id` and `tariff.version` of the order, and `result.tariff` of every ordered item, MUST be equal.
3. Every ordered item MUST have `input.stage` equal to `order`, and its `result.status` MUST be `ok`: a configuration that is blocked, or on request, cannot be ordered.
4. Every `result` MUST be the result of evaluating its `input` with the named tariff version, and with nothing else (§2, §4).
5. `line` numbers MUST be unique.
5a. When the tariff has `basketLines` or `basketRules` (Part 1 §9.9), the order MUST carry `basket`, and the basket the tariff gives for the items of the order MUST have the status `ok`: a basket rule that forbids, or a basket line that is unavailable or on request, refuses the order as a blocked item does.
6. The tariff version that applies is the one valid on the **supplier order date** (Part 0 §3, Part 1 §3): the date on which the supplier registers the order. A dealer SHOULD re-evaluate its ordered items with the version valid on `order.date` before sending, and tell the user when an amount changed since the quote.

**A dealer with restrictions** (Part 1 §13.3). Restrictions may change a default, so a result evaluated with them is not the result of the tariff alone. Before it writes an ordered item, the dealer's program MUST:

1. evaluate the input with the dealer conditions, restrictions included: the status MUST be `ok`;
2. write in `input.values` each value that the restrictions changed with respect to the tariff alone (`null` when they leave the property without a value, `false` for a boolean), and likewise in `input.components` for the instances of components, as far as an input can set their values (Part 1 §11.1);
3. evaluate that input again without the conditions: this is the `result` of the order.

The values and the amounts of the tariff (the values of the properties, the lines and their `amount`, `unitTotal`, `total`, the instances) MUST be the same as at step 1. For a boolean, no value counts as `false`. When something else differs, the item cannot be ordered until the user has chosen the value. A property that a restriction hides and that the tariff does not accept without a value leaves the user nothing to choose: the item cannot be ordered with this restriction, and a program says so.

---

## 4. Checking an order

A program **checks** an order against a tariff as follows. The order is **accepted by the check** when no step fails.

1. The order matches the schema.
2. The tariff's `supplier.id`, `tariff.id` and `tariff.version` are those of the order. The hash matches when the tariff is available with its bytes (hashes are compared without regard to case): when the order has `tariff.contentSha256`, it decides alone, and a different `sha256` is then only an information (the package changed, not what computes); when it has not, `tariff.sha256`, if present, matches. `tariff.currency` and the `currency` of each result, when present, are the currency of the tariff.
3. The rules of §3 hold.
4. No `result`, at any level, carries a member of §2 that dealer conditions, restrictions or agreements add. For each ordered item, evaluating `input` with the tariff gives a result **equal** to `result`: the same `product`, `stage`, `market`, `hidden`, `quantity`, `status`, `unitTotal`, `total` and `orderCode`; the same properties with the same `visible`, `value` and `origin`; the same lines with the same `id`, `kind`, `amount`, `discountCode`, `visibility`, `net` (absent counts as `false`) and `taxCategory` (absent on both sides when the line has none), in the same order; the same `eco` (the eco-contribution per scheme, Part 1 §9.7: the same `scheme`, `taxCategory`, `unitAmount` and `total`, in the same order, and none when there is none) and the same `measures` (Part 1 §4.4: the same `id`, `unit`, `value` and `total`, in the same order); the same `performances` (Part 1 §4.5: the same `id`, `value`, `unit`, `unitText` and `standard`, in the same order, and none when there is none) and the same `certifications` (Part 1 §4.6: the same `id`, `scheme`, `reference`, `level` and `validTo`, in the same order, and none when there is none); note that `unitTotal` and `total` do not include the eco-contribution; the same messages by `code`, `rule`, `severity` and `on`, in any order; and exactly the same components and instances, with the same comparison for every instance, recursively: a component or an instance of the order that the calculation does not have refuses the order, at any level (the `assembly` of a component entry, Part 1 §6, is declared by the tariff, changes no calculation and is not compared; an order is presented as one article with its instances under it, Part 1 §12.4). Numbers are compared numerically, amounts as text. `text`, `label` and `visual` are not compared. An instance is evaluated at the stage of its parent (Part 1 §11.1), so the `stage` compared for an instance is that of the ordered item.

5. When the order carries `basket`, or the tariff has `basketLines` or `basketRules`, the items of the order (their `input`, in the order of `items`) are evaluated together as a basket (Part 1 §9.9, with the market `order.market`). The status of the basket is `ok` (§3 rule 5a), and `basket` has the same `lines` (the same `id`, `kind`, `amount`, `discountCode`, `visibility`, `net` (absent counts as `false`) and `taxCategory`, in the same order), the same `itemsTotal` and the same `total`. Amounts are compared as text.

**Agreements and purchase total.** The check of an order compares list amounts, never purchase prices, so `agreements` and `purchaseTotal` take no part in it. When the order carries `agreements`, the supplier SHOULD recalculate the purchase prices with its own conditions and the agreements in force on the date on which it registers the order (Part 1 §13.2), whatever the dealer's program obtained: a code that is wrong, an agreement that ended or that is not the dealer's gives a different price, and a difference with `purchaseTotal` is not an error of the order; the supplier tells it in the `message` of the acknowledgement (§5).

The check does not compare dates: which tariff version applies is decided by the supplier (§3 rule 6).

A supplier MUST check an order before registering it. A difference at step 4 means the dealer's program and the tariff disagree: the order is refused, never silently corrected.

---

## 5. Acknowledgement

The supplier answers an order with an acknowledgement.

```json
{
  "oqf": "0.4",
  "acknowledgement": {
    "order": "D-2026-00417", "supplierOrder": "AR-88412", "date": "2026-11-13",
    "status": "accepted", "plannedDelivery": "2026-12-10", "comment": ""
  },
  "supplier": { "id": "demo" },
  "dealer": { "id": "GB-0042" },
  "tariff": { "id": "demo_outdoor", "version": "2026.1" },
  "items": [ { "line": 1, "status": "accepted" } ]
}
```

| Member | Meaning | Required |
|---|---|---|
| `acknowledgement.order` | the `order.id` being answered | yes |
| `acknowledgement.supplierOrder` | the supplier's own order number | when not rejected |
| `acknowledgement.date` | date the supplier registered or refused the order | yes |
| `acknowledgement.status` | `accepted`, `accepted-with-changes` or `rejected` | yes |
| `acknowledgement.plannedDelivery`, `comment` | planned delivery date, free text | no |
| `tariff` | the tariff version the supplier applied | yes |
| `items` | one entry per line of the order | yes |
| `basket` | the basket the supplier applies, in the form of the `basket` of the order (§2) | no |

An entry of the `items` of an acknowledgement has `line`, `status` (`accepted`, `changed`, `rejected`), and:

- when `changed`: `result`, the result the supplier applies, and `differences`, an array of `{ "path", "ordered", "acknowledged" }` naming what changed (for example `{ "path": "lines.base.amount", "ordered": "9730.00", "acknowledged": "9890.00" }`). A `path` names a member of the result of the ordered item with names separated by dots: `status`, `unitTotal`, `total`, `properties.<id>.<member>`, `lines.<id>.<member>`, `eco.<scheme>.<member>`, `measures.<id>.<member>`, `performances.<id>.<member>`, `certifications.<id>.<member>`, `messages`, and `components.<id>[<index>].<path>` for an instance (the index counts from 0);
- when `rejected` or `changed`: `message`, a text for the dealer.

Rules:

1. `status` is `accepted` when nothing changes: every entry is `accepted` and the basket is that of the order; `rejected` when the supplier refuses the order as a whole, every entry being then `rejected` (an order whose entries are all `rejected` is refused as a whole); otherwise `accepted-with-changes`, also when every entry is `accepted` and only the basket applied differs: the supplier then gives it in `basket`.
2. When the supplier applies a tariff version other than the one of the order (§3 rule 6), `tariff` names it and every entry whose result differs is `changed`.
3. An order `accepted-with-changes` binds no one until the dealer agrees to the changes. How that agreement is given is not defined here.

---

## 6. Not in 0.4

Changes to a registered order, partial deliveries, a basket line chosen by the dealer (a delivery mode: the items carry their own choices), invoices, delivery notes, and the mapping to EDIFACT ORDERS / ORDRSP and openTRANS. A mapping MAY be published separately.

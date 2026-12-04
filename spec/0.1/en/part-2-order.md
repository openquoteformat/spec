# OpenQuote Format 0.1 — Part 2: Order (working draft)

Status: **working draft 0.1**. This file is normative, in English.

Part 1 ([oqf-0.1.md](oqf-0.1.md)) defines the tariff and the result of a configuration. This part defines how configured items are **sent to the supplier** and how the supplier **answers**, without anything being typed again. Section numbers of Part 1 are written "Part 1 §n".

The key words MUST, MUST NOT, SHOULD, MAY are to be read as in RFC 2119.

Contents: 1 Scope · 2 Order document · 3 Rules of an order · 4 Checking an order · 5 Acknowledgement · 6 Not in 0.1

---

## 1. Scope

An **order** carries one or more configured items from a dealer to a supplier, with the identity of the tariff they were configured with. An **acknowledgement** is the supplier's answer.

How the documents travel (file, e-mail, web service, EDI) is not defined here. Both documents are JSON, UTF-8, described by `schemas/0.1/order.schema.json` and `schemas/0.1/acknowledgement.schema.json`.

An order does not carry dealer conditions (Part 1 §13): the supplier knows the conditions it granted.

---

## 2. Order document

```json
{
  "oqf": "0.1",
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
  "tariff": { "id": "demo_outdoor", "version": "2026.1", "sha256": "…" },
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
| `supplier.id` | the supplier the order is for (a key, Part 1 §2.1) | yes |
| `dealer.id` | the dealer's identifier (a non-empty string) | yes |
| `dealer.name`, `dealer.account`, `dealer.contact` | name, customer account number at the supplier, contact | `name` yes |
| `delivery` | where to deliver: `name`, `address`, `contact`, `instructions` | no |
| `tariff` | the tariff the items were configured with: `id`, `version`, and `sha256` | `id`, `version` yes |
| `items` | the ordered items, at least one | yes |

A **contact** is `{ "name"?, "email"?, "phone"? }`. An **address** is `{ "lines": [1 to 4 strings], "postalCode"?, "city", "country" }`, `country` being an ISO 3166-1 alpha-2 code.

`tariff.sha256` is the SHA-256, in lower-case hexadecimal, of the bytes of `manifest.json` for a package, or of the tariff document when the tariff is a single document. It SHOULD be present. Hashes are compared without regard to case.

An **ordered item** (an entry of `items`, Part 0 §3) has:

| Member | Meaning | Required |
|---|---|---|
| `line` | line number in the order: an integer of at least 1, unique in the order | yes |
| `mark` | free text that identifies the item on site ("Kitchen window") | no |
| `input` | the input of Part 1 §11.1, with `stage` equal to `order` | yes |
| `result` | the result of Part 1 §12 for that input | yes |

The quantity of an ordered item is `input.quantity`. The **market** of an ordered item is `input.market` and `result.market` (Part 1 §3.1): each item has its own, since one order may hold items sold in different countries; the country of the delivery address is not the market unless the input says so.

---

## 3. Rules of an order

1. An order is for **one supplier and one tariff version**. Items configured with several tariffs go in several orders.
2. `tariff.id` and `tariff.version` of the order, and `result.tariff` of every ordered item, MUST be equal.
3. Every ordered item MUST have `input.stage` equal to `order`, and its `result.status` MUST be `ok`: a configuration that is blocked, or on request, cannot be ordered.
4. Every `result` MUST be the result of evaluating its `input` with the named tariff version (§4).
5. `line` numbers MUST be unique.
6. The tariff version that applies is the one valid on the **supplier order date** (Part 0 §3, Part 1 §3): the date on which the supplier registers the order. A dealer SHOULD re-evaluate its ordered items with the version valid on `order.date` before sending, and tell the user when an amount changed since the quote.

---

## 4. Checking an order

A program **checks** an order against a tariff as follows. The order is **accepted by the check** when no step fails.

1. The order matches the schema.
2. The tariff's `supplier.id`, `tariff.id` and `tariff.version` are those of the order. When `tariff.sha256` is present and the tariff is available with its bytes, the hash matches (hashes are compared without regard to case).
3. The rules of §3 hold.
4. For each ordered item, evaluating `input` with the tariff gives a result **equal** to `result`: the same `product`, `stage`, `market`, `hidden`, `quantity`, `status`, `unitTotal`, `total` and `orderCode`; the same properties with the same `visible`, `value` and `origin`; the same lines with the same `id`, `kind`, `amount`, `discountCode`, `visibility` and `net` (absent counts as `false`), in the same order; the same `eco` (the eco-contribution per scheme, Part 1 §9.7: the same `scheme`, `taxCategory`, `unitAmount` and `total`, in the same order, and none when there is none) and the same `measures` (Part 1 §4.4: the same `id`, `unit`, `value` and `total`, in the same order); the same `performances` (Part 1 §4.5: the same `id`, `value`, `unit`, `unitText` and `standard`, in the same order, and none when there is none) and the same `certifications` (Part 1 §4.6: the same `id`, `scheme`, `reference`, `level` and `validTo`, in the same order, and none when there is none); note that `unitTotal` and `total` do not include the eco-contribution; the same messages by `code`, `rule`, `severity` and `on`, in any order; and the same for every instance of every component, recursively. Numbers are compared numerically, amounts as text. `text`, `label` and `visual` are not compared. An instance is evaluated at the stage of its parent (Part 1 §11.1), so the `stage` compared for an instance is that of the ordered item.

The check does not compare dates: which tariff version applies is decided by the supplier (§3 rule 6).

A supplier MUST check an order before registering it. A difference at step 4 means the dealer's program and the tariff disagree: the order is refused, never silently corrected.

---

## 5. Acknowledgement

The supplier answers an order with an acknowledgement.

```json
{
  "oqf": "0.1",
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

An entry of the `items` of an acknowledgement has `line`, `status` (`accepted`, `changed`, `rejected`), and:

- when `changed`: `result`, the result the supplier applies, and `differences`, an array of `{ "path", "ordered", "acknowledged" }` naming what changed (for example `{ "path": "lines.base.amount", "ordered": "9730.00", "acknowledged": "9890.00" }`). A `path` names a member of the result of the ordered item with names separated by dots: `status`, `unitTotal`, `total`, `properties.<id>.<member>`, `lines.<id>.<member>`, `eco.<scheme>.<member>`, `measures.<id>.<member>`, `performances.<id>.<member>`, `certifications.<id>.<member>`, `messages`, and `components.<id>[<index>].<path>` for an instance (the index counts from 0);
- when `rejected` or `changed`: `message`, a text for the dealer.

Rules:

1. `status` is `accepted` when every entry is `accepted`; `rejected` when the supplier refuses the order as a whole, every entry being then `rejected` (an order whose entries are all `rejected` is refused as a whole); otherwise `accepted-with-changes`.
2. When the supplier applies a tariff version other than the one of the order (§3 rule 6), `tariff` names it and every entry whose result differs is `changed`.
3. An order `accepted-with-changes` binds no one until the dealer agrees to the changes. How that agreement is given is not defined here.

---

## 6. Not in 0.1

Changes to a registered order, partial deliveries, invoices, delivery notes, and the mapping to EDIFACT ORDERS / ORDRSP and openTRANS. A mapping MAY be published separately.

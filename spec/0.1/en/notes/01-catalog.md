# 01 — Catalog

## Purpose
Describe who sells what: supplier, ranges, products, texts, media.

## Requirements (draft)
- `supplier`: id, legal name, address, contacts, logo (media ref).
- `ranges[]`: id, label (i18n), description, media, ordered list of products. Ranges nest as a tree (§3): a range holds products **or** sub-ranges, never both, and has a `display` hint (`list`, `images`, `grid`); the 0.1 text fixed this rule so that every reader browses the same tree.
- `products[]`: id, label, kind (`simple` | `configurable` | `composite`), profile (module 07, optional), range id, media, `orderCode` template (module 10).
- Product availability MAY be dated (`availableFrom`, `availableTo`).
- Catalog data SHOULD map to existing catalogue formats (FAB-DIS, BMEcat) through an optional `classification` block (ETIM class, supplier article number).

- `description` (§2.6) on a range, product, group, property, value, component or line: a text, or variants `default`, `simple`, `detailed`, `factory`, `supplier` (`false` = none on purpose, `null` or absent = use `default`). A description never changes a calculation and never appears in a result; a program asks for it (`describe`).

## Open issues
- Do we allow several suppliers in one package (distributors)? Proposed: no in v1.

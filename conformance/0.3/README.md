# Conformance suite of OQF 0.3

The cases of the factory module are in [factory/](factory/README.md). The other folders hold cases for the rules that the draft of 0.3 states about packages, dealer conditions, supplier agreements and orders. Every supplier, dealer and price is fictitious. The cases of Parts 1 and 2 of earlier versions stay in [../0.1/](../0.1/).

Each case is a folder `<kind>/valid/<name>/` or `<kind>/refused/<name>/` with `expect.json`:

```json
{ "action": "check-order", "description": "...", "names": "tariff.currency", "notes": true }
```

- `valid`: the action MUST succeed. `refused`: it MUST fail (an error, or a document declared invalid).
- `names` (refused cases, informative): a member, path or value that the error is expected to name. The wording of errors is not defined by the specification.
- `notes` (`check-order` only): the order is accepted and the check reports at least one information.

| `action` | Files of the case | What to do |
|---|---|---|
| `load` | `package/` | load the package and validate its tariff (Part 1 §15): an error of either refuses it |
| `conditions` | `tariff.json`, `conditions.json` | validate the dealer conditions against the tariff (Part 1 §15 rule 13) |
| `agreement` | `tariff.json`, `agreement.json` | validate the agreement against the tariff (rule 12) |
| `check-order` | `package/`, `order.json` | check the order (Part 2 §4), the program knowing the SHA-256 of `package/manifest.json` and the content hash of the package (Part 2 §2) |
| `order-item` | `package/`, `input.json`, `conditions.json`, and `item.json` when valid | write the ordered item of `input` for a dealer who has these conditions (Part 2 §3): `input` MUST be that of `item.json`, and `result` MUST be equal to its `result` as the check of Part 2 §4 compares results; `currency` included |

The hashes in the cases are those of the files as they are: keep the line endings (LF). `packages/refused/symbolic-link` holds a symbolic link, so it needs a checkout that keeps links.

| Kind | Sections |
|---|---|
| `packages/` | Part 0 §5 and §8; Part 1 §1.1 (files listed, files never read, symbolic links, modules) |
| `conditions/` | Part 0 §5; Part 1 §13 (bounds) |
| `agreements/` | Part 0 §5; Part 1 §13.1 (currency) |
| `orders/` | Part 0 §5; Part 2 §2 to §4 (result of the tariff alone, restrictions, components, content hash, currency, tax category) |

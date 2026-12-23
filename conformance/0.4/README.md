# Conformance suite of OQF 0.4

The cases of Part 5 (Dealer edition). The cases of earlier versions stay in [../0.1/](../0.1/), [../0.2/](../0.2/) and [../0.3/](../0.3/) and still hold, with one exception below. Every supplier, dealer and price is fictitious.

| Files | What to do | Sections |
|---|---|---|
| `editions/valid/*.json`, `editions/refused/*.json` | read `document` as an edition: it MUST be accepted or refused; `rule` names the rule that is broken | Part 5 §2 to §5 |
| `settings/valid/*.json`, `settings/refused/*.json` | the same with a dealer settings file | Part 5 §6 |
| `signature.json` | for each case, `tariff` is `supplier.whiteLabel`, `conditions` the `whiteLabel` of the conditions of the supplier, `declaration` the company of the declaration, `company` the one that signs, `signature` what the edition asks for (`null`: nothing). The program MUST find `expect`: the right, the signature that applies, and whether it warns the user | Part 5 §5.2 |
| `names.json` | the text shown for `language`, from the label of the tariff and the names of the dealer | Part 5 §4.2 |
| `packages/valid/*/package`, `packages/refused/*/package` | open the package as a program that implements Part 5; `expect.json` describes the case | Part 5 §8 |

`schemas/0.4/check.mjs` runs them all. The hashes are those of the files as they are: keep the line endings (LF).

A reader of 0.3 prices `packages/valid/given-edition`: it gives 10.00 for the product `slab`.

**Cases of 0.3 that a reader of 0.4 leaves out**: `agreements/refused/version-0.4`, `conditions/refused/version-0.4`, `orders/refused/version-0.4` and `packages/refused/unknown-catalogue-version`. They refuse a document marked `0.4` because a reader of 0.3 does not know this version; a reader of 0.4 reads it.

What these cases do not cover, because it needs a renderer: what every page says (E4), an option left out (E5), sale prices (E2, §9.3), a group of products (E11) and the names left in a document (E12).

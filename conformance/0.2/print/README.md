# OpenQuote Format 0.2: conformance suite of the print module

Packages to test a validator of the print module against Part 3 §15. Every supplier, tariff and price is fictitious (the tariff is the roller-shutter example of `examples/`). Each folder is a complete package: `manifest.json` (with the hash of every file, `print/` included), `tariff.json`, and `print/`.

| Path | What a program must do |
|---|---|
| `valid/shutters-price-list/` | A minimal print module (one flow model, one layout). Accept it: no violation of P1 to P9. |
| `valid/shutters-declared-amount-and-library/` | A hand-written amount **declared** with `{% manual %}` (allowed, listed by the check), a QR code, and a library whose hash matches in the print manifest and in the package manifest. Accept it. |
| `invalid/rule-P1-hand-written-amount/` | The settings hold a number with a currency symbol that no `manual` declares. Report **P1**. |
| `invalid/rule-P3-file-not-listed/` | A file of `print/` (`shared/theme.css`) is missing from `files` of the package manifest. Report **P3**. |
| `invalid/rule-P5-library-hash-differs/` | The hash declared for a library in `libs` is not the hash of the file. Report **P5**. |
| `invalid/rule-P7-target-differs/` | `target.tariff` is not the `tariff.id` of the package. Report **P7**. |
| `invalid/rule-P7-version-out-of-range/` | The version of the tariff is outside `target.versions`. Report **P7**. |
| `invalid/rule-P8-right-not-declared/` | The templates call `from` and `grid`, which need `price.compute`, and neither the module nor its model declares it. Report **P8**. |
| `invalid/rule-P8-model-lacks-a-right-of-the-module/` | The module declares `price.compute`, but the model that calls `from` and `grid` declares only `tariff.read`: a model has only the rights it declares (§3.4). Report **P8**. |
| `invalid/rule-P9-amount-outside-mark/` | The sources hold no number with a currency symbol (so P1 is not broken), but the output prints `160,00 €` outside every marked element. Report **P9** (the rendering of the default model is needed). |

Each invalid package is refused for the single reason named in its folder name. The rules that a schema can check (P2 for `libs`, P4, P6 in part) are in the list of wrong documents of `schemas/0.2/check.mjs`.

In the valid packages every model declares `rights`, the same as its module. A validator that passes the suite reports, for each invalid package, the number of the rule of the folder name (and no other).

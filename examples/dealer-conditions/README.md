# Dealer conditions in layers (Part 1 §13.3 and §13.4)

A fictitious supplier `veltra` sells pergolas, screens and awnings. Three conditions documents are applied in cascade: the supplier's, a buying group's (the software, layer `program`) and the dealer's own. Their discounts add up, the last coefficient given wins, and all their restrictions apply, the strictest first. An agreement of the supplier (§13.1) gives 5 % on the pergolas in March and April.

| File | Content |
|---|---|
| `tariff.json` | The tariff `veltra_shading` 2027.1: pergola (colour white, anthracite +180.00, bronze +260.00; LED lighting 333.33 and a radiant heater 890.00, code `accessory`; a net installation kit 150.00), pergola XL 7450.00, zip screen 990.00, indoor screen 420.00, awning 1650.00 (striped fabric +120.00); markets FR and BE |
| `conditions/1-supplier.json` | Layer `supplier`, 2026-12-01 to 2027-12-31: pergola 35 % ×1.8, accessory 20 % ×2, other codes 30 % ×1.7. Restrictions: pergola XL blocked (certified dealers), heater blocked, screens blocked in Belgium, anthracite blocked (discontinued), bronze and striped fabric with a warning (delay) |
| `conditions/2-program.json` | Layer `program`: 3 % on every code, no coefficient |
| `conditions/3-dealer.json` | Layer `dealer`, 2026-12-01 to 2027-06-30: pergola 2.5 % ×2.2. Restrictions: indoor screen hidden, bronze blocked, anthracite with a warning |
| `agreements/spring-2027.json` | 5 % on the range pergolas from 2027-03-01 to 2027-04-30 |

## What to see, with the three layers on and the order date 2027-03-15

Every amount comes from the reference reader (`oqf price`); the purchase is shown after each layer.

| Case | Input | What you see | Purchase | Sale |
|---|---|---|---|---|
| Supplier + program + dealer | pergola, lighting | trace per line: supplier, then program, then dealer | 3153.16 → 3063.07 → **2996.70** | **6541.01** |
| Supplier only | the same, dealer and program off | | **3153.16** | **5729.02** |
| Dealer only | the same, supplier and program off | the dealer's coefficient 2.2 on the pergola, 1 elsewhere | **4588.08** | **9693.78** |
| Supplier + dealer | program off | | 3153.16 → **3084.75** | **6733.12** |
| Discount in its period | 2027-03-15, with the spring agreement | 5 % after all the layers, not on the net kit | **2854.37** | **6230.47** |
| Discount out of its period | 2027-05-15, with the spring agreement | the agreement is inactive (out of period) | **2996.70** | **6541.01** |
| A layer out of its period | 2027-08-01 | the dealer layer is not in force: nothing is priced, the reader refuses | refused | refused |
| Product hidden | catalogue | the indoor screen is not listed (dealer) | | |
| Product greyed | catalogue, pergola XL | listed, greyed, "certified dealers only" (supplier); status `blocked` | | |
| Option blocked | pergola | the heater is greyed, with the reason (supplier) | | |
| Value warned | awning, striped | selectable, with a warning (supplier) | 1201.83 | 2043.12 |
| Restriction by country | zip screen, market BE | blocked in Belgium (supplier); in France: 693.00 → 672.21 → **672.21**, sale **1142.76** | | |
| Conflict, the strictest wins | pergola colours | anthracite blocked (supplier; the dealer only warns), bronze blocked (dealer; the supplier only warns) | | |

```bash
echo '{"product":"pergola","values":{"lighting":true}}' > in.json
node ../tools/reader/bin/oqf.js price examples/dealer-conditions/tariff.json in.json \
  --conditions examples/dealer-conditions/conditions/1-supplier.json \
  --conditions examples/dealer-conditions/conditions/2-program.json \
  --conditions examples/dealer-conditions/conditions/3-dealer.json --date 2027-03-15
```

In the viewer, open the example "Dealer conditions in layers": the panel "Conditions in layers" switches each layer on or off and loads other files, the summary gives the order date. The same layers, with the expected totals, are the conformance cases of `conformance/0.1/valid/conditions-layers/`.

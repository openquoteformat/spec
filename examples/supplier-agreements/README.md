# Supplier agreements (Part 1 §13.1)

A fictitious supplier `demo` sells zip screens, box screens and awnings. It grants advantages on the **purchase price**: a season promotion, a loyalty bonus, a negotiated net price for one dealer, a trade-show code, a group voucher. The tariff and the dealer conditions are the same for every scenario; the agreements are the documents of `agreements/`.

| File | Content |
|---|---|
| `tariff.json` | The tariff `demo_screens` 2026.1: ranges `outdoor` > `screens` (zip, box) and `stores` (awning), markets BE, FR and LU, a basket carriage (50.00 below 500.00) and two lacquering set-up fees |
| `conditions.json` | The dealer conditions: code `std` discounts 38.5 and 5, coefficient 2; `col` 10, 2; `svc` 20, 1.5; `*` none, 2 |
| `agreements/be-autumn-2026.json` | Belgium, autumn: 5 % on the range screens until 31 October (group `season`, best of), RAL 7016 supplement at half price, carriage free in Belgium from 300, lacquering set-up offered in November (shown to the customer) |
| `agreements/loyalty-2026.json` | 8 % on screens, same group `season` |
| `agreements/client-d0042.json` | Negotiated price of the zip screen for dealer D-0042: a table, an **exclusive** net price |
| `agreements/salon-2026.json` | 3 % on everything, **activated by a code** (`AUTOMNE26`, kept as a SHA-256 fingerprint) |
| `agreements/gold-2026.json` | For the group `gold`: 50.00 off a motor, a message, 4 % on box screens that the dealer chooses |
| `cases.json` | Five ordinary conformance cases of the tariff (no agreement), for `oqf test` |
| `scenarios.json` | 20 scenarios with agreements: for each, the input, the agreements, the context (date, codes, dealer, groups) and what a reader must find: purchase and sale of the lines, totals, the benefits of each line and the trace per agreement. Every amount was computed by hand, the computation is in the `description` |

```bash
node ../tools/reader/bin/oqf.js agreement examples/supplier-agreements/agreements/salon-2026.json examples/supplier-agreements/tariff.json
echo '{"product":"screen_zip","market":"BE"}' > in.json
node ../tools/reader/bin/oqf.js price examples/supplier-agreements/tariff.json in.json \
  --conditions examples/supplier-agreements/conditions.json \
  --agreement examples/supplier-agreements/agreements/be-autumn-2026.json --date 2026-10-02
```

The codes to try: `AUTOMNE26` (agreement `salon-2026`). The wrong agreements of the validation rule are in `conformance/0.1/invalid-agreements/`.

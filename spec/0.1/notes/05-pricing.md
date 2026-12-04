# 05 — Pricing

## Purpose
Compute the supplier tariff price of a configuration, line by line, identically in every reader.

## Price lines
Every price produced is a **line** with:
- `id`, label (i18n), `amount` (decimal string), `currency`;
- `discountCode` (required) — the category the dealer maps to a discount;
- `visibility`: `customer` (default) or `dealer` (dealer charges, module 10);
- `source`: base, surcharge, flat fee, eco-contribution, composite child.

## Line sources (draft)
- **Base price from a grid**: `grid` with 1–3 axes; axis lookup mode `exact`, `ceil` (next step up), `floor`, `nearest`; out-of-range = feasibility error, never extrapolation unless declared.
- **Surcharge**: fixed amount, percentage of base, percentage of accumulated total, or expression (e.g. `amount * width / 1000`).
- **Flat fee** (forfait), per quantity or per unit (per metre, per m²).
- **Eco-contribution**: lines of kind `eco`, each with the `scheme` it is paid to; never mixed with goods (§9.7). Priced like any line, often per kilogram from a weight measure (§4.4). Reported per scheme in `eco`, outside `unitTotal` and `total`.
- **Tax category**: an optional `taxCategory` on a line (§9.8); it changes no amount, the program that applies the tax chooses the rate.

## Calculation rules (draft)
1. Lines are computed in a **defined order**: base → surcharges → fees → eco-contributions.
2. Each line is rounded with the tariff `rounding` rule (default: half-up to 0.01) **before** summation.
3. The tariff total is the sum of lines, the eco lines excepted (they are listed apart, per scheme). No hidden global adjustment.
4. Dealer conditions (discount per code, markup coefficient) are **outside** the tariff; when a reader applies them it MUST do so **per line**: `purchase = round(amount × Π(1 − discount_i))`, then `sale = round(purchase × coefficient)`. Exception (owner decision): an eco line is passed on at exactly the same amount, `purchase = sale = amount`, with no discount, no margin and no coefficient.
5. A suggested retail price MAY be provided as separate lines (`priceType: retail`).
6. Validity dates and currency per price table; the applicable version is chosen at the **supplier order date**.

## Open issues
- Quantity break prices (scale prices) in v1?
- Rounding of percentage surcharges: on the line (proposed) or on the total?
- Needs refused for 0.1 (from the converters): (a) a discount code that depends on the choices: in 0.1 write one line of `lines` per case with a `when`; (b) dealer conditions applied to the sum of a code instead of line by line: the specification stays line by line (each line has its own discount, decision of the trade); a difference of one cent is possible with a system that rounds on the sum.

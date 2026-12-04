# Showcase tariff, French primary language (`showcase-fr`)

A complete, fictitious tariff that shows what OpenQuote Format looks like for every supported product family. Supplier: **Menuiseries Exemple SARL** (fictitious, no real company, brand or product). Prices are invented but sit in the plausible range of each trade; every amount is exclusive of tax. Currency EUR.

**Why a French twin?** This package has exactly the same products, options, rules and prices as [`showcase-en`](../showcase-en/), but it is written the way a French manufacturer would write it: `defaultLanguage` is `fr`, so every plain text of the tariff (table rows, the supplier name, a text without a language key) is French, the ids stay English-like technical names, and English is the second inline language. The repository is English first, so this README is English on purpose. The point is to show that **the primary language of a tariff is the author's choice** and that a reader falls back to it.

## What is in it

- **24 products** in 11 product families (3 + 6 + 2 leaf ranges under 3 top ranges, nested two levels deep, with `display` hints). Each family has a **simple** product (a grid price and a few choices) and a **complete** one (everything the format can express for that trade); a few products are also sold inside others (components).
- **Languages:** the English and the French texts are written **inline** in `tariff.json` (objects such as `{ "en": "...", "fr": "..." }`, with `simple`/`technical` wordings, description variants and ICU messages with plurals). Two kinds of **catalogue** complete them: `translations/de.json` (German, `"review": "machine"`) and `translations/fr-BE.json` (a few Belgian words that override `fr`). Because a table cell cannot be a multilingual object, the names of the rows of the colour and fabric tables are in the primary language in the table and in the other inline language in `translations/en.json`.
- **Markets:** `FR` (default), `BE`, `DE`. Eco-contributions per country (`FR-REP-PMCB`, `FR-DEEE`, `BE-WEEE`), a solar-control glazing sold in France only (blocked elsewhere), an acoustic glazing orderable elsewhere with a warning, frosted glass and a solar motor hidden in Germany, adjustable louvres with a warning in Germany.
- **93 conformance cases** in `conformance/cases.json`: at least three per product (defaults, a richer configuration, an edge: maximum size, a forbidden combination, a size on request, a market restriction). The expected values were produced by the reference reader; **24 of them were also computed by hand** from the price formulas, at least one for every product (each such case says "Hand-computed" in its description and gives the arithmetic).

## The ranges and products

| Range | Product id | Kind | Shows (short) |
|---|---|---|---|
| Windows and doors > Windows | `win_basic` | simple | grid price, three choices, weight and eco line, CE |
| | `win_comfort` | complete | two sashes, RAL tables with `where`, percent with minimum, glazing prices per m², market restrictions, performances, roller shutter and insect screens as components, order stage |
| Windows and doors > Entrance doors | `door_basic` | simple | grid, panel, lock, colour; also a quantity case |
| | `door_premium` | complete | panel models, a price on request, motorised lock with two eco schemes, side lights at two positions, top light, ICU `select` |
| | `door_light` | component | a light sold only inside the door (no range) |
| Windows and doors > Garage doors | `gd_basic` | simple | grid and two choices |
| | `gd_comfort` | complete | motor list with an ordered default, wicket door, remote controls beyond two, lookup, percent of all previous lines |
| Shutters and blinds > Roller shutters | `rs_basic` | simple | also the roller shutter component of the window (`mount`) |
| | `rs_comfort` | complete | box shapes, percentages on two levels, sub-options of sub-options, wind class, on-request height, ICU plural |
| Shutters and blinds > Swing shutters | `sw_basic` | simple | price per m² with a minimum quantity and a step |
| | `sw_comfort` | complete | grid with a text axis, `allowed` combination, price per metre, `number()` |
| Shutters and blinds > Venetian blinds | `vb_basic`, `vb_comfort` | simple, complete | grid; guides and a market-hidden motor |
| Shutters and blinds > Awnings | `aw_basic`, `aw_comfort` | simple, complete | fabrics table with data columns, a custom text for a missing price, sensors and LED visible only with a motor |
| Shutters and blinds > Zip screens | `zs_basic` | simple | grid, motor included |
| | `zs_comfort` | complete | also the screen component of the pergola: reads its parent, `mount` bound to the position |
| Shutters and blinds > Insect screens | `is_basic` | simple | per m², also the insect screen of the window |
| | `is_comfort` | complete | text-axis grid with holes (null cells), limits by type |
| Outdoor > Pergolas | `pg_basic` | simple | grid, computed post count |
| | `pg_bio` | complete | side screens (positions left, right), a front screen placed by the tariff, aggregates, lighting needing power, wind and snow performances |
| Outdoor > Gates | `gt_basic` | simple | grid |
| | `gt_complete` | complete | swing or sliding (text axis), motors by type, photocells, matching pedestrian gate (`gt_pedestrian`, sold only inside) |

## Where each feature is shown

| Feature (specification) | Where |
|---|---|
| Ranges nested two levels, `display`, range `media` | `ranges`; the Windows range has an icon |
| Blocks and constants | blocks `ral_finish`, `eco_building`, `eco_motor`, `delivery`; constants `colour_scale`, `max_area`, `kg_m2` |
| Number property: min, max, step, expression bound | every dimension; `handle_height` (`max` is `height - 200`) in `win_comfort` |
| Choice, `allowedWhen`, ordered `default` candidates | `rs_comfort.operation`; `gd_comfort.operation` (default depends on the width) |
| Boolean with a price, text property | `textured`, `muntins`; `custom_ral` (`maxLength`, shown for "other RAL") |
| Sub-options (`visibleWhen`), groups | `rs_comfort`: remote, wind sensor, sun sensor; groups in the complete products |
| `valuesFrom` a rows table, `where`, data columns read as `colour.hex` | table `ral` (all complete products), table `fabrics` (awning, zip screen) |
| Grid, text axis, null cells, ceil lookup | `*_price` tables; `sw_comfort`, `is_comfort`, `gt_complete` (text axis) |
| Price per m² / per metre (`rate`, `quantityStep`, `minQuantity`) | `sw_basic`, `is_basic`; `sw_comfort` bars; glazing values |
| Percent of `base`, `previous`, a list, `lower` with levels, `minAmount` | `win_comfort.textured`; `gd_comfort.transit_insurance`; `pg_bio.anchor_kit`; `rs_comfort.slat` and `premium_finish` |
| Price on request, missing-price text | `door_premium` engraved panel; `aw_comfort` base line (`unavailable`) |
| Rules: forbid, warn, info, request; `showOnQuote`; combinations `forbidden` and `allowed` | every complete product; `sw_comfort.arched_louvres` (`allowed`) |
| Rule that reads a performance or a measure | `win_comfort.uw_high`; `rs_comfort.low_wind`; `pg_bio.heavy` |
| ICU plural, select, number | `win_comfort.hinges`, `rs_comfort.curtain`, `pg_bio.screens_count`; `door_premium.panel_note`; `gd_comfort.colour_info` |
| Order stage, dealer-only line, net line, discount codes | `win_comfort` (`fitting`, `main_sash`, `pallet`); block `delivery` is net; seven discount codes |
| Components: user placed, `presentWhen`, `positions`, `max`, `bind` with `locked`, `parent.x`, aggregates, `count`, `present` | `win_comfort`, `door_premium`, `pg_bio`, `gt_complete`; `zs_comfort` reads `parent.power_supply` |
| Measures (weight, glass area) and eco lines per scheme | every product with a weight; `FR-REP-PMCB`, `FR-DEEE`, `BE-WEEE` with `when` on the market |
| Performances, with units and standards | `win_comfort` (Uw, Ug, Sw, Rw+Ctr, air-water-wind, burglar); `door_premium`; blinds (wind class); `pg_bio` (km/h, kPa) |
| Certifications, conditional marks, supplier certification | `CE` everywhere; `NF`, `CEKAL`, `QUALICOAT` with `when`; `ISO-9001` on the supplier |
| Descriptions: default, simple, detailed, factory, `false` | the `detailed` text of each complete product says what it demonstrates; `win_comfort` and `pg_bio` have a `factory` variant |
| Labels with simple and technical wordings | `win_comfort`, `door_premium` |
| Order code placeholders, `taxCategory` | `orderCode` of every complete product; base and fee lines |
| Visual descriptors for all families, `mount` | `visual` of every product, with the members of the profiles |
| Markets: `only`, `except`, `mode` hide, block and warn, messages | `win_comfort` glazing and privacy; `vb_comfort.motor_solar`; `sw_comfort` style |
| Translations: inline objects, catalogues (`de`, `fr-BE`, table rows), `review` | `translations/` |
| `x-source`, `x-note` | `win_comfort`, certifications of the pergolas |

Not shown here, on purpose: an order file (see the pergola example), several suppliers, free values. The expressions use `if`, `match`, `in`, `in lo .. hi`, `lookup`, `grid`, `count`, `present`, `sum_of`, `number`, `ceil`, `if_null`; the other functions are listed in the [AI brief](../../guides/ai-brief.md).

## Open it

From the root of the workspace (Node 22 or later, nothing to install):

```bash
node tools/reader/bin/oqf.js validate spec/examples/showcase-fr        # 0 errors, 0 warnings; also runs the cases
node tools/reader/bin/oqf.js test spec/examples/showcase-fr            # the 93 cases
node tools/reader/bin/oqf.js verdict spec/examples/showcase-fr
node tools/viewer/bin/oqf-view.js spec/examples/showcase-fr            # the viewer, in a browser
```

The package has a `manifest.json` with the SHA-256 of its files: after editing a file, regenerate it with `node tools/reader/scripts/make-manifest.js spec/examples/showcase-fr showcase_fr 1`.

## Licence

CC0 1.0, like the other examples. The suppliers, products, prices and standards references are invented or generic: no real price list was copied. RAL colour numbers and names, standard glazing compositions and EN standard numbers are generic facts.

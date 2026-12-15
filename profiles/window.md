# Profile: `window` (draft 0)

## Key characteristics
width × height, material, number of sashes and opening type, colours inside/outside, glazing.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Frame | `frame` | `material` (`pvc`, `aluminium`, `wood`, `mixed`), `profile`, `installation` (`new`, `renovation`) |
| Sashes | `sash` | `count`, per sash `opening` (`fixed`, `casement`, `tilt-turn`, `sliding`), `hinge.side` |
| Mullion / transom | `mullion`, `transom` | count, positions |
| Glazing bars | `glazing-bar` | `pattern`, `count` |
| Glazing | `glazing` | `type` (double, triple), `ug`, `safety`, `obscured` |
| Colours | `color.inside`, `color.outside` | palette refs |
| Hardware | `handle` | `model`, `color`, `lock` |
| Integrated items | slots `shutter`, `screen` | optional host for `roller-shutter` / `screen`; the component states its `assembly` (see [Bay block](#bay-block-a-window-with-an-integrated-shutter)) |

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Mullion | Fixed vertical bar that separates two parts of the window |
| Sash | Part of the window that opens |
| Frame | Fixed frame set in the wall |
| Glazing bars | Decorative bars that draw small panes on the glass |
| Bay block (« bloc-baie ») | One unit: a window made shorter by the height of a roller-shutter box, with the shutter built into its frame |

## Visual descriptor

The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `window` | Any window. |
| `window/casement` | Window with casement sashes (the usual case). |
| `window/fixed` | Fixed light. |
| `window/sliding` | Sliding window. |

| Member | Meaning |
|---|---|
| `width`, `height` | Overall size of the frame, in mm. |
| `leaves` | List of the leaves from left to right, seen from the outside: `{ "opening": "fixed" \| "casement" \| "tilt-turn" \| "tilt" \| "sliding", "hinge": "left" \| "right", "open"?: 0..1 }`. `open` is the state to draw (0 closed, 1 fully open). |
| `interiorColor`, `exteriorColor` | Colour values (see the conventions). |
| `glazing` | `{ "tint"?: colour, "gloss": 0..1, "frosted"?: boolean }`. `gloss` is the reflectivity of the glass; `frosted` is true for obscured glass. |
| `handle` | `{ "height": mm from the bottom of the frame, "color"?: colour }`. |
| `muntins` | Optional. `{ "rows": n, "cols": n }`: glazing bars per leaf. |

Example, in a tariff (the strings are expressions):

```json
{
  "type": "window/casement",
  "width": "width",
  "height": "height",
  "leaves": [
    {
      "opening": "'casement'",
      "hinge": "'left'"
    },
    {
      "opening": "'tilt-turn'",
      "hinge": "'right'"
    }
  ],
  "interiorColor": {
    "ral": "interior_ral"
  },
  "exteriorColor": {
    "ral": "exterior_ral",
    "finish": "'textured'"
  },
  "glazing": {
    "gloss": "0.6",
    "frosted": "glass == 'frosted'"
  },
  "handle": {
    "height": "1000"
  }
}
```

Strings are expressions (spec §12.1): quote the literals (`"'casement'"`), write bare names for properties. A roller shutter offered with the window is a component whose own `visual` has `mount: "top"`.

## Bay block: a window with an integrated shutter

A **bay block** is **one article**: a window shortened by the height of the roller-shutter box, and the shutter built into its frame, made and delivered together. Write it as **one product with components**, not as two products priced side by side: two lines would make a reader believe that the shutter is a separate piece to make, order and fit. The shutter is a component with `"assembly": "integrated"` (spec §6), and the height of the window is reduced by the height of the box with a locked `bind`:

```json
{
  "id": "bay_block",
  "label": "Bay block",
  "properties": [
    { "id": "width", "type": "number", "min": 600, "max": 2400, "default": 1200 },
    { "id": "height", "type": "number", "min": 900, "max": 2600, "default": 1500 },
    { "id": "box_height", "type": "number", "min": 137, "max": 250, "default": 180 }
  ],
  "components": [
    { "id": "window", "semantic": "window", "accepts": ["pvc_1", "pvc_2"], "min": 1, "max": 1,
      "bind": { "width": { "expr": "width", "locked": true },
                "height": { "expr": "height - box_height", "locked": true } } },
    { "id": "shutter", "semantic": "shutter", "accepts": ["rs_box"], "min": 1, "max": 1,
      "assembly": "integrated",
      "bind": { "width": { "expr": "width", "locked": true },
                "height": { "expr": "height", "locked": true } } }
  ]
}
```

`height` is the overall height of the unit; the window is `height - box_height` high and the shutter covers the whole unit. The unit total of the bay block includes both instances (spec §9.3), and a program shows the window and the shutter under the bay block, the shutter as "of which a roller shutter, integrated" (spec §12.4). When a supplier's window product already holds the shutter as a component (as in the example of this repository), the same `assembly` goes on that component. When the source does not say whether the shutter is built in or only delivered with the window, use no `assembly` and ask the supplier. For a shutter delivered with the window and fitted on site, write `"assembly": "supplied"`. A [roller shutter](roller-shutter.md) sold alone is a product of its own, with no `assembly`.

## Entry path

An example of `steps` for a window (spec §5.7): `dimensions` (width, height), `appearance` (material, colours, glazing), `installation` (installation type, hardware). The side on which a sash opens is asked at the order and not at the quote: `required: true`, `stage: "order"`, `prompt: "recommended"`; it changes no price. Optional extras (glazing bars, integrated shutter) are `prompt: "optional"`.

## Measures

`weight` (`KGM`): frame profiles per metre (kg/m, a table by profile series) plus glazing per square metre (kg/m², by glass type) times the area, plus hardware. Optionally `glass_area` (`MTK`). See spec §4.4.

## Eco-contribution

Typically one scheme for building products and materials (`FR-REP-PMCB` in France), rated per kilogram from the `weight` measure; `FR-DEEE` for a motorised sash or an electronic lock sold with the window. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

## Performances and certifications

Recommended `performances` (spec §4.5). The ids are RECOMMENDED, not mandatory; a tariff states only the values that its source states, and writes the unit and the standard of the source. A value that depends on the glazing or on the size is a table or a `match`, and is `null` when the source does not give it for the configuration.

| Id | Meaning | Unit | Usual standard | Value |
|---|---|---|---|---|
| `uw` | thermal transmittance of the whole window | `unitText` `W/(m²·K)` | EN ISO 10077-1 | number |
| `ug` | thermal transmittance of the glazing | `unitText` `W/(m²·K)` | EN 673 | number |
| `sw` | total solar energy transmittance (solar factor) | none (ratio 0 to 1) | EN 410 | number |
| `tlw` | light transmission | none (ratio 0 to 1) | EN 410 | number |
| `acoustic` | sound insulation Rw+Ctr | `2N` (decibel) | EN ISO 10140 | number |
| `aev` | air permeability, water tightness, wind resistance | none | EN 12207, EN 12208, EN 12210 | text such as `A*4 E*7B V*A2` |
| `burglar` | burglar resistance class | none | EN 1627 | text such as `RC2` |

No Recommendation 20 code is given here for `W/(m²·K)`: write it in `unitText` unless you have checked that a code exists. Recommended `certifications` (spec §4.6), by `scheme`: `CE` (with the harmonised standard of the product family as `reference`, `EN 14351-1`), `NF` and `ACOTHERM` (with their `level`, for example `Th11 AC1`), `CEKAL` for the glazing, `QUALICOAT` for a lacquered aluminium frame, and `ISO-9001` on the `supplier`. Write a mark only when the source states it.

## Descriptions

Joinery papers often have a short catalogue line and a long technical text. Use `default` for the short line, `simple` for a plain wording for the end customer, `detailed` for the technical text (thermal and acoustic performance, standards) and `factory` for notes the workshop needs (hardware references, tolerances). Where the paper has only one text, keep a plain string: never invent the variants. See spec §2.6.

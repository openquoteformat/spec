# Profile: `entrance-door` (draft 0)

Entrance doors with their side and top parts (terminology: EN 12519).

## Key characteristics (shown first)
width × height, material, panel model, colour outside and inside, glazing, lock.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.height` | overall frame |
| Material | `material` | `aluminium`, `pvc`, `timber`, `steel`, `mixed` |
| Leaf | `leaf` | `model`, `count` (`1`, `2`), `thickness` |
| Colour | `color.outside`, `color.inside` | colour references |
| Glazing | `glazing` | `type`, `pattern`, `privacy` (`clear`, `frosted`, `reflective`) |
| Lock | `lock` | `points`, `type` (`manual`, `automatic`, `motorised`), `cylinder` |
| Handle | `handle` | `outside` (`pull-bar`, `lever`, `knob`), `inside`, `finish` |
| Threshold | `threshold` | `type` (`standard`, `low`), `height` |

## Components
| Component | Semantic | Accepts |
|---|---|---|
| Side panel, left or right | `side.left`, `side.right` | `door-sidelight` |
| Top panel | `side.top` | `door-toplight` |

## Order-stage properties
`opening.hand` (left, right), `opening.direction` (inward, outward), `fitting.type` (new build, renovation), `frame.depth`.

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Side panel | Small fixed or opening part next to the door |
| Transom light | Glazed part above the door |
| 5-point lock | Lock that secures the door in five places at once |
| Right-hand push door | Door you push to enter, with the hinges on the right |

## Visual generator needs
Leaf model and count, colours, glazing pattern, handle type, side and top panels, opening hand.

## Visual descriptor

The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `door` | Any door. |
| `door/entrance` | Entrance door, one leaf (side and top lights are components). |

| Member | Meaning |
|---|---|
| `width`, `height` | Overall size of the frame, in mm. |
| `interiorColor`, `exteriorColor` | Colour values (see the conventions). |
| `hinge` | Side of the hinges seen from the outside: `left` \| `right`. |
| `opening` | `inward` \| `outward`. |
| `panel` | Name of the panel model (free string, the supplier's own). Generic styles that every renderer knows: `plain`, `grooves`, `glazed-strip`, `glazed-half`. |
| `glazing` | As for the window: `{ "tint"?: colour, "gloss": 0..1, "frosted"?: boolean }`. |

Example, in a tariff (the strings are expressions):

```json
{
  "type": "door/entrance",
  "width": "width",
  "height": "height",
  "interiorColor": {
    "ral": "interior_ral"
  },
  "exteriorColor": {
    "ral": "exterior_ral",
    "finish": "'satin'"
  },
  "hinge": "hinge",
  "opening": "'inward'",
  "panel": "model",
  "glazing": {
    "gloss": "0.5",
    "frosted": "true"
  }
}
```

`panel` here reads the supplier's model code from a property; a renderer that does not know it falls back to the generic style closest to it, or `plain`.

## Measures

`weight` (`KGM`): leaf by model and thickness, frame per metre, glazing per square metre. See spec §4.4.

## Eco-contribution

A building products scheme (`FR-REP-PMCB` in France) on the weight; `FR-DEEE` on a motorised or electronic lock. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

## Performances and certifications

Recommended `performances` (spec §4.5). The ids are RECOMMENDED, not mandatory; a tariff states only the values that its source states, and writes the unit and the standard of the source. A value that depends on the glazing or on the size is a table or a `match`, and is `null` when the source does not give it for the configuration.

| Id | Meaning | Unit | Usual standard | Value |
|---|---|---|---|---|
| `uw` | thermal transmittance of the whole window (or, for a door, `ud` of the door set, same unit and standard) | `unitText` `W/(m²·K)` | EN ISO 10077-1 | number |
| `ug` | thermal transmittance of the glazing | `unitText` `W/(m²·K)` | EN 673 | number |
| `sw` | total solar energy transmittance (solar factor) | none (ratio 0 to 1) | EN 410 | number |
| `tlw` | light transmission | none (ratio 0 to 1) | EN 410 | number |
| `acoustic` | sound insulation Rw+Ctr | `2N` (decibel) | EN ISO 10140 | number |
| `aev` | air permeability, water tightness, wind resistance | none | EN 12207, EN 12208, EN 12210 | text such as `A*4 E*7B V*A2` |
| `burglar` | burglar resistance class | none | EN 1627 | text such as `RC2` |

No Recommendation 20 code is given here for `W/(m²·K)`: write it in `unitText` unless you have checked that a code exists. Recommended `certifications` (spec §4.6), by `scheme`: `CE` (with the harmonised standard of the product family as `reference`, `EN 14351-1`), `NF` and `ACOTHERM` (with their `level`, for example `Th11 AC1`), `CEKAL` for the glazing, `QUALICOAT` for a lacquered aluminium frame, and `ISO-9001` on the `supplier`. For a door, `ud` (thermal transmittance of the door set) MAY be used beside or instead of `uw`; `burglar` and `acoustic` are then often the headline values. Write a mark only when the source states it.

## Descriptions

Same use as for the window: `default` is the catalogue line of the door model, `simple` a plain wording for the end customer (security level, insulation), `detailed` the technical text (certifications, thermal values), `factory` the workshop notes (lock cut-outs, hinge references). See spec §2.6.

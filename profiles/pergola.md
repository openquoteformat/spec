# Profile: `pergola` (draft 0)

## Key characteristics (shown first)
width × projection, roof type, structure colour, side elements, motorisation, lighting.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Structure | `structure` | `width`, `projection`, `height` (passage), `posts` (count), `post.position`, `mounting` (`freestanding` / `wall`), `color` |
| Roof | `roof` | `type` (`louvres.adjustable`, `louvres.retractable`, `fabric`, `glass`, `polycarbonate`), `color`, `orientation` |
| Sides | `side.left`, `side.right`, `side.front`, `side.back` | slot: `screen`, `glass-wall`, `fixed-panel`, `none` |
| Gutter / drainage | `drainage` | `side`, `downpipe.post` (order stage) |
| Lighting | `lighting` | `none`, `led.perimeter`, `led.louvres`, `spots` |
| Motorisation | `operation` | `manual`, `motor.wired`, `motor.radio`, `sensors` (rain, wind, sun) |
| Heating, sound | `accessory.*` | optional |

## Screens in a pergola (decision D13)
- **Integrated**: option of the pergola product, same semantic codes as a `screen`.
- **Added**: `screen` product in a side slot, dimensions inherited.
- **Alone**: `screen` product with entered dimensions.

The **Added** form is a component, and it states its `assembly` (spec §6) according to the manufacturer: `"supplied"` when the screens are delivered with the pergola in the same item and fitted on site (the usual case), `"integrated"` when the manufacturer builds them into the structure (the box in the beam, the guides in the posts) and delivers the pergola with them. When the source does not say, use no `assembly` and ask. A pergola with a side screen on each side is one component with `positions`:

```json
{ "id": "side_screen", "semantic": "screen", "accepts": ["screen_zip"], "positions": ["left", "right"],
  "assembly": "supplied",
  "bind": { "width": { "expr": "projection - 120", "locked": true } } }
```

The screens are part of the pergola article, shown under it with the wording of the `assembly` ("with 2 side screens, supplied"); their quantity is **per pergola** (the `quantity` of the instance, 2 screens in one place), and the price of the article is the unit total of the pergola, which includes them (spec §12.4). A screen **Alone** is its own article.

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Adjustable louvres | Roof whose slats turn to let the sun through or block it |
| Zip screen | Vertical fabric held at the sides, resists wind |
| Projection | Depth of the pergola from the wall |

## Visual generator needs
Structure box, post count and position, roof type and louvre direction, colour per element, side contents with fabric colour and openness, lighting presence.

## Visual descriptor

The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `pergola` | Any pergola. |
| `pergola/bioclimatic` | Pergola with adjustable blades. |
| `pergola/fixed-roof` | Pergola with a fixed roof. |
| `pergola/retractable` | Pergola with a retractable canvas roof. |

| Member | Meaning |
|---|---|
| `width`, `depth`, `height` | Overall width, depth (projection from the wall, or the second side when free-standing) and clear height under the beam, in mm. |
| `posts` | Number of posts: `2` (wall-mounted) or `4`. |
| `structureColor` | Colour value of the structure (posts, beams). |
| `bladeColor` | Colour value of the blades. |
| `bladeAngle` | Angle of the blades in degrees, 0 (closed) to 90 (fully open). |
| `led` | Lighting: `none` \| `perimeter` \| `blades`. |
| `ledColor` | Optional. Colour value of the light. |

Example, in a tariff (the strings are expressions):

```json
{
  "type": "pergola/bioclimatic",
  "width": "width",
  "depth": "projection",
  "height": "passage_height",
  "posts": "posts",
  "structureColor": {
    "ral": "structure_ral"
  },
  "bladeColor": {
    "ral": "blade_ral"
  },
  "bladeAngle": "blade_angle",
  "led": "lighting"
}
```

Side elements (zip screens, glass walls) are components with their own `visual` and a `mount` of `left`, `right`, `front` or `back`.

## Measures

`weight` (`KGM`): aluminium profiles per metre and blades per square metre; the structure weight is often the base of an eco line. See spec §4.4.

## Eco-contribution

A building products scheme (`FR-REP-PMCB` in France) on the structure weight; `FR-DEEE` on the motor, the sensors and the LED lighting. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

## Performances and certifications

Recommended `performances` (spec §4.5), only when the source states them: `wind_resistance` (the wind speed the roof withstands in the closed position, `unit` `KMH`; the source states the test or the standard it uses, copy it in `standard`) and `snow_load` (`unit` `KPA`). Both may depend on the span, the number of posts or the roof option. Recommended `certifications` (spec §4.6): `CE` when the source states a declaration of performance, `QUALICOAT` for a lacquered structure, `ISO-9001` on the `supplier`.

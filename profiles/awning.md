# Profile: `awning` (draft 0)

Folding-arm awning for terraces and balconies (terminology: EN 12216).

## Key characteristics (shown first)
width × projection, housing type, fabric, frame colour, operation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.projection` | millimetres |
| Housing | `housing` | `type` (`open`, `semi-cassette`, `cassette`), `color` |
| Arms | `arm` | `count`, `type` (`standard`, `reinforced`, `crossed`), `color` |
| Fabric | `fabric` | `collection`, `reference`, `color`, `pattern` (`plain`, `striped`) |
| Valance | `valance` | `type` (`none`, `fixed`, `roll-down`), `shape` (`straight`, `wavy`), `height` |
| Mounting | `mounting` | `wall`, `ceiling`, `rafter`; `bracket.count` (order stage) |
| Operation | `operation` | `crank`, `motor.wired`, `motor.radio`; `sensor.wind`, `sensor.sun` |
| Lighting | `lighting` | `none`, `led.arms`, `led.housing` |
| Heating | `accessory.heating` | optional |

## Components
| Component | Semantic | Accepts |
|---|---|---|
| Roll-down front screen | `front.screen` | `screen` |

## Order-stage properties
`operation.side`, `mounting.bracket.count`, `mounting.support` (concrete, brick, timber), `slope`.

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Full cassette | Housing that fully encloses the fabric and arms when the awning is folded |
| Projection | How far the awning extends from the wall |
| Valance | Strip of fabric hanging at the front of the awning |

## Visual generator needs
Width, projection, housing type and colour, arm count, fabric colour and pattern, valance, slope, extended or retracted state.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `awning` | Any awning. |
| `awning/folding-arm` | Folding-arm awning. |
| `awning/cassette` | Folding-arm awning with a full cassette. |

| Member | Meaning |
|---|---|
| `width`, `projection`, `height` | Overall width, projection and mounting height, in mm. |
| `housing` | `{ "kind": "open" \| "semi-cassette" \| "cassette", "color": colour }`. |
| `frameColor`, `fabricColor` | Colour values of the arms and housing, and of the fabric. |
| `fabricPattern` | `plain` \| `striped`. |
| `valance` | `{ "kind": "none" \| "fixed" \| "roll-down", "shape": "straight" \| "wavy", "height": mm }`. |
| `slope`, `open` | Slope in degrees; state to draw, 0 (retracted) to 1 (fully extended). |

## Measures

`weight` (`KGM`) from the frame per metre and the fabric per square metre. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight for the frame; `FR-DEEE` on motor and sensors. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

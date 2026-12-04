# Profile: `gate` (draft 0)

Driveway gates, pedestrian gates and matching fence panels (terminology: EN 12433).

## Key characteristics (shown first)
type, width between pillars × height, material, infill model, colour, automation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Type | `gate.type` | `swing.single`, `swing.double`, `sliding`, `sliding.telescopic` |
| Dimensions | `dimension.width`, `dimension.height` | clear width between pillars, height at the hinge side |
| Leaves | `leaf` | `count`, `split` (`equal`, `unequal`), `width.left`, `width.right` |
| Top shape | `shape.top` | `straight`, `arched`, `inverted-arch`, `sloping` |
| Material | `material` | `aluminium`, `steel`, `pvc`, `timber` |
| Infill | `infill` | `model`, `type` (`solid`, `slatted`, `open`, `mixed`), `slat.direction` |
| Colour | `color.frame`, `color.infill` | colour references |
| Automation | `operation` | `manual`, `motor.arm`, `motor.underground`, `motor.integrated`, `motor.sliding` |
| Hardware | `hardware` | `lock`, `handle`, `stop`, `hinge.type` |
| Posts | `post` | `supplied` (boolean), `section`, `color` |

## Components
| Component | Semantic | Accepts |
|---|---|---|
| Matching pedestrian gate | `side.pedestrian` | `gate` |
| Matching fence panels | `side.fence` | `fence-panel` |

## Order-stage properties
`opening.direction` (inward, outward; for sliding: left, right), `slope.ground`, `pillar.type`, `leaf.active` (which leaf opens first).

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Swing gate | Gate that opens like a door, by pivoting |
| Sliding gate | Gate that slides sideways along the fence |
| Gendarme's hat top | Curved top of the gate, higher in the middle |
| Open infill | Infill that lets you see through |

## Visual generator needs
Type, leaf count and split, top shape, infill type and slat direction, colours, posts, opening direction.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `gate` | Any gate. |
| `gate/swing` | Swing gate, one or two leaves. |
| `gate/sliding` | Sliding gate. |

| Member | Meaning |
|---|---|
| `width`, `height` | Clear width between pillars and height, in mm. |
| `leaves`, `split` | Number of leaves; for two leaves `equal` \| `unequal`. |
| `topShape` | `straight` \| `arched` \| `inverted-arch` \| `sloping`. |
| `infill`, `slatDirection` | `bars` \| `slats` \| `solid` \| `mesh`; `vertical` \| `horizontal`. |
| `color`, `opening`, `open` | Colour value; swing gates `inward` \| `outward`; state to draw, 0 (closed) to 1 (open). |

## Measures

`weight` (`KGM`) from the frame per metre and the infill per square metre. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight; `FR-DEEE` on the operator. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

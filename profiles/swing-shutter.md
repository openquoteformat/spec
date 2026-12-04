# Profile: `swing-shutter` (draft 0)

Hinged and sliding shutters (terminology: EN 12216).

## Key characteristics (shown first)
type, width × height, leaf count, panel style, material, colour.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Type | `shutter.type` | `hinged`, `sliding`, `folding` |
| Dimensions | `dimension.width`, `dimension.height` | millimetres |
| Leaves | `leaf` | `count`, `split`, `fold` (leaves per side) |
| Panel | `panel` | `style` (`boarded`, `louvred.fixed`, `louvred.adjustable`, `solid`, `mixed`), `bar` (`none`, `z`, `straight`) |
| Top shape | `shape.top` | `straight`, `arched`, `segmental` |
| Material | `material` | `aluminium`, `pvc`, `timber`, `composite` |
| Colour | `color.leaf`, `color.hardware` | colour references |
| Hardware | `hardware` | `hinge.type`, `stay` (`tie-back`), `closure` (`espagnolette`, `bar`) |
| Operation | `operation` | `manual`, `motor.wired`, `motor.radio`, `motor.solar` |

## Order-stage properties
`fitting.type` (on hinges in the reveal, on a frame), `hinge.existing` (reuse), `rail.length` (sliding).

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Hinged shutter | Shutter that opens outwards like a door |
| Louvred | Shutter with tilted slats that lets air through |
| Espagnolette bolt | Locking rod that secures the shutter at the top and bottom |
| Shutter stop | Part fixed to the wall that holds the shutter open |

## Visual generator needs
Type, leaf count and fold, panel style, bar, top shape, colours, open or closed state.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `swing-shutter` | Any swing, sliding or folding shutter. |
| `swing-shutter/hinged` | Hinged shutter. |
| `swing-shutter/sliding` | Sliding shutter. |
| `swing-shutter/folding` | Folding shutter. |

| Member | Meaning |
|---|---|
| `width`, `height` | Overall size, in mm. |
| `leaves`, `fold` | Number of leaves; leaves per side when they fold. |
| `panelStyle`, `bar` | `boarded` \| `louvred-fixed` \| `louvred-adjustable` \| `solid` \| `mixed`; bar `none` \| `z` \| `straight`. |
| `topShape` | `straight` \| `arched` \| `sloping`. |
| `color`, `open` | Colour value; state to draw, 0 (closed) to 1 (fully open). |

## Measures

`weight` (`KGM`) from the leaf area and the material. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

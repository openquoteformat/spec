# Profile: `insect-screen` (draft 0)

Insect screens for windows and doors.

## Key characteristics (shown first)
type, width × height, mesh, frame colour.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Type | `screen.type` | `roller.vertical`, `roller.lateral`, `pleated`, `fixed`, `hinged`, `sliding` |
| Dimensions | `dimension.width`, `dimension.height` | millimetres |
| Mesh | `mesh` | `type` (`standard`, `fine`, `pollen`, `pet`), `color` |
| Frame | `frame` | `color`, `box.size` |
| Guides | `guide` | `type`, `brush` |
| Mounting | `mounting` | `reveal`, `face`, `in-window-frame` |

## Contexts
Sold alone, or placed in a component of a `window`, an `entrance-door` or a `roller-shutter`.

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Side roll-up | Insect screen pulled sideways, for a door |
| Pleated | Insect screen that folds like an accordion |
| Reveal mounting | Fitted in the thickness of the wall, between the two sides of the opening |

## Visual generator needs
Type, frame colour, mesh colour, opening direction.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `insect-screen` | Any insect screen. |
| `insect-screen/roller` | Roller insect screen. |
| `insect-screen/pleated` | Pleated insect screen. |
| `insect-screen/fixed` | Fixed or hinged frame. |

| Member | Meaning |
|---|---|
| `width`, `height` | Overall size, in mm. |
| `frameColor`, `meshColor` | Colour values. |
| `meshKind` | `standard` \| `fine` \| `pollen` \| `pet`. |
| `hinge`, `open` | For hinged and sliding types `left` \| `right`; state to draw, 0 (closed) to 1 (open). |

## Measures

`weight` (`KGM`) is rarely given on paper; add it only when it is. See spec §4.4.

## Eco-contribution

Usually none; `FR-REP-PMCB` when the supplier declares it. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

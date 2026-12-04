# Profile: `garage-door` (draft 0)

Residential garage doors (terminology: EN 12433).

## Key characteristics (shown first)
type, opening width × height, panel design, colour, operation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Type | `door.type` | `sectional.overhead`, `sectional.side`, `roller`, `up-and-over`, `side-hinged` |
| Dimensions | `dimension.width`, `dimension.height` | finished opening |
| Panels | `panel` | `design` (`ribbed`, `cassette`, `smooth`, `micro-ribbed`), `finish` (`woodgrain`, `smooth`, `sandgrain`), `thickness` |
| Colour | `color.outside`, `color.inside` | colour references |
| Glazing | `window` | `count`, `shape` (`rectangular`, `round`, `square`), `row`, `glazing.type` |
| Wicket door | `wicket` | `present`, `position`, `threshold` |
| Operation | `operation` | `manual`, `motor.wired`, `motor.radio`; `remote.count` |
| Safety | `safety` | `photocell`, `emergency-release` |

## Order-stage properties
`fitting.headroom`, `fitting.sideroom.left`, `fitting.sideroom.right`, `fitting.depth`, `track.type` (standard, low headroom, high lift), `opening.side` (side sectional, side-hinged).

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Overhead sectional | Door made of panels that goes up and stores under the ceiling |
| Headroom | Free height between the top of the opening and the ceiling |
| Side room | Width of wall available on each side of the opening |
| Wicket door | Small door for people, cut into the garage door |

## Visual generator needs
Type, panel design and count, colours, windows (count, shape, row), wicket door position.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `garage-door` | Any garage door. |
| `garage-door/sectional` | Sectional door. |
| `garage-door/roller` | Roller door. |
| `garage-door/up-and-over` | Up-and-over door. |
| `garage-door/side-hinged` | Side-hinged door. |

| Member | Meaning |
|---|---|
| `width`, `height` | Opening size, in mm. |
| `panelDesign`, `panelFinish` | `ribbed` \| `cassette` \| `smooth` \| `micro-ribbed`; `woodgrain` \| `smooth` \| `sandgrain`. |
| `interiorColor`, `exteriorColor` | Colour values. |
| `windows` | `{ "count": n, "row": n, "shape": "rectangular" \| "round" \| "arched" }`, or absent. |
| `wicket`, `open` | Wicket door in the leaf (boolean); state to draw, 0 (closed) to 1 (open). |

## Measures

`weight` (`KGM`) from the panel area and its thickness. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight; `FR-DEEE` on the operator and its controls. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

# Profile: `venetian-blind` (draft 0)

External venetian blinds with tilting slats (terminology: EN 12216).

## Key characteristics (shown first)
width × height, slat type, slat colour, guidance, operation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Dimensions | `dimension.width`, `dimension.height` | millimetres |
| Slats | `slat` | `profile` (`flat`, `c-shaped`, `z-shaped`, `s-shaped`), `width`, `color`, `edge` (`beaded`, `plain`) |
| Guidance | `guide` | `type` (`rail`, `cable`), `color` |
| Head rail | `headrail` | `color`, `cover` (`none`, `fascia`, `box`) |
| Bottom rail | `bottom-rail` | `color` |
| Operation | `operation` | `crank`, `motor.wired`, `motor.radio`; `tilt` (`standard`, `daylight`) |
| Stack | `stack` | `height` (computed) |

## Order-stage properties
`operation.side`, `cable.exit`, `mounting.bracket`, `coupling` (several blinds on one motor).

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Adjustable exterior blind | Exterior blind with slats you tilt to control the light |
| Z-shaped slat | Slat whose shape closes better and darkens more |
| Stack height | Space the slats take when the blind is raised |

## Visual generator needs
Slat profile and colour, tilt angle, lowered height, guidance type, head rail cover.

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `venetian-blind` | Any venetian blind. |
| `venetian-blind/external` | External venetian blind with tilting slats. |

| Member | Meaning |
|---|---|
| `width`, `height` | Overall size, in mm. |
| `slatProfile`, `slatWidth` | Slat shape (`flat` \| `c-shaped` \| `z-shaped` \| `s-shaped`) and width in mm. |
| `slatColor`, `guideColor` | Colour values. |
| `headrail` | `{ "cover": "none" \| "fascia" \| "box", "color": colour }`. |
| `tilt`, `open` | Tilt of the slats in degrees (0 to 90); state to draw, 0 (down) to 1 (up). |

### Interior roller blind (`blind/roller`)

A roller blind hung inside a window shares the rolling model of the roller shutter (profile `roller-shutter`) with a very small box. It is not a venetian blind; the type is described here because it is the interior blind of the catalogue.

| `type` | Use |
|---|---|
| `blind/roller` | Interior roller blind (fabric on a roll). |

| Member | Meaning |
|---|---|
| `width`, `height` | Size of the window opening, in mm (default: the parent window). |
| `mounting` | `reveal` (in the room-side reveal, the width of the opening) \| `sash` (hung on the sash, inside the frame). Default `reveal`. |
| `box` | `{ "kind": "cassette" \| "none", "shape": shape, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": colour }`. `cassette`: a box of 40 to 70 mm; `none`: a bare roll between two brackets. The other members are those of the roller-shutter box. |
| `fabricColor`, `openness`, `finalRailColor` | Fabric colour, openness factor of the fabric in percent (0 to 100), colour of the thin bottom bar (default: the fabric colour). |
| `guides` | `true` draws thin side guides (a tensioned blind). Default `false`. |
| `open` | State to draw, 0 (down) to 1 (up). |
| `mount` | On a component only: `top` for a blind of a window. |

## Measures

`weight` (`KGM`) per square metre of slats plus head rail per metre. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight; `FR-DEEE` on the motor. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

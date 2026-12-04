# Profile: `screen` (draft 0)

## Key characteristics
width × height, fabric (reference, colour, openness), box colour, operation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Box | `box` | `size`, `color`, `mounting` (`face`, `recess`, `integrated`) |
| Guides | `guide` | `type` (`zip`, `cable`, `rail`), `color` |
| Fabric | `fabric` | `reference`, `color`, `openness` (%), `collection` |
| Bottom bar | `bottom-bar` | `color` |
| Operation | `operation` | `crank`, `motor.wired`, `motor.radio`, `sensors` |

## Contexts
Sold alone (dimensions entered) or in a host slot (dimensions inherited from `pergola`, `window`, facade).

## Visual descriptor (provisional)

The member set below is a **provisional** proposal in the style of the recommended profiles (`window`, `roller-shutter`, `pergola`, `entrance-door`): it may change before a renderer relies on it. 
The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `screen` | Any vertical screen. |
| `screen/zip` | Zip screen, fabric held in the guides. |
| `screen/cable` | Screen guided by cables. |

A zip screen uses the same model as the roller shutter (profile `roller-shutter`): a box that holds the rolled fabric, two side guides, the curtain and a bottom bar, with a much smaller box. Left and right are as seen from the exterior.

| Member | Meaning |
|---|---|
| `width`, `height` | Size of the opening (in a wall) or of the clear space under the beam, in mm. As a component of a pergola the renderer defaults to the width between the posts and the height under the beam. |
| `mounting` | `facade` (box on the façade above the opening, zip channels on the façade) \| `reveal` (box under the lintel in the reveals, channels fixed in them) \| `beam` (box under a pergola beam, channels at both ends; default for a component of a pergola, where `mount` `front` or `back` picks the beam). |
| `box` | `{ "kind": "external" \| "integrated" \| "renovation", "shape": shape, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": colour }`. Same members as the roller-shutter box (`shape`: `square`, `round`, `rounded`, `chamfered`, `half-round`; default `square`) but small: typically 85 to 150 mm (85, 100, 115, 130, 150), derived from the diameter of the rolled fabric when `height` and `depth` are absent. `profile` (a full section definition) is reserved for later. |
| `guideColor`, `finalRailColor`, `fabricColor` | Colour values of the zip channels (about 35 to 45 mm), of the weighted bottom bar (default: the guide colour) and of the fabric. |
| `openness` | Openness factor of the fabric in percent (0 to 100): a see-through look. |
| `rollDirection` | `exterior` \| `interior`: where the fabric leaves the box, as for the roller shutter. Default `exterior`. |
| `operation`, `operationSide` | `crank` \| `motor` \| `solar` and `left` \| `right`, as for the roller shutter. Default `motor`, `right`. |
| `open` | State to draw, 0 (down) to 1 (up). |
| `mount` | On a component only: `top` \| `front` \| `left` \| `right` \| `back` (a zip screen in a pergola side has `left`, `right` or `front`). |

## Measures

`weight` (`KGM`): fabric per square metre, box and guides per metre. See spec §4.4.

## Eco-contribution

`FR-REP-PMCB` on the weight; `FR-DEEE` on the motor. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

# Profile: `roller-shutter` (draft 0)

## Key characteristics
width × height, installation type, slat material and colour, operation.

## Elements
| Element | Code | Attributes |
|---|---|---|
| Installation | `installation` | `renovation`, `built-in`, `tunnel`, `exterior-box` |
| Box | `box` | `shape`, `size`, `color` |
| Curtain | `curtain` | `slat.material` (`pvc`, `aluminium`), `slat.profile`, `color` |
| Guides | `guide` | `color`, `width` |
| Final slat | `final-slat` | `color` |
| Operation | `operation` | `strap`, `crank`, `motor.wired`, `motor.radio`, `motor.solar` |
| Order-stage | — | `operation.side`, `cable.exit`, `motor.brand` |

## Built into a window

A roller shutter that is made and delivered built into a window (`roller-shutter/integrated`, mounting `integrated`) is a **component of the window or of a bay block** with `"assembly": "integrated"` (spec §6), not a second article: see [Bay block in the window profile](window.md#bay-block-a-window-with-an-integrated-shutter) and the presentation rules of spec §12.4. A shutter sold alone has no `assembly`.

## Plain-language examples
| Trade term | Plain wording |
|---|---|
| Guide | Vertical rail the shutter slides in |
| Final slat | Bar at the bottom of the shutter |
| Box | Housing at the top that holds the rolled-up shutter |

## Visual descriptor

The `visual` of the product (spec §12.1) carries a `type` path, then the members below. Colours, dimensions and states follow the [conventions of the profiles](README.md#visual-descriptor-conventions).

| `type` | Use |
|---|---|
| `roller-shutter` | Any roller shutter. |
| `roller-shutter/external` | Box outside the opening (default mounting `facade`). |
| `roller-shutter/integrated` | Box on the window frame, inside the opening (default mounting `integrated`). |
| `roller-shutter/renovation` | Renovation box, under the lintel in the reveal (default mounting `reveal`). |

A roller shutter is always installed in a wall opening (bay); a renderer draws it in context (the wall with its reveals, the sill slab, a window set back in the opening) and never free-standing. Left and right are as seen from the exterior.

| Member | Meaning |
|---|---|
| `width`, `height` | Size of the **opening** the shutter covers, in mm (not the box). |
| `mounting` | `facade` (« pose en façade »: box on the façade above the opening, guides on the façade either side of it, slats in front of the opening) \| `reveal` (« sous linteau / en tableau »: box under the lintel inside the reveals, flush with the façade, guides fixed in the reveals from the box to the sill, slats between them; the usual renovation fit) \| `integrated` (« coffre intégré / monobloc »: box on the head of the window frame inside the opening, guides on the window frame) \| `interior` (« coffre intérieur », traditional: no box outside, only slats and guides in the outer reveals; the box is on the room side above the window). Default from `box.kind`: `renovation` gives `reveal`, `integrated` gives `integrated`, `external` and `plaster` give `facade`. |
| `box` | `{ "kind": "external" \| "integrated" \| "renovation" \| "plaster", "shape": shape, "size": mm, "height": mm, "depth": mm, "radius": mm, "chamfer": mm, "color": colour }`. `shape` is the section of the box seen from the side (the curtain leaves at the bottom): `round` (« rond »: large quarter-round on the top front, the default), `chamfered` (« pan coupé »: top-front corner cut at 45°, legs `chamfer`, default a third of the height), `square` (« droit »), `rounded` (« 1/4 de rond »: quarter-round on the bottom-front edge, radius `radius`, default half the height, smaller than `round`), `half-round` (semicircular front). `kind` `plaster` is a box made to be rendered over (« à crépir »: a facade box whose front and top carry a render carrier, so only the render and the slat outlet show); `shape` `square` (default) or `chamfered` only. `height` and `depth` (mm) are the outer size of the box; `size` sets both; absent, the renderer derives the height from the **roll** (core plus the curtain wound on it, from the height and the slat thickness) rounded up to a standard size (137, 150, 165, 180, 205, 250) and the depth equals the height. `radius` and `chamfer` set the corner of `round` / `rounded` and the cut of `chamfered`. The box is as wide as the opening in a reveal, as the opening plus two guides on a façade; end caps (joues) close both ends in the section. |
| `rollDirection` | `exterior` \| `interior`. Where the curtain leaves the box: at the front (exterior roll) or at the back (interior roll, nearer the window, which frees the sill ledge). Default `exterior`. |
| `slat` | `{ "material": "alu" \| "pvc", "height": mm }`. `alu`: double-wall aluminium slat about 37 to 45 mm visible height and 8 to 9 mm thick, curved profile; `pvc`: 40 to 55 mm, thicker. Default `alu`, 40 mm. |
| `slatColor`, `guideColor`, `finalRailColor` | Colour values of the slats, of the guides (U channels, about 45 to 55 mm wide by 20 to 25 mm deep, the slats engaging 15 to 20 mm) and of the final rail (« lame finale »: a flat bar about 45 x 15 mm with a rubber seal, often in the guide colour, which is its default). The box colour is `box.color`. |
| `open` | State to draw, 0 (closed, curtain down on the sill) to 1 (open, curtain in the box). The bottom of the curtain moves up; nothing is drawn below it. |
| `operation` | `strap` (« sangle »: winder plate and strap on the interior wall beside the window) \| `crank` (« treuil / manivelle »: crank exit and rod on the interior wall) \| `motor` (nothing drawn) \| `solar` (a small panel on the front of the box). Default `motor`. |
| `operationSide` | `left` \| `right`: the side of the strap, the crank exit or the solar panel. Default `right`. |
| `mount` | Only on the `visual` of a component: where the shutter sits on its parent, `top` \| `front` \| `left` \| `right` \| `back`. A roller shutter that is a component of a window has `top` and reuses the window opening. |

Example, in a tariff (the strings are expressions):

```json
{
  "type": "roller-shutter/renovation",
  "width": "width",
  "height": "height",
  "mounting": "'reveal'",
  "box": {
    "kind": "'renovation'",
    "shape": "'round'",
    "size": "150",
    "color": {
      "ral": "box_ral"
    }
  },
  "rollDirection": "'exterior'",
  "operation": "operation",
  "operationSide": "'right'",
  "slatColor": {
    "ral": "slat_ral"
  },
  "guideColor": {
    "ral": "guide_ral"
  },
  "open": "0",
  "mount": "'top'"
}
```

`mount` is written only when the product is used as a component.

## Measures

`weight` (`KGM`): curtain per square metre (kg/m², by slat profile) times the area, plus the box and the guides per metre (kg/m). See spec §4.4.

## Eco-contribution

A building products scheme (`FR-REP-PMCB` in France) on the weight; `FR-DEEE` on the motor and the radio control, usually a flat amount per motor. One `eco` line per scheme, with its `scheme` (spec §9.7); the amount is never mixed into a price. The lists of scheme codes in [vocabulary.json](vocabulary.json) are informative.

## Performances and certifications

Recommended `performances` (spec §4.5), only when the source states them: `wind_class` (wind resistance class, a text such as `3`, standard EN 13659) and `thermal_delta_r` (additional thermal resistance of the shutter with its air layer, `unitText` `m²·K/W`, standard EN 13125). Either may depend on the width, the slat profile or the colour. Recommended `certifications` (spec §4.6): `CE` (with `reference` `EN 13659`), `QUALICOAT` for lacquered aluminium slats, `ISO-9001` on the `supplier`.

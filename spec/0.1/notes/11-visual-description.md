# 11 — Visual description

## Purpose
The tariff **describes**; software **draws**. One generator per product type (pergola, window, gate, blind…) works for every supplier.

## Requirements (draft)
- A product with a profile produces a `visual` object computed by tariff expressions (same engine as prices, so drawing and price always agree, e.g. number of posts).
- Content defined per profile: elements, dimensions, counts, colours (semantic colour refs), materials, states (open/closed), slot contents.
- Optional `model`: `{ brand, id, version }`. A generator that knows the model renders it exactly; otherwise it renders the generic profile.
- Every drawn element carries its semantic code, so documents can link text ↔ image (arrows, tap to highlight).
- Fallback media per product or value (photos) when no generator exists.
- The fidelity reached is reported in the configured item (`exact`, `generic`, `photo`).
- **No executable code** in tariffs for visuals.

## Decisions taken in 0.1 (§12.1, §12.2)
- `visual` is an object of expressions evaluated in the scope of the item, so drawing and price always agree. Three top-level members are reserved and literal: `type` (hierarchical path such as `pergola/bioclimatic`, a renderer falls back to the longest known prefix), `supplier` and `model` (for a renderer that has drawings of the exact model). Every other member is a free parameter, standardised by the profiles per `type`.
- Blocks may define `visual`; the effective `visual` is built member by member (the later member replaces the earlier one as a whole).
- A component instance carries the `visual` of its own product, and a parent reads a child parameter with `c.<name>`. A window with a roller shutter is therefore a window `visual` plus a child `visual` (the child may carry `mount`).
- `diffVisual`: a renderer redraws only what changed. The difference between two results is an RFC 6902 JSON Patch (`add`, `remove`, `replace`) on the visual tree `{ visual, components }`.
- The recommended members of each type live in the profiles (`spec/profiles/*.md`, section "Visual descriptor"), not in the core.

## Example (pergola)
```json
{
  "type": "pergola/bioclimatic",
  "supplier": "acme",
  "model": "bioclim-px",
  "width": "width", "depth": "depth", "height": "2500",
  "posts": "if wall_mounted then 2 else 4",
  "structureColor": { "ral": "colour" },
  "bladeAngle": "blade_angle"
}
```
(The strings are expressions in the text form, except `type`, `supplier` and `model`. The profile gives the exact members.)

## Open issues
- Who supplies exact-model knowledge to renderers (decision D21)?
- Optional 3D (glTF) assets in a later version.
- Fidelity reporting (`exact`, `generic`, `photo`) is left to the renderer.

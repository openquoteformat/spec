# 06 — Composition

## Purpose
Model assembled products (a pergola with side screens) without exploding flat option lists.

## Requirements (draft)
- A `composite` product declares `slots`:
  - `id` (semantic, e.g. `side.left`, `side.front`, `roof`), `accepts[]` (product ids or profiles), `min`, `max`;
  - `inherit`: map child property ← parent expression (`width ← parent.depth`, `frame.color ← parent.structure.color`), overridable unless `locked`.
- Children are full products with their own configuration, feasibility and pricing.
- Rules MAY cross levels (`forbid motorised screen if not parent.electrical`).
- Pricing: child lines are included in the parent result, each keeping its own `discountCode`.
- The same product (e.g. a screen) MAY be sold **alone** (dimensions entered) or **in a slot** (dimensions inherited). An **integrated** variant is modelled as an option of the parent, using the same semantic codes.
- Order: the supplier declares whether a composite is ordered as one line or one line per child (`orderSplit`).

## Open issues
- Cross-supplier composition (screen from supplier B on pergola from supplier A)? Proposed: out of scope v1.

## Open issues (trial of a commercial pergola)
- The relative layout of coupled modules (in line, in an L, in a star) and the geometry of the posts are not described in 0.1: `positions` names places, it does not place them in space.
- A struck-through price (a list price shown next to a reduced price) has no member in 0.1.

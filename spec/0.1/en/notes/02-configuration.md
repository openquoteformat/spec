# 02 — Configuration

## Purpose
Declare what the user can choose or enter, and how choices depend on each other.

## Property types
| Type | Example | Notes |
|---|---|---|
| `length` | width 1200 mm | min, max, step, unit |
| `number` | number of panels | integer or decimal, min, max, step |
| `choice` | operation: strap / crank / radio motor | ordered values |
| `multichoice` | accessories | min/max count |
| `boolean` | wind sensor | |
| `text` | engraving, site reference | max length |
| `color` | RAL 7016 | palette reference (RAL, NCS, supplier palette) |

## Requirements (draft)
- Each property has: `id`, `type`, `stage` (`quote` | `order`), `default` (value or expression), `visibleWhen` (expression), `required` (boolean or expression).
- Each value of a `choice` has: `id`, `allowedWhen` (expression), labels (module 08), semantic code (module 07).
- **Evaluation order is defined by the dependency graph**, not by declaration order. Cycles are a validation error.
- When a choice becomes not allowed, the reader MUST apply the documented fallback: the property default if allowed, otherwise the first allowed value, otherwise "unset" with a feasibility error.
- Derived (internal) values: `computed[]` entries with an expression; never shown unless labelled.
- An explicit "not chosen" state exists for optional properties (no hidden placeholder values).

## Open issues
- Do we need user-entered free values for `choice` (a "custom colour")? Proposed: `allowCustom` with a feasibility rule.

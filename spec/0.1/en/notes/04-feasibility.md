# 04 — Feasibility

## Purpose
Say what can be manufactured. Feasibility is part of the tariff and binds every display, including 3D.

## Requirements (draft)
- `rules[]` with `when` (expression) and an effect:
  - `forbid` — the configuration is not orderable; message required;
  - `warn` — orderable, message shown (information, reminder);
  - `require` — a property becomes mandatory (used for order-stage options).
- Messages are i18n labels with a severity (`error`, `warning`, `info`) and optional `showOnQuote` (printed on the customer document).
- Dimensional bounds MAY depend on other properties (max width by operation type).
- Readers MUST evaluate all rules after every change and MUST block order transfer while any `forbid` or unmet `require` holds.
- Value combination tables (allowed tuples) are supported for large compatibility matrices.

## Open issues
- Should `forbid` rules suggest a fix ("reduce width to 2000 mm")? Proposed: optional `suggest` expression.

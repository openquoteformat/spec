# 08 — Labels & presentation

## Purpose
Make tariffs understandable by end customers without losing technical precision.

## Requirements (draft)
- Every property and value MAY carry, per language:
  - `label.simple` — customer wording ("vertical bar between the two panes");
  - `label.technical` — trade wording ("mullion");
  - `explanation` — short text, optional illustration (media ref).
- When `label.simple` is missing, readers use the shared vocabulary explanation for the semantic code, then `label.technical`.
- Customer documents SHOULD show `simple` first and `technical` below in secondary style.
- **Display hints** (optional, ignorable): steps, groups, order, icons, preferred widget (`list`, `tiles`, `swatches`, `slider`). Readers MAY ignore all hints.
- Product title template for documents (e.g. `"{profile.label} {material} {operation}"`).

## Open issues
- Accessibility requirements for media (alt text mandatory?). Proposed: yes for explanations.
- For a message with `showOnQuote` and for the labels of a customer document, should the `simple` label come first (instead of `technical`, as Part 1 §2.3 says in 0.1)? To be decided before 1.0.

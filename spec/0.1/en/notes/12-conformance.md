# 12 — Conformance

## Purpose
Guarantee one price everywhere. Lesson from DMN: a shared test kit keeps implementations aligned.

## Requirements (draft)
- Every package SHOULD ship `conformance/*.json` cases: input values → expected visibility, allowed values, feasibility results, price lines, order code, visual description.
- The spec ships its own **conformance suite** covering every rule of every module.
- A public **validator** checks: schema, references, cycles, order-stage/price separation, profile requirements, and runs the package's own cases.
- Reader conformance levels (draft):
  - **L1 Pricing** — configuration, feasibility, pricing, configured item;
  - **L2 Ordering** — L1 + order stage and transfer payload;
  - **L3 Visual** — L2 + visual description for at least one profile.
- A **reference reader** (open source) implements L2 and is the tie-breaker for ambiguities until the spec is fixed.
- Tolerance: none. Results must match to the cent.

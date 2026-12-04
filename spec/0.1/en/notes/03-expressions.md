# 03 — Expressions

## Purpose
One small, safe, deterministic language for every rule (visibility, defaults, feasibility, prices, visuals). Lesson from OFML: one language, not five.

## Requirements (draft)
- Total and side-effect free: no loops, no recursion, no I/O, no clock, no randomness.
- Types: decimal, integer, string, boolean, length (with unit), value-id, set.
- Arithmetic in **decimal** (at least 28 significant digits); division rounding mode defined.
- Operators: `+ - * /`, comparisons, `and or not`, `in` (sets and ranges `1000..2000`), conditional `if … then … else`, `match` (switch-style).
- Functions (closed list): `min max abs floor ceil round(x, step, mode)`, `lookup(grid, axes…)`, `count(slot)`, `has(slot)`, `len(text)`, `concat`.
- References: `width`, `operation == 'radio'`, `parent.depth`, `slots.left.width`.
- Two equivalent forms: a text grammar (published EBNF) and a JSON AST. Validators MUST accept both; tools SHOULD store the text form.
- Undefined references are validation errors, not silent zeros.

## Open issues
- Reuse a subset of FEEL (DMN) rather than invent? To evaluate: licence, readability for tariff authors, implementation cost in JS/.NET/Python.

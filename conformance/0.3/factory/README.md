# Conformance suite of the factory module (OQF 0.3, Part 4)

Made from the fictitious test package of `tools/factory` (`tools/factory/scripts/make-conformance.mjs`); replayed by `tools/factory/test/conformance.test.js`.
Every case is a folder that holds a complete package in `package/` (`manifest.json` with the hash of each file, `tariff.json`, `factory/`) and, beside it, what is given to it (`order.json`, `request.json`, …): a package holds no file that its manifest does not list (Part 1 §1.1).

The generator replaces the folders of the cases it writes and leaves any other folder as it is.

## valid/<name>/

`package/`, `order.json` and `request.json` are the inputs; `plan.json` is the expected plan (canonical JSON, RFC 8785, then one newline); `plan.sha256` is its hash.
A planner conforms when, for each case, the comparable form of its plan (Part 4 §6.6) equals that of `plan.json`, and the check reports no violation. The reference planner gives the same bytes, so the same hash.

| Case | What it shows |
|---|---|
| table-merge-and-paging | a table form: identical windows merge (quantity added, marks joined), 12 lines per page, so 13 distinct windows make two pages; the cells to complete |
| sheets-annex-and-form-script | a sheet form per door, an annex that follows it only when its condition holds, a form script that sets a cell or flags it to complete |
| dispatcher-components-and-unserved | a dispatcher routes a unit that no form serves; a component has its own form; `unserved` lists what no form takes, with the reason |
| per-form-documents-in-french | `request.documents = per-form`, `request.locale = fr` |
| target-hash-of-tariff-json | `target.sha256` of the factory manifest is the hash of `tariff.json` |
| different-todos-stay-apart | two cells to complete that wait for different things stay on two lines, two that wait for the same thing merge |
| raw-on-miss-without-a-value | `onMiss: raw` with a composite key whose first value is `null`: the cell is empty with `no-value`; with a value, the ids of the key values are written |
| pending-order-after-a-form-change | `tariff.contentSha256` of the order decides; its `tariff.sha256` is that of an earlier package and is only information |

## invalid/rule-F<n>-<why>/

`expect.json` gives the rule, the `mode` and the reason. With `mode: validate`, the static rules of the package report the rule (`oqf factory validate package/`).
With `mode: check`, `order.json` and `request.json` (and `plan.json` when the case needs a plan under test) are given to the check of `package/` (`oqf factory check package/ order.json`), which reports the rule.
`also` lists another rule that the same fault also breaks.

F13 (planning does not modify the order or the tariff): the case gives a script the right to read the order and has it write to it. The order is read only for a script, so the write fails and planning leaves the order as it is; the check reports F13 for the attempt (and F8 for the failed script, which is inherent).

A case breaks one rule and no other, except what `expect.json` lists in `also` (F8 with F14 and with F13: a script that fails is also a failed script). The test asserts that the rules reported are exactly these.

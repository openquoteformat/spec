#!/usr/bin/env node
// Checks every JSON example of the AI brief (guides/ai-brief.md, and any translation of it beside it) with the reference reader.
// The brief describes version 0.3: every example that carries `oqf` must say "0.3", and the manifest is made by the tool the
// brief names (agent-kit/tools/make_manifest.mjs, a sibling repository).
//
// Usage:  node guides/tools/check-ai-brief.mjs [--show]
//   --show  prints the real messages of the reader for the examples that are meant to fail
//
// A checked example is a fenced block (```json or ```csv) written right after an HTML comment:
//     <!-- check: KIND [error="text"] [warning="text"] -->
// KIND says where the example fits. The first block of kind `skeleton` is a whole tariff; every
// other example is merged into a copy of it (so an example may read `width`, `height` or the line `base`):
//   skeleton   a whole tariff, must be valid; it is the base of the others
//   full       another whole tariff
//   property   one property, added to the properties of the product `shutter`
//   line       one line, added to `lines`
//   rule       one rule, added to `rules`
//   product    members of the product `shutter` (arrays are appended, `constants` are merged)
//   tariff     members of the tariff (`products` merged product by product, `tables` and `blocks` by key,
//              `discountCodes` and `ranges` appended, `tariff` merged)
//   expr       expressions as plain text, one per line (lines starting with // are skipped), each checked as a computed value
//   case       one conformance case, run against the last tariff built above it
//   input      one input, evaluated against the last tariff built above it (must not fail)
//   bench      a CSV price bench, run against the last tariff built above it
//   agreement  a supplier agreement, checked against the last tariff built above it (error="text" and warning="text" as for a tariff)
//   agreement-run  { input, conditions?, agreements: [ids of the agreements written above], context?, expect: { lines: { id: [purchase, sale] }, purchaseTotal?, saleTotal? } }
//   manifest   a manifest.json: must name the tariff id and version of the skeleton and list files with a sha256
// `error="text"`: validation (or, for a case, the run) must fail with a message that contains the text.
// `warning="text"`: validation must pass with a warning that contains the text.
// Without either, the example must be valid (and a case must pass).

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const reader = join(here, '..', '..', '..', 'tools', 'reader', 'src');
const { loadTariff, validateTariff, evaluate, evaluateBasket, runCases, parseBenchTable, runBench, validateAgreement, applyConditions } = await import(join(reader, 'index.js'));
const { formatIssue } = await import(join(reader, 'validate.js'));

const show = process.argv.includes('--show');
// the translation is checked too when it is present (it is not published)
const files = ['ai-brief.md', 'ai-brief.fr.md'].map((f) => join(here, '..', f)).filter((f) => existsSync(f));

/** Blocks of a Markdown file: { kind, error, warning, lang, text, line }. */
function blocksOf(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^<!--\s*check:\s*([\w-]+)\s*(.*?)\s*-->\s*$/.exec(lines[i]);
    if (!m) continue;
    const attr = (name) => new RegExp(`${name}="([^"]*)"`).exec(m[2])?.[1];
    const open = /^```(\w*)\s*$/.exec(lines[i + 1] ?? '');
    if (!open) throw new Error(`${file}:${i + 1}: a check comment must be followed by a code fence`);
    let j = i + 2;
    const body = [];
    while (j < lines.length && !/^```\s*$/.test(lines[j])) body.push(lines[j++]);
    out.push({ kind: m[1], error: attr('error'), warning: attr('warning'), lang: open[1], text: body.join('\n'), line: i + 1 });
    i = j;
  }
  return out;
}

const clone = (x) => JSON.parse(JSON.stringify(x));

function mergeProduct(p, frag) {
  for (const [k, v] of Object.entries(frag)) {
    if (Array.isArray(v)) p[k] = [...(p[k] ?? []), ...v];
    else if (k === 'constants') p[k] = { ...(p[k] ?? {}), ...v };
    else p[k] = v;
  }
}

function mergeTariff(base, frag) {
  const doc = clone(base);
  for (const [k, v] of Object.entries(frag)) {
    if (k === 'products') {
      for (const [id, prod] of Object.entries(v)) {
        if (doc.products[id]) mergeProduct(doc.products[id], prod);
        else doc.products[id] = prod;
      }
    } else if (k === 'tables' || k === 'blocks') doc[k] = { ...(doc[k] ?? {}), ...v };
    else if (Array.isArray(v)) doc[k] = [...(doc[k] ?? []), ...v];
    else if (k === 'tariff') doc.tariff = { ...doc.tariff, ...v };
    else doc[k] = v;
  }
  return doc;
}

/** Validate a document: { ok, messages } where ok is true when valid. */
function validate(doc) {
  try {
    const t = loadTariff(doc);
    const v = validateTariff(t);
    return { tariff: t, ok: v.errors.length === 0, errors: v.errors.map(formatIssue), warnings: v.warnings.map(formatIssue) };
  } catch (e) {
    const list = [e.message, ...(e.errors ?? []).map(formatIssue)];
    return { tariff: null, ok: false, errors: list, warnings: [] };
  }
}

let checked = 0;
let failed = 0;
const fail = (file, b, why) => {
  failed++;
  console.error(`FAIL ${file.split('/').pop()}:${b.line} [${b.kind}] ${why}`);
};
const summary = [];

// the version written anywhere in the brief, checked blocks or not
for (const file of files) {
  readFileSync(file, 'utf8').split('\n').forEach((text, i) => {
    for (const m of text.matchAll(/"oqf"\s*:\s*"([^"]*)"/g)) if (m[1] !== '0.3') fail(file, { line: i + 1, kind: 'version' }, `"oqf": "${m[1]}" (the brief writes 0.3)`);
  });
}

for (const file of files) {
  const blocks = blocksOf(file);
  let skeleton = null;
  const agreements = new Map(); // the valid agreements written above, by id (for agreement-run)
  let last = null; // last tariff document built successfully (context of case, input, bench)
  let n = 0;
  for (const b of blocks) {
    n++;
    checked++;
    let doc = null;
    let data = null;
    try {
      if (b.kind === 'expr') data = b.text.trim();
      else if (b.lang === 'json') data = JSON.parse(b.text);
    } catch (e) {
      fail(file, b, `not JSON: ${e.message}`);
      continue;
    }
    const wrap = (frag) => (skeleton ? mergeTariff(skeleton, frag) : null);
    switch (b.kind) {
      case 'skeleton': doc = data; break;
      case 'full': doc = data; break;
      case 'property': doc = wrap({ products: { shutter: { properties: [data] } } }); break;
      case 'line': doc = wrap({ products: { shutter: { lines: [data] } } }); break;
      case 'rule': doc = wrap({ products: { shutter: { rules: [data] } } }); break;
      case 'product': doc = wrap({ products: { shutter: data } }); break;
      case 'tariff': doc = wrap(data); break;
      case 'expr': {
        const exprs = data.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));
        doc = wrap({ products: { shutter: { computed: exprs.map((e, i) => ({ id: `probe${i + 1}`, expr: e })) } } });
        break;
      }
      case 'case':
      case 'input':
      case 'bench':
      case 'agreement':
      case 'agreement-run':
      case 'manifest': break;
      default: fail(file, b, `unknown kind ${b.kind}`); continue;
    }
    if (b.kind === 'skeleton') skeleton = data;
    if (doc === null && !['case', 'input', 'bench', 'agreement', 'agreement-run', 'manifest'].includes(b.kind)) {
      fail(file, b, 'no skeleton above this example');
      continue;
    }
    if (doc) {
      const r = validate(doc);
      if (show && (b.error || b.warning)) console.log(`${file.split('/').pop()}:${b.line}\n  ${[...r.errors, ...r.warnings].join('\n  ')}`);
      if (b.error) {
        if (r.ok) fail(file, b, `expected an error containing "${b.error}", but the tariff is valid`);
        else if (!r.errors.some((m) => m.includes(b.error))) fail(file, b, `no error contains "${b.error}"; got: ${r.errors.join(' | ')}`);
      } else if (b.warning) {
        if (!r.ok) fail(file, b, `expected a valid tariff with a warning, got: ${r.errors.join(' | ')}`);
        else if (!r.warnings.some((m) => m.includes(b.warning))) fail(file, b, `no warning contains "${b.warning}"; got: ${r.warnings.join(' | ')}`);
      } else if (!r.ok) fail(file, b, `invalid: ${r.errors.join(' | ')}`);
      else last = doc;
      if (b.error && !r.ok) { /* a wrong example does not become the context */ }
      continue;
    }
    if (b.kind === 'agreement' || b.kind === 'agreement-run') {
      const ctx = last ?? skeleton;
      if (!ctx) { fail(file, b, 'no tariff above this example'); continue; }
      const t = loadTariff(clone(ctx));
      if (b.kind === 'agreement') {
        const v = validateAgreement(data, t);
        const errors = v.errors.map(formatIssue);
        const warnings = v.warnings.map(formatIssue);
        if (b.error) {
          if (v.valid) fail(file, b, `expected an error containing "${b.error}", but the agreement is valid`);
          else if (!errors.some((m) => m.includes(b.error))) fail(file, b, `no error contains "${b.error}"; got: ${errors.join(' | ')}`);
        } else if (b.warning) {
          if (!v.valid) fail(file, b, `expected a valid agreement with a warning, got: ${errors.join(' | ')}`);
          else if (!warnings.some((m) => m.includes(b.warning))) fail(file, b, `no warning contains "${b.warning}"; got: ${warnings.join(' | ')}`);
        } else if (!v.valid) fail(file, b, `invalid: ${errors.join(' | ')}`);
        else agreements.set(data.agreement.id, data);
      } else {
        try {
          const result = Array.isArray(data.input.items) ? evaluateBasket(t, data.input) : evaluate(t, data.input);
          const priced = applyConditions(t, result, data.conditions ?? null, { ...(data.context ?? {}), agreements: data.agreements.map((id) => agreements.get(id)) });
          const got = Object.fromEntries(priced.lines.map((l) => [l.id, [l.purchase, l.sale]]));
          for (const [id, want] of Object.entries(data.expect.lines ?? {})) if (JSON.stringify(got[id]) !== JSON.stringify(want)) fail(file, b, `line ${id}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got[id])}`);
          for (const k of ['purchaseTotal', 'saleTotal']) if (data.expect[k] !== undefined && priced[k] !== data.expect[k]) fail(file, b, `${k}: expected ${data.expect[k]}, got ${priced[k]}`);
        } catch (e) {
          fail(file, b, `error: ${e.message}`);
        }
      }
      continue;
    }
    if (b.kind === 'manifest') {
      const sk0 = JSON.parse(blocks.find((x) => x.kind === 'skeleton').text);
      const ok = data.oqf === '0.3' && data.tariff?.id === sk0.tariff.id && data.tariff?.version === sk0.tariff.version
        && Array.isArray(data.files) && data.files.every((f) => typeof f.path === 'string' && /^[0-9a-f]{64}$/.test(f.sha256));
      if (!ok) fail(file, b, 'the manifest does not match the skeleton (id, version) or a file has no 64-digit sha256');
      continue;
    }
    // case, input, bench: run against the last good tariff
    const ctx = last ?? skeleton;
    if (!ctx) { fail(file, b, 'no tariff above this example'); continue; }
    const t = loadTariff(clone(ctx));
    try {
      if (b.kind === 'case') {
        const res = runCases(t, { oqf: '0.3', cases: [data] });
        if (show && b.error) console.log(`${file.split('/').pop()}:${b.line}\n  ${JSON.stringify(res.results[0].differences)}`);
        if (b.error) {
          if (res.failed === 0) fail(file, b, 'the case was expected to fail but passes');
          else if (!JSON.stringify(res.results[0]).includes(b.error)) fail(file, b, `the failure does not contain "${b.error}": ${JSON.stringify(res.results[0])}`);
        } else if (res.failed) fail(file, b, `case fails: ${JSON.stringify(res.results[0].differences ?? res.results[0].error)}`);
      } else if (b.kind === 'input') {
        evaluate(t, data);
      } else {
        const table = parseBenchTable(b.text, t);
        const res = runBench(t, table.cases, {});
        if (table.errors.length || res.failed) fail(file, b, `bench fails: ${table.errors.join(' | ')} ${JSON.stringify(res.rows.filter((r) => !r.ok))}`);
      }
    } catch (e) {
      fail(file, b, `error: ${e.message}`);
    }
  }
  summary.push({ file, blocks });
}

// The commands of the work loop, run for real on a package made from the skeleton and its first case.
{
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { spawnSync } = await import('node:child_process');
  const blocks = summary[0].blocks;
  const sk = JSON.parse(blocks.find((b) => b.kind === 'skeleton').text);
  const firstCase = JSON.parse(blocks.find((b) => b.kind === 'case' && !b.error).text);
  const bench = blocks.find((b) => b.kind === 'bench');
  const dir = mkdtempSync(join(tmpdir(), 'ai-brief-'));
  const pkg = join(dir, 'my-tariff');
  mkdirSync(join(pkg, 'conformance'), { recursive: true });
  writeFileSync(join(pkg, 'tariff.json'), JSON.stringify(sk, null, 2));
  writeFileSync(join(pkg, 'conformance', 'cases.json'), JSON.stringify({ oqf: '0.3', cases: [firstCase] }, null, 2));
  writeFileSync(join(dir, 'input.json'), JSON.stringify(firstCase.input));
  writeFileSync(join(dir, 'prices.csv'), bench.text);
  const run = (cmd, args) => {
    const r = spawnSync('node', [join(here, '..', '..', '..', 'tools', 'reader', cmd), ...args], { encoding: 'utf8' });
    return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
  };
  const steps = [
    ['../../agent-kit/tools/make_manifest.mjs', [pkg], /oqf 0\.3/],
    ['bin/oqf.js', ['validate', pkg], /^valid/m],
    ['bin/oqf.js', ['eval', pkg, join(dir, 'input.json')], /"unitTotal": "155.00"/],
    ['bin/oqf.js', ['test', pkg], /1 passed, 0 failed/],
    ['bin/oqf.js', ['bench', pkg, join(dir, 'prices.csv')], /BENCH: PASS/],
    ['bin/oqf.js', ['verdict', pkg], /VERDICT: SUCCESS/],
  ];
  checked++;
  for (const [cmd, args, expect] of steps) {
    const r = run(cmd, args);
    if (r.code !== 0 || (expect && !expect.test(r.out))) {
      failed++;
      console.error(`FAIL loop: ${cmd} ${args[0]} -> exit ${r.code}\n${r.out}`);
    }
  }
  rmSync(dir, { recursive: true, force: true });
}

// A translation of the brief (when present beside it) carries exactly the same examples as the English one (same kinds, same code).
const [en, translated] = summary.map((s) => s.blocks);
const same = (a, b) => a.kind === b.kind && a.lang === b.lang && a.text === b.text && a.error === b.error && a.warning === b.warning;
if (translated) {
  if (en.length !== translated.length) {
    failed++;
    console.error(`FAIL the English brief has ${en.length} examples, the translation ${translated.length}`);
  } else {
    en.forEach((b, i) => {
      if (!same(b, translated[i])) {
        failed++;
        console.error(`FAIL example ${i + 1}: the translation differs from the English brief (lines ${b.line} and ${translated[i].line})`);
      }
    });
  }
}

console.log(`${checked} examples checked (${en.length} per file), ${failed} problem(s)`);
process.exit(failed ? 1 : 0);

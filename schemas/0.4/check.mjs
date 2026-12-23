// Checks the OpenQuote Format 0.4 schemas: strict compilation, official examples, spec examples, the JSON blocks of Part 4, and wrong documents.
// Run: node check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const spec = path.join(here, '..', '..');   // repository root: examples/ is there
const require = createRequire(import.meta.url);

// ajv v8 (draft 2020-12) is the only tool this check needs. It is found in this order:
// the path in the environment variable OQF_AJV (the folder of an installed ajv package), then a normal `require('ajv')`.
let Ajv2020;
try {
  Ajv2020 = process.env.OQF_AJV
    ? require(path.join(process.env.OQF_AJV, 'dist', '2020.js'))
    : require('ajv/dist/2020.js');
} catch {
  console.error('ajv v8 not found: run `npm install ajv` here, or set OQF_AJV to the folder of an installed ajv package');
  process.exit(2);
}

const ID = 'https://openquoteformat.github.io/spec/schemas/0.4/';
const names = ['tariff', 'result', 'priced-result', 'cases', 'conditions', 'agreement', 'manifest', 'order', 'acknowledgement', 'translation', 'print-manifest', 'print-settings', 'functions', 'factory-manifest', 'factory-mapping', 'factory-table', 'factory-design', 'factory-plan', 'factory-script-output', 'edition', 'dealer-settings'];
const ajv = new Ajv2020({ strict: true, allowUnionTypes: true, allErrors: false });
const schemas = {};
for (const n of names) {
  schemas[n] = JSON.parse(fs.readFileSync(path.join(here, `${n}.schema.json`), 'utf8'));
  ajv.addSchema(schemas[n]);
}

let failures = 0;
let okCount = 0;
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };

// ---- a. strict compilation
console.log('a. strict compilation');
const validators = {};
for (const n of names) {
  try { validators[n] = ajv.getSchema(ID + `${n}.schema.json`); if (!validators[n]) throw new Error('not found'); console.log(`  ok   ${n}.schema.json`); okCount++; }
  catch (e) { fail(`${n}: ${e.message}`); }
}
const sub = (file, def) => ajv.getSchema(`${ID}${file}.schema.json#/$defs/${def}`);

const check = (label, validate, data, expectValid) => {
  if (!validate) { fail(`${label}: no validator`); return; }
  const ok = validate(data);
  if (ok === expectValid) { okCount++; console.log(`  ok   ${label}`); }
  else fail(`${label}: expected ${expectValid ? 'valid' : 'invalid'}` + (ok ? '' : ` -> ${JSON.stringify(validate.errors?.[0])}`));
};
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(spec, p), 'utf8'));

// ---- b. official examples
console.log('b. official examples');
for (const ex of ['roller-shutter', 'pergola', 'bicycle', 'window', 'entrance-door', 'kitchen-cabinet', 'bathroom-vanity', 'office-bench', 'fitted-wardrobe', 'car']) {
  check(`${ex}/tariff.json`, validators.tariff, readJson(`examples/${ex}/tariff.json`), true);
  check(`${ex}/cases.json`, validators.cases, readJson(`examples/${ex}/cases.json`), true);
}
// the two showcase packages: tariff, cases (in conformance/), manifest and catalogues
for (const ex of ['showcase']) {
  check(`${ex}/tariff.json`, validators.tariff, readJson(`examples/${ex}/tariff.json`), true);
  check(`${ex}/conformance/cases.json`, validators.cases, readJson(`examples/${ex}/conformance/cases.json`), true);
  check(`${ex}/manifest.json`, validators.manifest, readJson(`examples/${ex}/manifest.json`), true);
}

// ---- b1. the tariffs and the case files of the conformance suite
console.log('b1. conformance suite');
for (const dir of fs.readdirSync(path.join(spec, 'conformance/0.1/valid')).sort()) {
  const rel = `conformance/0.1/valid/${dir}`;
  if (fs.existsSync(path.join(spec, rel, 'tariff.json'))) check(`${rel}/tariff.json`, validators.tariff, readJson(`${rel}/tariff.json`), true);
  for (const f of ['cases.json', 'conformance/cases.json']) if (fs.existsSync(path.join(spec, rel, f))) check(`${rel}/${f}`, validators.cases, readJson(`${rel}/${f}`), true);
}

// ---- b2. orders (specification, Part 2)
console.log('b2. orders');
{
  const order = readJson('examples/pergola/order.json');
  check('pergola/order.json', validators.order, order, true);
  const ack = { oqf: '0.1',
    acknowledgement: { order: 'D-2026-00417', supplierOrder: 'AR-88412', date: '2026-11-13', status: 'accepted', plannedDelivery: '2026-12-10', comment: '' },
    supplier: { id: 'demo' }, dealer: { id: 'FR-80-0042' }, tariff: { id: 'demo_outdoor', version: '2026.1' },
    items: [{ line: 1, status: 'accepted' }] };
  check('Part 2 section 5 acknowledgement', validators.acknowledgement, ack, true);
  const copy = (x) => JSON.parse(JSON.stringify(x));
  let w = copy(order); delete w.items; check('wrong: order without items', validators.order, w, false);
  w = copy(order); w.items[0].line = 0; check('wrong: order line 0', validators.order, w, false);
  w = copy(order); w.tariff.sha256 = 'ABC'; check('wrong: order sha256 not 64 hex', validators.order, w, false);
  w = copy(order); w.delivery.address.country = 'France'; check('wrong: country not a 2-letter code', validators.order, w, false);
  w = copy(order); delete w.dealer.name; check('wrong: dealer without name', validators.order, w, false);
  w = copy(ack); w.acknowledgement.status = 'ok'; check('wrong: acknowledgement status', validators.acknowledgement, w, false);
  w = copy(ack); delete w.acknowledgement.supplierOrder; check('wrong: accepted without supplierOrder', validators.acknowledgement, w, false);
  w = copy(ack); w.items[0].status = 'changed'; check('wrong: changed item without result', validators.acknowledgement, w, false);
  w = copy(ack); w.items[0].status = 'rejected'; check('wrong: rejected item without message', validators.acknowledgement, w, false);
}

// ---- b2a. baskets (specification, Part 1, section 9.9): the document members, a result, a case, an order
console.log('b2a. baskets');
{
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const rel = 'conformance/0.1/valid/basket-lines';
  const tariff = readJson(`${rel}/tariff.json`);
  const cases = readJson(`${rel}/cases.json`);
  check('basket tariff', validators.tariff, tariff, true);
  check('basket cases', validators.cases, cases, true);
  let w = copy(tariff); w.basketLines[0].kind = 'eco'; check('wrong: basket line of kind eco', validators.tariff, w, false);
  w = copy(tariff); w.basketLines[0].scheme = 'X-1'; check('wrong: basket line with a scheme', validators.tariff, w, false);
  w = copy(tariff); w.basketLines[0].markets = { only: ['FR'] }; check('wrong: basket line with markets', validators.tariff, w, false);
  w = copy(tariff); delete w.basketRules[0].when; check('wrong: basket rule without when', validators.tariff, w, false);
  w = copy(tariff); w.basketRules[0].combination = { of: ['a', 'b'], forbidden: [[1, 2]] }; check('wrong: basket rule with a combination', validators.tariff, w, false);
  w = copy(cases); w.cases[0].input.items = 'x'; check('wrong: basket input with items not an array', validators.cases, w, false);
  w = copy(cases); w.cases[0].expect.itemsTotal = 5; check('wrong: basket expect with a number total', validators.cases, w, false);
  w = copy(cases); w.cases[0].expect.surprise = 1; check('wrong: basket expect with an unknown member', validators.cases, w, false);
  const result = { oqf: '0.1', tariff: { id: 'basket_demo', version: '1' }, status: 'ok', items: [], messages: [], lines: [], itemsTotal: '0.00', total: '0.00' };
  check('basket result', sub('result', 'basketResult'), result, true);
  w = copy(result); delete w.total; check('wrong: basket result without total', sub('result', 'basketResult'), w, false);
  w = copy(result); w.lines = [{ id: 'f', kind: 'eco', amount: '1.00' }]; check('wrong: basket result line of kind eco', sub('result', 'basketResult'), w, false);
  const order = readJson('examples/pergola/order.json');
  order.order.market = 'FR';
  order.basket = { lines: [{ id: 'carriage', kind: 'fee', amount: '45.00', discountCode: 'std', visibility: 'customer' }], itemsTotal: '300.00', total: '345.00' };
  check('order with a basket and a market', validators.order, order, true);
  w = copy(order); delete w.basket.total; check('wrong: order basket without total', validators.order, w, false);
}

// ---- b2b. supplier agreements (specification, Part 1, section 13.1): the examples, and wrong documents
console.log('b2b. supplier agreements');
const AGREEMENT_FILES = fs.readdirSync(path.join(spec, 'examples/supplier-agreements/agreements')).sort().map((f) => `examples/supplier-agreements/agreements/${f}`);
{
  const copy = (x) => JSON.parse(JSON.stringify(x));
  for (const rel of AGREEMENT_FILES) check(rel, validators.agreement, readJson(rel), true);
  check('supplier-agreements/tariff.json', validators.tariff, readJson('examples/supplier-agreements/tariff.json'), true);
  check('supplier-agreements/conditions.json', validators.conditions, readJson('examples/supplier-agreements/conditions.json'), true);
  check('supplier-agreements/cases.json', validators.cases, readJson('examples/supplier-agreements/cases.json'), true);
  const a = readJson('examples/supplier-agreements/agreements/be-autumn-2026.json');
  let w = copy(a); delete w.supplier; check('wrong: agreement without supplier', validators.agreement, w, false);
  w = copy(a); w.advantages = []; check('wrong: agreement without advantage', validators.agreement, w, false);
  w = copy(a); w.advantages[0].effect = { discount: [5], waive: true }; check('wrong: advantage with two effects', validators.agreement, w, false);
  w = copy(a); w.advantages[0].effect = {}; check('wrong: advantage without effect', validators.agreement, w, false);
  w = copy(a); w.activation = { mode: 'code' }; check('wrong: code activation without codeSha256', validators.agreement, w, false);
  w = copy(a); w.activation = { mode: 'automatic', codeSha256: 'a'.repeat(64) }; check('wrong: codeSha256 outside the mode code', validators.agreement, w, false);
  w = copy(a); w.advantages[0].combine = { mode: 'best' }; check('wrong: best without group', validators.agreement, w, false);
  w = copy(a); w.advantages[0].target = { property: 'color' }; w.advantages[0].target.value = 'x'; w.advantages[0].target = { value: 'x' }; check('wrong: target value without property', validators.agreement, w, false);
  w = copy(a); w.advantages[0].target = { all: true, range: 'screens' }; check('wrong: target all with another member', validators.agreement, w, false);
  w = copy(a); w.advantages[0].target = { kind: 'eco' }; check('wrong: target of kind eco', validators.agreement, w, false);
  w = copy(a); w.advantages[0].visibility = 'everyone'; check('wrong: visibility value', validators.agreement, w, false);
  w = copy(a); w.for = { markets: ['UK'] }; w.for.markets = ['be']; check('wrong: market in lower case', validators.agreement, w, false);
  w = copy(a); w.advantages[0].surprise = 1; check('wrong: unknown advantage member', validators.agreement, w, false);
  w = copy(a); w['x-note'] = 'ok'; check('extension member of an agreement', validators.agreement, w, true);
  const order = readJson('examples/pergola/order.json');
  order.agreements = [{ id: 'be-autumn-2026', version: '1', codes: ['AUTOMNE26'] }];
  order.purchaseTotal = '555.04';
  check('order with agreements and a purchase total', validators.order, order, true);
  w = copy(order); w.agreements = []; check('wrong: order with an empty list of agreements', validators.order, w, false);
  w = copy(order); w.purchaseTotal = 555.04; check('wrong: order purchase total as a number', validators.order, w, false);
}

// ---- b3. grids with several axes, combination rules (specification, Part 1, sections 7.1 and 10.1)
console.log('b3. grids and combinations');
{
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const base = readJson('examples/roller-shutter/tariff.json');
  let d = copy(base);
  d.tables.g3 = { type: 'grid',
    axes: [{ id: 'op', type: 'text', values: ['strap', 'radio'] }, { id: 'h', values: [1000, 2000] }, { id: 'w', values: [800, 1200], lookup: 'ceil' }],
    values: [[['100.00', '110.00'], ['130.00', '140.00']], [['200.00', '210.00'], ['230.00', null]]] };
  d.blocks.vr_common.rules.push({ id: 'combo', effect: 'forbid', message: 'no', combination: { of: ['slat_color', 'operation'], forbidden: [['oak', 'solar'], ['grey', null]] } });
  check('three-axis grid with a text axis, combination rule', validators.tariff, d, true);
  let w = copy(d); w.tables.g3.axes[0].lookup = 'ceil'; check('wrong: text axis with lookup ceil', validators.tariff, w, false);
  w = copy(d); w.tables.g3.axes[0].values = ['strap', 'strap']; check('wrong: text axis with twice the same value', validators.tariff, w, false);
  w = copy(d); w.tables.g3.axes[1].type = 'date'; check('wrong: axis type date', validators.tariff, w, false);
  w = copy(d); w.tables.g3.axes = []; check('wrong: grid with no axis', validators.tariff, w, false);
  w = copy(d); w.blocks.vr_common.rules.at(-1).when = 'true'; check('wrong: rule with when and combination', validators.tariff, w, false);
  w = copy(d); delete w.blocks.vr_common.rules.at(-1).combination; check('wrong: rule with neither when nor combination', validators.tariff, w, false);
  w = copy(d); w.blocks.vr_common.rules.at(-1).combination.allowed = []; check('wrong: combination with allowed and forbidden', validators.tariff, w, false);
  w = copy(d); w.blocks.vr_common.rules.at(-1).combination.of = ['slat_color']; check('wrong: combination of one property', validators.tariff, w, false);
}

// ---- c. examples of the text (completed where the text uses "..." or empty stubs)
console.log('c. examples of the text');
const sec3 = {
  oqf: '0.1',
  tariff: { id: 'acme_outdoor', version: '2026.2', label: 'ACME Outdoor 2026', validFrom: '2026-03-01', validTo: '2027-02-28',
    currency: 'EUR', defaultLanguage: 'en', languages: ['en', 'de'], rounding: { step: '0.01', mode: 'half-up' }, defaultDiscountCode: 'std' },
  supplier: { id: 'acme', name: 'ACME Outdoor' },
  discountCodes: [{ id: 'std', label: 'Standard' }],
  ranges: [{ id: 'pergolas', label: 'Pergolas', products: ['bioclim_px'] }],
  products: { bioclim_px: {} }, blocks: {}, tables: {},
};
check('section 3 root document (empty product kept, as in the text)', validators.tariff, sec3, true);
const clone = (o) => JSON.parse(JSON.stringify(o));
const rs = readJson('examples/roller-shutter/tariff.json');
const mutT = (fn) => { const d = clone(sec3); fn(d); return d; };
const prodWith = (p) => mutT((d) => { d.products = { p }; });
const propDoc = (p) => prodWith({ properties: [p] });
const sec4 = {
  label: { en: { simple: 'Roller shutter for an existing window', technical: 'Renovation roller shutter alu 37' } }, profile: 'roller_shutter', use: ['vr_common'],
  constants: { max_width: 3100, colors: ['white', 'grey'] }, discountCode: 'vr',
  groups: [{ id: 'operation', label: 'Operation' }], properties: [], computed: [], components: [], rules: [], lines: [],
  orderCode: 'VR-{width}x{height}', visual: {},
};
check('section 4 product (empty arrays, as in the text)', sub('tariff', 'product'), sec4, true);
check('section 4 block (no label/profile/orderCode/visual)', sub('tariff', 'block'), { use: ['a'], constants: { x: 1 }, discountCode: 'vr', groups: [], properties: [], computed: [], components: [], rules: [], lines: [] }, true);
check('section 4.3 computed', sub('tariff', 'computed'), { id: 'area', expr: 'width * height / 1000000', label: 'Area', semantic: 'dimension.area' }, true);
// the extension of the draft: descriptions, range tree, measures, eco-contribution per scheme, tax category, visual descriptor
check('section 2.6 description: a text', sub('tariff', 'description'), 'A text', true);
check('section 2.6 description: a text per language', sub('tariff', 'description'), { en: 'Plain', fr: 'Simple', 'pt-BR': 'Simples' }, true);
check('section 2.6 description: variants (text, language text, false, null)', sub('tariff', 'description'),
  { default: 'General', simple: { en: 'For the customer', de: 'Für den Kunden' }, detailed: 'Trade', factory: false, supplier: null, my_variant: 'x' }, true);
check('section 3 range tree with display', sub('tariff', 'range'), { id: 'a', label: 'A', display: 'grid', description: { default: 'D', simple: 'S' }, ranges: [{ id: 'b', label: 'B', display: 'list', products: ['p'] }] }, true);
check('section 6.1 measures', sub('tariff', 'measures'), { weight: { unit: 'KGM', value: 'area * 12 + 7.5', label: 'Weight' }, area: { unit: 'MTK', value: 'width * height / 1000000' } }, true);
check('section 9.7 eco line', sub('tariff', 'line'), { id: 'eco', kind: 'eco', scheme: 'FR-REP-PMCB', taxCategory: 'reduced', price: { rate: '0.018', quantity: 'measure.weight', unit: 'KGM' } }, true);
check('section 12.1 visual', sub('tariff', 'visual'), { type: 'window/casement/2-leaf', supplier: 'acme', model: 'x1', leaves: 'leaves', frame: { depth: 70 } }, true);
check('section 14 expect with eco and measures', sub('cases', 'expect'), { eco: [{ scheme: 'FR-DEEE', unitAmount: '0.50', total: '1.00' }], measures: [{ id: 'weight', unit: 'KGM', value: 12.5, total: 25 }] }, true);
// performances (section 4.5) and certifications (section 4.6)
check('section 4.5 performances (unit code, unit text, text value, standard)', sub('tariff', 'performances'), { uw: { label: 'Uw', unitText: 'W/(m²·K)', standard: 'EN ISO 10077-1', value: 'grid(uw_by_size, glazing, width)' }, acoustic: { unit: '2N', value: "match glazing { 'double' => 32; else => 40 }" }, aev: { value: "'A*4 E*7B V*A2'", description: { default: 'Class' } }, lit: { value: 1.3 } }, true);
check('section 4.6 certification of a product (with when, logo, level, validity)', sub('tariff', 'certification'), { id: 'acotherm', scheme: 'ACOTHERM', label: { en: 'Acotherm' }, reference: 'EN 14351-1', level: 'Th11 AC1', validTo: '2027-12-31', media: [{ path: 'media/a.svg', role: 'icon' }], url: 'https://example.com', when: "glazing == 'triple'" }, true);
check('section 4.6 certification of the supplier (static)', validators.tariff, mutT((d) => { d.supplier.certifications = [{ id: 'iso', scheme: 'ISO-9001', reference: 'ISO 9001:2015' }]; d.ranges = [{ id: 'r', label: 'R', certifications: [{ id: 'q', scheme: 'QUALICOAT' }] }]; }), true);
check('product and block with performances and certifications', validators.tariff, mutT((d) => { d.blocks = { b: { performances: { a: { value: '1' } }, certifications: [{ id: 'ce', scheme: 'CE' }] } }; d.products = { p: { performances: { b: { value: "'x'" } }, certifications: [{ id: 'nf', scheme: 'NF', when: 'true' }] } }; }), true);
check('section 14 expect with performances and certifications', sub('cases', 'expect'), { performances: [{ id: 'uw', value: 1.3, unitText: 'W/(m²·K)', standard: 'EN ISO 10077-1' }, { id: 'rc', value: 'RC2' }, { id: 'u', value: null, unit: '2N' }], certifications: [{ id: 'ce', scheme: 'CE', label: 'CE', reference: 'EN 1', level: 'x', validTo: '2027-12-31' }] }, true);
check('section 5 property', sub('tariff', 'property'), {
  id: 'operation', type: 'choice', label: 'Operation', group: 'operation', semantic: 'operation', stage: 'quote', required: true,
  visibleWhen: 'true', discountCode: 'motor',
  default: [{ when: 'width > 2000', value: 'radio' }, { first: true }],
  values: [{ id: 'strap', label: 'Sangle', allowedWhen: 'width <= 2000' },
    { id: 'radio', label: 'Radio motor', code: 'MR', semantic: 'operation.motor.radio', data: { torque: 20 }, price: '129.00' }],
}, true);
check('section 5.2 valuesFrom', sub('tariff', 'valuesFrom'),
  { table: 'fabrics', id: 'ref', label: 'name', code: 'ref', where: 'row.collection == collection', price: 'row.surcharge' }, true);
check('section 6 component', sub('tariff', 'component'), {
  id: 'left_screen', label: 'Left side screen', semantic: 'side.left', accepts: ['screen_zip'], min: 0, max: 1,
  bind: { width: { expr: 'projection - 120', locked: true }, frame_color: { expr: 'structure_color' } },
}, true);
check('section 7.1 grid', sub('tariff', 'table'), {
  type: 'grid',
  axes: [{ id: 'height', values: [1000, 1500, 2000], lookup: 'ceil' }, { id: 'width', values: [800, 1200, 1600], lookup: 'ceil' }],
  values: [['120.00', '150.00', '185.00'], ['140.00', '176.00', '214.00'], ['163.00', '204.00', null]],
}, true);
check('section 7.2 rows', sub('tariff', 'table'), {
  type: 'rows', columns: [{ id: 'ref', type: 'text' }, { id: 'torque', type: 'number' }], key: 'ref', rows: [['m10', 10], ['m20', 20]],
}, true);
check('section 8.7 JSON expression tree (all forms)', sub('tariff', 'expression'), {
  if: [{ op: 'and', args: [{ op: '>', args: [{ ref: ['width'] }, { lit: 2000 }] }, { op: 'in', args: [{ ref: ['color'] }, { list: [{ lit: 'a' }, { lit: 'b' }] }] }] },
    { call: 'lookup', args: [{ name: 'motors' }, { ref: ['operation', 'ref'] }, { name: 'torque' }] },
    { match: { ref: ['kind'] }, arms: [{ when: ['x', 'y'], then: { lit: 1 } }], else: { op: '-', args: [{ range: [{ lit: 1 }, { lit: 2 }] }] } }],
}, true);
for (const [label, price] of [
  ['9.2 unit amount (text)', '129.00'], ['9.2 amount', { amount: 'width * 2', minAmount: '10' }],
  ['9.2 rate', { rate: '38', quantity: 'area', unit: 'MTK', quantityStep: '0.5', minQuantity: '1' }],
  ['9.2 percent previous', { percent: '8', of: 'previous' }], ['9.2 percent base', { percent: 8, of: 'base' }],
  ['9.2 percent line ids', { percent: '8', of: ['base', 'eco'] }], ['9.2 grid', { grid: 'alu37_base', at: ['height', 'width'] }],
]) check('price form ' + label, sub('tariff', 'price'), price, true);
check('section 11.1 input', sub('cases', 'input'), {
  product: 'bioclim_px', stage: 'quote', language: 'en', quantity: 1, values: { width: 4500, lighting: 'led' },
  components: { left_screen: [{ product: 'screen_zip', values: { fabric: 's5_grey' } }] },
}, true);
const inst = { product: 'screen_zip', stage: 'quote', quantity: 1, status: 'ok', properties: [], components: [], messages: [], lines: [], unitTotal: '1620.00', total: '1620.00', ignored: [], rejected: [] };
const sec12 = {
  oqf: '0.1', tariff: { id: 'acme_outdoor', version: '2026.2' }, product: 'bioclim_px', stage: 'quote', quantity: 1, status: 'ok',
  properties: [{ id: 'width', visible: true, value: 4500, origin: 'input' }, { id: 'lighting', visible: true, value: 'led', origin: 'input', allowed: ['none', 'led'] }],
  components: [{ id: 'left_screen', instances: [inst] }],
  messages: [{ code: 'rule', rule: 'max_area', severity: 'error', on: 'width', text: '…' }],
  lines: [{ id: 'base', kind: 'base', label: '…', amount: '9140.00', discountCode: 'pergola', visibility: 'customer' }],
  unitTotal: '9630.00', total: '9630.00', orderCode: 'PX-4500x3500', visual: {}, ignored: [], rejected: [],
};
check('section 12 result (instance "…" completed minimally)', validators.result, sec12, true);
const sec13 = {
  oqf: '0.1', supplier: 'acme', validFrom: '2026-03-01', validTo: '2026-12-31',
  codes: { pergola: { discounts: ['38.5', '5'], coefficient: '2.2' }, '*': { discounts: [], coefficient: '2' } },
};
check('section 13 conditions', validators.conditions, sec13, true);
const sec14case = {
  id: 'led-4500', description: 'LED lighting on a 4.5 m pergola',
  input: { product: 'bioclim_px', values: { width: 4500, lighting: 'led' } },
  expect: {
    status: 'ok', unitTotal: '9630.00',
    properties: { lighting: { value: 'led', visible: true, allowed: ['none', 'led'] } },
    lines: [{ id: 'base', amount: '9140.00', discountCode: 'pergola' }],
    messages: [{ code: 'rule', rule: 'max_area' }],
    components: { left_screen: [{ status: 'ok', unitTotal: '1620.00' }] },
  },
};
check('section 14 case (wrapped in a conformance file)', validators.cases, { oqf: '0.1', cases: [sec14case] }, true);
const manifest = { oqf: '0.1', tariff: { id: 'acme_outdoor', version: '2026.2' }, files: [{ path: 'tariff/a.json', sha256: 'a'.repeat(64) }] };
check('section 1.1 manifest (synthetic)', validators.manifest, manifest, true);
check('section 1.2 included file', sub('tariff', 'includedFile'), { products: { p: {} }, blocks: {}, tables: {}, ranges: [{ id: 'r', label: 'R' }], discountCodes: [{ id: 'std' }] }, true);
check('supplier with optional members and media', validators.tariff, mutT((d) => { d.supplier = { id: 'acme', name: 'ACME', address: 'a', phone: 'p', email: 'e', website: 'w', media: [{ path: 'media/logo.png', role: 'icon', label: 'Logo' }] }; }), true);
check('built-in message without text, rule message with showOnQuote', validators.result, { ...sec12, messages: [{ code: 'required', severity: 'error', on: 'width' }, { code: 'rule', rule: 'r', severity: 'info', text: 't', showOnQuote: true }] }, true);
check('snake_case function name in JSON form', validators.tariff, prodWith({ computed: [{ id: 'c', expr: { call: 'if_null', args: [{ ref: ['width'] }, { lit: 0 }] } }] }), true);
check('extension member x- is permitted (product)', sub('tariff', 'product'), { 'x-vendor': { any: 1 }, lines: [] }, true);
check('extension member x- is permitted (root)', validators.tariff, { ...sec3, 'x-note': 'hello' }, true);
// the review of 11 November 2026: x- everywhere (Part 0, section 4.4)
for (const [label, price] of [
  ['amount', { amount: '1', 'x-a': 1 }], ['rate', { rate: '1', quantity: '2', 'x-a': 1 }],
  ['percent', { percent: '1', of: 'base', 'x-a': 1 }], ['grid', { grid: 'g', at: ['1'], 'x-a': 1 }],
]) check(`extension member x- is permitted (price form ${label})`, sub('tariff', 'price'), price, true);
for (const [label, node] of [
  ['lit', { lit: 1, 'x-a': 1 }], ['ref', { ref: ['a'], 'x-a': 1 }], ['op', { op: '+', args: [{ lit: 1 }, { lit: 2 }], 'x-a': 1 }],
  ['range', { range: [{ lit: 1 }, { lit: 2 }], 'x-a': 1 }], ['list', { list: [], 'x-a': 1 }], ['if', { if: [{ lit: true }, { lit: 1 }, { lit: 2 }], 'x-a': 1 }],
  ['match', { match: { ref: ['a'] }, arms: [{ when: [1], then: { lit: 1 }, 'x-a': 1 }], 'x-a': 1 }],
  ['call', { call: 'min', args: [{ name: 'g', 'x-a': 1 }], 'x-a': 1 }],
]) check(`extension member x- is permitted (expression node ${label})`, sub('tariff', 'expression'), node, true);
check('extension member x- is permitted (table axis, rows column, combination, candidate)', validators.tariff, mutT((d) => {
  d.tables = { g: { type: 'grid', 'x-a': 1, axes: [{ id: 'a', values: [1], 'x-a': 1 }], values: ['1'] }, r: { type: 'rows', 'x-a': 1, key: 'k', columns: [{ id: 'k', type: 'text', 'x-a': 1 }], rows: [] } };
  d.products = { p: { rules: [{ id: 'r', effect: 'info', message: 'm', combination: { of: ['a', 'b'], forbidden: [], 'x-a': 1 } }],
    properties: [{ id: 'a', type: 'choice', values: [{ id: 'x' }], default: { first: true, 'x-a': 1 } }] } };
}), true);
check('extension member x- is permitted (acknowledgement difference)', validators.acknowledgement, { oqf: '0.1',
  acknowledgement: { order: 'D-1', supplierOrder: 'A-1', date: '2026-11-13', status: 'accepted-with-changes' },
  supplier: { id: 'demo' }, dealer: { id: 'd' }, tariff: { id: 't', version: '1' },
  items: [{ line: 1, status: 'changed', message: 'm', result: { oqf: '0.1', tariff: { id: 't', version: '1' }, product: 'p', stage: 'order', quantity: 1, status: 'ok', properties: [], components: [], messages: [], lines: [], unitTotal: '0.00', total: '0.00', ignored: [], rejected: [] },
    differences: [{ path: 'lines.base.amount', ordered: '1.00', acknowledged: '2.00', 'x-a': 1 }] }] }, true);
check('input: an instance without product (the first of accepts), a quantity as a decimal string', sub('cases', 'input'), { product: 'p', quantity: '2.5', components: { c: [{ values: {} }, { product: 'k', quantity: 0.001 }] } }, true);
check('expect with ignored', sub('cases', 'expect'), { ignored: ['zzz', 'components.c[1]'] }, true);
check('price forms with a level, percent of lower', sub('tariff', 'price'), { percent: '10', of: 'lower', level: 1 }, true);
check('price amount with a level', sub('tariff', 'price'), { amount: '1.00', level: 9 }, true);
check('text axis holding null once', sub('tariff', 'gridAxis'), { id: 'op', type: 'text', values: ['a', null, 'b'] }, true);
check('input: null as a value of a property (empty on purpose)', sub('cases', 'input'), { product: 'p', values: { a: null } }, true);
check('price on request', sub('tariff', 'price'), { onRequest: true }, true);
check('price on request with an extension', sub('tariff', 'price'), { onRequest: true, 'x-note': 'ask' }, true);
for (const code of ['dimension.width', 'final-slat', 'installation.built-in', 'opening.tilt-and-turn', 'up-and-over', 'a.1b']) check(`semantic code ${code}`, sub('tariff', 'semanticCode'), code, true);
check('result message price-on-request', validators.result, { ...sec12, status: 'blocked', unitTotal: null, total: null, messages: [{ code: 'price-on-request', severity: 'error', on: 'fit' }] }, true);
check('price on request', sub('tariff', 'price'), { onRequest: true }, true) ;
check('price with the text of its unavailable message', sub('tariff', 'price'), { amount: 'w', unavailable: { de: 'Size not available' } }, true);
check('component with positions', sub('tariff', 'component'), { id: 'store', accepts: ['screen'], positions: ['l1', 'l2', 'w1'] }, true);
check('rule with the effect request', sub('tariff', 'rule'), { id: 'ask', when: 'true', effect: 'request', message: 'Ask the supplier.' }, true);
check('net on a line, a property and a value', validators.tariff, prodWith({ lines: [{ id: 'l', net: true, price: '1' }], properties: [{ id: 'c', type: 'choice', net: true, values: [{ id: 'a', net: false }] }] }), true);
check('result with the status on-request, a request message, a net line, a component with positions', validators.result, { ...sec12, status: 'on-request', unitTotal: null, total: null,
  messages: [{ code: 'price-on-request', severity: 'request', on: 'x' }], lines: [{ ...sec12.lines[0], net: true }],
  components: [{ id: 'store_l1', of: 'store', position: 'l1', instances: [] }] }, true);
check('component with an assembly', sub('tariff', 'component'), { id: 'shutter', accepts: ['rs'], assembly: 'integrated' }, true);
check('component with the assembly supplied and positions', sub('tariff', 'component'), { id: 'store', accepts: ['screen'], positions: ['l1', 'l2'], assembly: 'supplied' }, true);
check('result with the assembly of a component, also of an instance', validators.result, { ...sec12, components: [{ id: 'shutter', assembly: 'integrated', instances: [{ ...inst, components: [{ id: 'x', assembly: 'supplied', instances: [] }] }] }] }, true);
check('expect with the assembly of components', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: { product: 'p' }, expect: { assembly: { shutter: 'integrated', leg: null } } }] }, true);
check('expect with the status on-request and net', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: { product: 'p' }, expect: { status: 'on-request', lines: [{ id: 'x', net: true }], messages: [{ severity: 'request' }] } }] }, true);
check('price: a JSON boolean is a literal (section 5)', sub('tariff', 'price'), true, true);
for (const tag of ['de', 'en-GB', 'zh-Hant-TW', 'nl-BE']) check(`language tag ${tag}`, sub('tariff', 'languageTag'), tag, true);
check('extension member x- is permitted (case expect)', validators.cases, { oqf: '0.1', cases: [{ ...sec14case, 'x-n': 1 }] }, true);

check('section 12 result with eco and measures', validators.result, { ...sec12, eco: [{ scheme: 'FR-DEEE', taxCategory: 'standard', unitAmount: '0.50', total: '1.00' }, { scheme: 'FR-X', unitAmount: null, total: null }],
  measures: [{ id: 'weight', unit: 'KGM', value: 12.5, total: '25.00000000000001' }, { id: 'area', unit: 'MTK', value: null, total: null }],
  lines: [{ id: 'eco', kind: 'eco', amount: '0.50', discountCode: 'std', visibility: 'customer', scheme: 'FR-DEEE', taxCategory: 'standard' }] }, true);
check('section 12 result with performances and certifications', validators.result, { ...sec12, performances: [{ id: 'uw', value: 1.3, unitText: 'W/(m²·K)', standard: 'EN ISO 10077-1' }, { id: 'aev', value: 'A*4 E*7B V*A2' }, { id: 'rc', value: null }, { id: 'rw', value: '40.5', unit: '2N' }],
  certifications: [{ id: 'ce', scheme: 'CE', label: 'CE marking', reference: 'EN 14351-1', level: 'x', validTo: '2027-12-31' }],
  components: [{ id: 'left_screen', instances: [{ ...inst, performances: [{ id: 'uw', value: 1.1 }], certifications: [{ id: 'nf', scheme: 'NF' }] }] }] }, true);

// ---- c2. languages, translations, markets (specification, Part 1, sections 2.7, 2.8, 3)
console.log('c2. languages, translations, markets');
for (const rel of ['examples/window/translations/fr-BE.json', 'examples/window/translations/nl-BE.json', ...['showcase'].flatMap((x) => fs.readdirSync(path.join(spec, 'examples', x, 'translations')).map((f) => `examples/${x}/translations/${f}`)), ...fs.readdirSync(path.join(spec, 'conformance/0.1/valid')).flatMap((x) => { const dir = path.join(spec, 'conformance/0.1/valid', x, 'translations'); return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => `conformance/0.1/valid/${x}/translations/${f}`) : []; })]) {
  check(rel, validators.translation, readJson(rel), true);
}
for (const tag of ['fr', 'fr-BE', 'nl-BE', 'de-CH', 'fr-CA', 'zh-Hant-TW', 'fil']) check(`language tag ${tag}`, sub('tariff', 'languageTag'), tag, true);
for (const tag of ['fr_BE', 'FR-be', 'Fr', 'fr-be', 'fr-419', 'fr-BEL', 'f', 'french', 'x-private', 'de-1996', 'sl-rozaj-biske', 'fr-']) check(`wrong language tag ${tag}`, sub('tariff', 'languageTag'), tag, false);
for (const c of ['BE', 'GB', 'FR', 'CH']) check(`country code ${c}`, sub('tariff', 'countryCode'), c, true);
for (const c of ['be', 'BEL', '056', '419', 'B', 'Be']) check(`wrong country code ${c}`, sub('tariff', 'countryCode'), c, false);
check('market restrictions: only, except, mode, message', sub('tariff', 'marketRestriction'), { only: ['FR', 'BE'], mode: 'hide', message: { en: 'Not sold here.', 'fr-BE': 'Pas vendu ici.' } }, true);
check('market restriction with except', sub('tariff', 'marketRestriction'), { except: ['CH'] }, true);
check('tariff header with languages, translations, markets', validators.tariff, mutT((d) => { Object.assign(d.tariff, { languages: ['en', 'fr-BE'], translations: { 'fr-BE': 'translations/fr-BE.json' }, markets: ['FR', 'BE'], defaultMarket: 'FR', marketMode: 'block' }); }), true);
check('input with a language and a market', sub('cases', 'input'), { product: 'p', language: 'nl-BE', market: 'BE' }, true);
check('input without market (null)', sub('cases', 'input'), { product: 'p', market: null }, true);
check('translation catalogue with review', validators.translation, { oqf: '0.1', language: 'it', review: 'machine', messages: { 'products.p.label': 'Tenda' } }, true);

// ---- c3. the print module (specification, Part 3): manifests, settings, the function catalogue, the modules member
console.log('c3. print module');
const sha = 'a'.repeat(64);
const printManifest = {
  print: '0.2', id: 'demo-print', name: { en: 'Demo', fr: 'Démo' }, version: '1.0.0', defaultLocale: 'en', locales: ['en', 'fr'],
  target: { tariff: 'roller_shutter', versions: '>=2026.1 <2027' },
  page: { size: 'A4', orientation: 'portrait', margin: '15mm', formats: ['A4', 'A3-landscape'], named: { grid: 'A3-landscape' } },
  models: [
    { id: 'price-list', label: { en: 'Price list', fr: 'Liste de prix' }, pattern: 'price-list', scopes: ['tariff', 'range'], default: true, path: 'models/price-list/', template: 'main.liquid' },
    { id: 'sheet', label: 'Product sheet', path: 'models/sheet/', pages: ['pages/sheet.md'], page: { size: 'A5' }, rights: ['tariff.read'] },
  ],
  rights: ['tariff.read', 'price.compute'],
  libs: [{ id: 'liquidjs', role: 'template-engine', version: '10.31.0', license: 'MIT', path: 'libs/liquid.min.js', sha256: sha }],
};
const printSettings = {
  id: 'classic', extends: 'models/base/settings.json', css: ['style.css'], theme: { '--oqf-font': 'Georgia, serif', '--oqf-police': 'serif' },
  swatches: { white: '#f1f0ea' }, show: { cover: true, notes: false }, layout: { thumbnails: 'cards' }, paper: 'A4-portrait',
  footer: { left: 'Prices excl. VAT', right: '{pagination}' }, logo: 'images/logo.svg',
  images: { rules: [{ product: 'vr_alu37', file: 'media/window.svg' }, { value: 'vr_alu37.operation.radio', file: 'media/box.svg' }] },
  defaultInput: { vr_alu37: { width: 1200, height: 1500 } }, format: { thousands: ',', euroSpace: ' ' },
};
check('print manifest', validators['print-manifest'], printManifest, true);
check('print settings', validators['print-settings'], printSettings, true);
check('media index', sub('print-settings', 'mediaIndex'), { images: [{ id: 'window-front', file: 'media/window.svg', category: 'product-photo', product: 'vr_alu37', words: ['window'] }] }, true);
check('package manifest with modules', validators.manifest, { oqf: '0.2', tariff: { id: 'a', version: '1' }, modules: ['print'], files: [{ path: 'print/manifest.json', sha256: sha }] }, true);
check('rule P4: tariff root with x-print-model is refused by the schema (the reader checks `print`, not x-print)', validators.tariff, { ...readJson('examples/roller-shutter/tariff.json'), 'x-print-model': {} }, false);
check('functions.json', validators.functions, readJson('print/0.4/functions.json'), true);
{
  const fns = readJson('print/0.4/functions.json').functions;
  const names = fns.map((f) => `${f.kind}:${f.name}`);
  if (new Set(names).size === names.length) { okCount++; console.log('  ok   functions: names unique by kind'); } else fail('functions: a name is repeated for one kind');
}

// ---- c4. the factory module (specification, Part 4): the JSON blocks of the text, the schemas, wrong documents
console.log('c4. factory module');
{
  const copy = (x) => JSON.parse(JSON.stringify(x));
  // the print manifest accepts the two versions, the package manifest the three, and `modules` may hold factory
  check('print manifest 0.3', validators['print-manifest'], { ...printManifest, print: '0.3' }, true);
  check('package manifest 0.3 with print and factory', validators.manifest, { oqf: '0.3', tariff: { id: 'a', version: '1' }, modules: ['print', 'factory'], files: [{ path: 'factory/manifest.json', sha256: sha }] }, true);
  check('wrong: package manifest oqf 0.5', validators.manifest, { oqf: '0.5', tariff: { id: 'a', version: '1' }, files: [] }, false);
  check('order of 0.3', validators.order, { ...readJson('examples/pergola/order.json'), oqf: '0.3' }, true);
  check('tariff of 0.3', validators.tariff, { ...readJson('examples/roller-shutter/tariff.json'), oqf: '0.3' }, true);
  // the catalogue holds the five functions of the category factory, each with its French alias
  {
    const fns = readJson('print/0.4/functions.json').functions.filter((f) => f.category === 'factory');
    const want = { slot: 'zone', tick: 'coche', pick: 'choix', rows: 'lignes', codes: 'codes' };
    const got = Object.fromEntries(fns.map((f) => [f.name, f.aliases.fr]));
    if (JSON.stringify(got) === JSON.stringify(want)) { okCount++; console.log('  ok   the five functions of the category factory and their French aliases'); }
    else fail(`factory functions: ${JSON.stringify(got)}`);
    check('wrong: function of an unknown category', validators.functions, { ...readJson('print/0.4/functions.json'), functions: [{ ...fns[0], category: 'shop' }] }, false);
  }

  // The JSON blocks of the text of Part 4 (English and French): each is written right after
  //   <!-- check: KIND [name="..."] -->
  // KIND says which schema checks it; `none reason="..."` marks a fragment that is not validated. A json block with no comment fails.
  const P4 = ['spec/0.4/en/part-4-factory.md', 'spec/0.4/fr/part-4-factory.fr.md'];
  const blocksOf = (rel) => {
    const lines = fs.readFileSync(path.join(spec, rel), 'utf8').split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      if (!/^```json\s*$/.test(lines[i])) continue;
      const m = /^<!--\s*check:\s*([\w-]+)\s*(.*?)\s*-->\s*$/.exec(lines[i - 1] ?? '');
      const body = [];
      let j = i + 1;
      while (j < lines.length && !/^```\s*$/.test(lines[j])) body.push(lines[j++]);
      out.push({ line: i + 1, kind: m?.[1], attrs: m?.[2] ?? '', text: body.join('\n') });
      i = j;
    }
    return out;
  };
  const kinds = {
    'package-manifest': [validators.manifest], manifest: [validators['factory-manifest']], form: [sub('factory-manifest', 'form')],
    scripts: [sub('factory-manifest', 'script'), true], mapping: [validators['factory-mapping']], table: [validators['factory-table']],
    design: [validators['factory-design']], plan: [validators['factory-plan']], 'form-plan': [sub('factory-plan', 'formPlan')],
    cell: [sub('factory-plan', 'cell')], 'script-output': [validators['factory-script-output']], op: [sub('factory-script-output', 'op')],
  };
  const named = {};   // the valid documents of the English text, by `kind` and `kind:name`
  for (const rel of P4) {
    let n = 0, skipped = 0;
    for (const b of blocksOf(rel)) {
      const where = `${rel.split('/').pop()}:${b.line}`;
      if (!b.kind) { fail(`${where}: a json block with no check comment`); continue; }
      if (b.kind === 'none') {
        if (!/reason="[^"]+"/.test(b.attrs)) fail(`${where}: a block marked none needs a reason`);
        skipped++; continue;
      }
      if (!kinds[b.kind]) { fail(`${where}: unknown check kind ${b.kind}`); continue; }
      let doc;
      try { doc = JSON.parse(b.text); } catch (e) { fail(`${where}: not JSON (${e.message})`); continue; }
      const [validate, each] = kinds[b.kind];
      for (const d of (each ? doc : [doc])) check(`${where} ${b.kind}`, validate, d, true);
      n++;
      const name = /name="([^"]+)"/.exec(b.attrs)?.[1];
      if (rel === P4[0]) { named[b.kind] ??= doc; if (name) named[`${b.kind}:${name}`] = doc; }
    }
    console.log(`  (${rel}: ${n} blocks validated, ${skipped} marked none)`);
  }

  // The examples of the text are one package: check that they agree with each other.
  {
    const man = named['manifest:full'], reno = named['mapping:window-reno'], door = named['mapping:door-sheet'], plan = named.plan;
    const designs = { 'window-reno': named['design:window-reno'], 'door-sheet': named['design:door-sheet'] };
    const problems = [];
    const tableIds = new Set(man.tables.map((t) => t.id));
    for (const [mp, id] of [[reno, 'window-reno'], [door, 'door-sheet']]) {
      if (!man.forms.some((f) => f.id === id)) problems.push(`the manifest has no form ${id}`);
      for (const [sid, s] of Object.entries(mp.slots)) if (s.from.table && !tableIds.has(s.from.table)) problems.push(`${id}.${sid}: table ${s.from.table} is not in the manifest`);
      for (const kind of ['columns', 'body', 'header', 'footer']) for (const blk of designs[id]?.[kind] ?? []) {
        for (const sid of [blk.slot, blk.pick, ...(blk.ticks ?? []).map((t) => t.slot)].filter(Boolean)) if (!mp.slots[sid]) problems.push(`design of ${id}: unknown slot ${sid}`);
      }
      for (const lg of designs[id].legend ?? []) if (!tableIds.has(lg.codes)) problems.push(`design of ${id}: legend of an unknown table ${lg.codes}`);
    }
    for (const fp of plan.forms) {
      const mf = man.forms.find((f) => f.id === fp.form);
      if (!mf) { problems.push(`plan: form ${fp.form} is not in the manifest`); continue; }
      if (mf.layout !== fp.layout) problems.push(`plan: layout of ${fp.form}`);
      const mp = { 'window-reno': reno, 'door-sheet': door }[fp.form];
      for (const sh of fp.sheets) for (const e of sh.entries) for (const sid of Object.keys(e.cells)) {
        if (mp && !mp.slots[sid]) problems.push(`plan: ${fp.form} has a cell for the unknown slot ${sid}`);
        if (!fp.slots[sid]) problems.push(`plan: ${fp.form} has a cell ${sid} with no slot in its catalogue`);
      }
    }
    const nCells = plan.forms.reduce((n, f) => n + Object.keys(f.common).length + f.sheets.reduce((m, sh) => m + Object.keys(sh.totals ?? {}).length + sh.entries.reduce((k, e) => k + Object.keys(e.cells).length, 0), 0), 0);
    if (plan.summary.cells !== nCells) problems.push(`plan: summary.cells is ${plan.summary.cells}, the plan has ${nCells} cells`);
    const todo = plan.forms.reduce((n, f) => n + f.sheets.reduce((m, sh) => m + sh.entries.reduce((k, e) => k + Object.values(e.cells).filter((c) => c.state === 'todo').length, 0), 0), 0);
    if (plan.summary.todo !== todo || plan.todo.length !== todo) problems.push(`plan: ${todo} todo cells, summary ${plan.summary.todo}, list ${plan.todo.length}`);
    if (plan.summary.forms !== plan.forms.length || plan.summary.sheets !== plan.forms.reduce((n, f) => n + f.sheets.length, 0)) problems.push('plan: summary.forms or summary.sheets');
    if (problems.length) problems.forEach((p) => fail(`Part 4 examples disagree: ${p}`));
    else { okCount++; console.log('  ok   the examples of Part 4 agree with each other (manifest, mappings, tables, designs, plan, counts)'); }
  }

  // ---- wrong documents, by schema (each: the text example altered in one way)
  const M = named['manifest:full'], MP = named['mapping:window-reno'], T = named['table:glass_code'], D = named['design:window-reno'], DS = named['design:door-sheet'], PL = named.plan, SO = named['script-output:fill'];
  const alter = (doc, fn) => { const c = copy(doc); fn(c); return c; };
  const wrong = (label, validate, doc) => check('wrong: ' + label, validate, doc, false);
  const vm = validators['factory-manifest'], vp = validators['factory-mapping'], vt = validators['factory-table'], vd = validators['factory-design'], vl = validators['factory-plan'], vs = validators['factory-script-output'];

  // factory-manifest
  wrong('manifest, form with template and design', vm, alter(M, (m) => { m.forms[2].design = 'design.json'; }));
  wrong('manifest, form with neither template nor design', vm, alter(M, (m) => { delete m.forms[0].design; }));
  wrong('manifest, form with serves and follows', vm, alter(M, (m) => { m.forms[2].serves = { products: ['x'] }; }));
  wrong('manifest, form with neither serves nor follows', vm, alter(M, (m) => { delete m.forms[1].serves; }));
  wrong('manifest, table form without perPage', vm, alter(M, (m) => { delete m.forms[0].entries.perPage; }));
  wrong('manifest, sheet form with perPage', vm, alter(M, (m) => { m.forms[1].entries.perPage = 12; }));
  wrong('manifest, serves without products or ranges', vm, alter(M, (m) => { m.forms[1].serves = { level: 'item' }; }));
  wrong('manifest, unknown entries mode', vm, alter(M, (m) => { m.forms[0].entries.mode = 'group'; }));
  wrong('manifest, reserved member send', vm, alter(M, (m) => { m.send = { to: 'supplier' }; }));
  wrong('manifest, reserved member writers', vm, alter(M, (m) => { m.writers = []; }));
  wrong('manifest, reserved member group on a form', vm, alter(M, (m) => { m.forms[0].group = 'a'; }));
  wrong('manifest, reserved script role item', vm, alter(M, (m) => { m.scripts = [{ id: 'one', role: 'item', path: 'scripts/a.js' }]; }));
  wrong('manifest, form script without form', vm, alter(M, (m) => { m.scripts = [{ id: 'one', role: 'form', path: 'scripts/a.js' }]; }));
  wrong('manifest, dispatcher with a form', vm, alter(M, (m) => { m.scripts = [{ id: 'one', role: 'dispatcher', form: 'door-sheet', path: 'scripts/a.js' }]; }));
  wrong('manifest, network right', vm, alter(M, (m) => { m.rights = ['network.fetch']; }));
  wrong('manifest, price right (rule F10)', vm, alter(M, (m) => { m.rights = ['price.compute']; }));
  wrong('manifest, no forms', vm, alter(M, (m) => { m.forms = []; }));
  wrong('manifest, wrong version', vm, alter(M, (m) => { m.factory = '0.2'; }));
  wrong('manifest, path with .. (rule F2)', vm, alter(M, (m) => { m.forms[0].mapping = '../mapping.json'; }));
  wrong('manifest, design by URL (rule F2)', vm, alter(M, (m) => { m.forms[0].design = 'https://example.org/design.json'; }));
  wrong('manifest, table by URL (rule F2)', vm, alter(M, (m) => { m.tables[0].path = '//cdn.example.org/t.json'; }));
  wrong('manifest, library without hash', vm, alter(M, (m) => { m.libs = [{ id: 'l', role: 'script', version: '1', license: 'MIT', path: 'libs/l.js' }]; }));
  wrong('manifest, library by URL (rule F2)', vm, alter(M, (m) => { m.libs = [{ id: 'l', role: 'script', version: '1', license: 'MIT', path: 'https://example.org/l.js', sha256: sha }]; }));
  wrong('manifest, form id with two underscores', vm, alter(M, (m) => { m.forms[0].id = 'window__reno'; }));
  wrong('manifest, formats in the paper of a form', vm, alter(M, (m) => { m.page.formats = ['A4']; }));
  wrong('manifest, unknown member', vm, alter(M, (m) => { m.network = true; }));
  check('manifest, extension member x-unserved', vm, alter(M, (m) => { m['x-unserved'] = ['win_pvc_new_1v']; }), true);

  // factory-mapping
  wrong('mapping, slot with two sources', vp, alter(MP, (m) => { m.slots.mark.from = { item: 'mark', const: 'x' }; }));
  wrong('mapping, slot without source', vp, alter(MP, (m) => { delete m.slots.mark.from; }));
  wrong('mapping, unknown source', vp, alter(MP, (m) => { m.slots.mark.from = { network: 'x' }; }));
  wrong('mapping, unknown scope', vp, alter(MP, (m) => { m.slots.mark.scope = 'page'; }));
  wrong('mapping, unknown type', vp, alter(MP, (m) => { m.slots.mark.type = 'date'; }));
  wrong('mapping, total slot with an item source', vp, alter(MP, (m) => { m.slots.qty_total.from = { item: 'quantity' }; }));
  wrong('mapping, entry slot with a sum source', vp, alter(MP, (m) => { m.slots.qty.from = { sum: 'width' }; }));
  wrong('mapping, check source with a text type', vp, alter(MP, (m) => { m.slots.mark.from = { check: "colour == 'special'" }; }));
  wrong('mapping, order slot reading a value', vp, alter(MP, (m) => { m.slots.customer.from = { value: 'width' }; }));
  wrong('mapping, slot id with an upper case letter', vp, alter(MP, (m) => { m.slots.Mark = m.slots.mark; delete m.slots.mark; }));
  wrong('mapping, slot id with two underscores', vp, alter(MP, (m) => { m.slots.a__b = m.slots.mark; }));
  wrong('mapping, unknown onMiss', vp, alter(MP, (m) => { m.slots.glass.onMiss = 'ignore'; }));
  wrong('mapping, unknown merge', vp, alter(MP, (m) => { m.slots.mark.merge = 'concat'; }));
  wrong('mapping, table without key', vp, alter(MP, (m) => { delete m.slots.glass.from.key; }));
  wrong('mapping, no slots', vp, alter(MP, (m) => { m.slots = {}; }));
  wrong('mapping, unknown member of a slot', vp, alter(MP, (m) => { m.slots.mark.price = '1'; }));
  // Part 4 section 4.2: the order paths are a closed list (no amount reaches a form)
  for (const path of ['purchaseTotal', 'basket.total', 'items.result.total', 'agreements', 'order', 'tariff.sha256', 'dealer.margin', 'order.x-a.b', 'tariff.x-note']) {
    wrong(`mapping, order source ${path} (rule F10)`, vp, alter(MP, (m) => { m.slots.customer.from = { order: path }; }));
  }
  for (const path of ['order.id', 'dealer.contact.email', 'delivery.address.lines', 'order.x-site-code', 'delivery.x-floor', 'tariff.version']) {
    check(`mapping, order source ${path}`, vp, alter(MP, (m) => { m.slots.customer.from = { order: path }; }), true);
  }
  // a slot of type check has a check source and no other
  wrong('mapping, check slot with a value source', vp, alter(MP, (m) => { m.slots.mark = { scope: 'entry', type: 'check', from: { value: 'width' } }; }));
  wrong('mapping, check slot with a todo source', vp, alter(MP, (m) => { m.slots.mark = { scope: 'entry', type: 'check', from: { todo: 'to tick' } }; }));
  wrong('mapping, check slot with a table source', vp, alter(MP, (m) => { m.slots.mark = { scope: 'entry', type: 'check', from: { table: 'glass_code', key: 'glass' } }; }));
  check('mapping, check slot with a check source', vp, alter(MP, (m) => { m.slots.mark = { scope: 'entry', type: 'check', from: { check: "colour == 'special'" } }; }), true);

  // factory-table
  wrong('table, key as a text (the Part 1 form)', vt, alter(T, (t) => { t.key = 'glass'; }));
  wrong('table, not a rows table', vt, alter(T, (t) => { t.type = 'grid'; }));
  wrong('table, unknown lookup', vt, alter(named['table:ranges'], (t) => { t.columns[0].lookup = 'round'; }));
  wrong('table, without rows', vt, alter(T, (t) => { delete t.rows; }));
  wrong('table, cell that is an object', vt, alter(T, (t) => { t.rows[0][1] = { code: 'D1' }; }));
  wrong('table, without id', vt, alter(T, (t) => { delete t.id; }));
  wrong('table, lookup ceil on a text column', vt, alter(named['table:ranges'], (t) => { t.columns[0].type = 'text'; }));
  check('table, key cell * and composite key', vt, named['table:composite'], true);

  // factory-design
  wrong('design, columns and body together', vd, alter(D, (d) => { d.body = [{ text: 'x' }]; }));
  wrong('design, neither columns nor body', vd, alter(D, (d) => { delete d.columns; }));
  wrong('design, column without width', vd, alter(D, (d) => { delete d.columns[0].w; }));
  wrong('design, column of width 0', vd, alter(D, (d) => { d.columns[0].w = 0; }));
  wrong('design, vertical that is not a boolean', vd, alter(D, (d) => { d.columns[1].vertical = 'yes'; }));
  wrong('design, the old orientation member', vd, alter(D, (d) => { d.columns[1].orientation = 'vertical'; }));
  wrong('design, block with two kinds', vd, alter(D, (d) => { d.header[0][0].text = 'x'; }));
  wrong('design, pick without values', vd, alter(DS, (d) => { delete d.body[1][0].values; }));
  wrong('design, pictogram by URL', vd, alter(DS, (d) => { d.body[1][0].values[0].image = 'https://example.org/a.svg'; }));
  wrong('design, wrong version', vd, alter(D, (d) => { d.design = '0.2'; }));
  wrong('design, render block without a height', vd, alter(DS, (d) => { delete d.body[3].h; }));
  wrong('design, empty row of blocks', vd, alter(DS, (d) => { d.body[0] = []; }));
  wrong('design, rowHeight on a sheet form', vd, alter(DS, (d) => { d.rowHeight = 6; }));
  wrong('design, groups on a sheet form', vd, alter(DS, (d) => { d.groups = [{ title: 'x', from: 'a', to: 'b' }]; }));
  wrong('design, group without to', vd, alter(D, (d) => { delete d.groups[0].to; }));
  wrong('design, row height of 0', vd, alter(D, (d) => { d.rowHeight = 0; }));
  wrong('design, font size of 2 pt', vd, alter(D, (d) => { d.style.fontSize = 2; }));
  wrong('design, unknown member of style', vd, alter(D, (d) => { d.style.font = 'x'; }));
  wrong('design, legend of 0 columns', vd, alter(D, (d) => { d.legend[0].columns = 0; }));
  wrong('design, block width as text', vd, alter(D, (d) => { d.header[0][0].w = '90mm'; }));
  check('design, a column of a choice slot with values', vd, alter(D, (d) => { d.columns[4].values = [{ value: 'a', label: 'A' }, { value: 'b', image: 'images/b.svg' }]; }), true);
  // the layout rules of section 9.3 that need the paper: a reference check of design-overflow
  {
    const paperMm = { 'A4-portrait': [210, 297], 'A4-landscape': [297, 210], 'A3-landscape': [420, 297] };
    const man = named['manifest:full'];
    const defH = (b) => b.h ?? (b.slot ? 8 : b.text ? 5 : 6);
    const rowsOf = (list = []) => list.map((r) => (Array.isArray(r) ? r : [r]));
    const overflow = (design, perPage, paperToken) => {
      const [pw, ph] = paperMm[paperToken];
      const m = parseFloat(design.paper?.margin ?? '10mm');
      const uw = pw - 2 * m, uh = ph - 2 * m, errors = [];
      const st = design.style ?? {};
      const gap = st.gap ?? 2, fs = st.fontSize ?? 7, lh = fs * (st.lineHeight ?? 1.3) * 0.3528;
      const sections = [];                       // heights of the sections, separated by the gap
      if (design.title) sections.push(st.titleHeight ?? 5);
      const rowsHeight = (list) => { const rs = rowsOf(list); rs.forEach((row) => { if (row.reduce((n, b) => n + (b.w ?? 0), 0) + gap * (row.length - 1) > uw) errors.push(`row wider than ${uw} mm`); }); return rs.map((r) => Math.max(...r.map(defH))).reduce((n, h, i) => n + h + (i ? gap : 0), 0); };
      if (design.header) sections.push(rowsHeight(design.header));
      if (design.body) sections.push(rowsHeight(design.body));
      if (design.columns) {
        if (design.columns.reduce((n, c) => n + c.w, 0) > uw) errors.push('columns wider than the usable width');
        const vertical = design.columns.some((c) => c.vertical);
        sections.push((design.headerHeight ?? ((vertical ? 26 : 7) + (design.columns.some((c) => c.n) ? 4 : 0) + (design.groups ? 5 : 0))) + perPage * (design.rowHeight ?? 6));
      }
      for (const lg of design.legend ?? []) {
        const n = 4;   // the example legends list at most 4 codes: lines are shared over `columns`
        sections.push((lg.title ? lh : 0) + Math.ceil(n / (lg.columns ?? 1)) * lh);
      }
      if (design.footer) sections.push(rowsHeight(design.footer));
      if (design.notes) { const text = design.notes.en ?? ''; const lines = text.split('\n'); sections.push(lines.length * lh); if (lines.some((l) => l.length * fs * 0.3528 * 0.5 > uw)) errors.push('notes line wider than the usable width'); }
      const height = sections.reduce((n, h, i) => n + h + (i ? gap : 0), 0);
      if (height > uh) errors.push(`height ${height.toFixed(1)} mm over ${uh} mm`);
      return errors;
    };
    const perPageOf = (id) => man.forms.find((f) => f.id === id).entries.perPage ?? 0;
    const tokenOf = (id) => { const p = man.forms.find((f) => f.id === id).page ?? man.page; return `${p.size}-${p.orientation ?? 'portrait'}`; };
    for (const [id, dsg] of [['window-reno', D], ['door-sheet', DS]]) {
      const e = overflow(dsg, perPageOf(id), tokenOf(id));
      if (e.length) fail(`design-overflow in the example ${id}: ${e.join('; ')}`); else { okCount++; console.log(`  ok   example ${id} has no design-overflow`); }
    }
    const wide = alter(D, (d) => { d.columns[0].w = 200; });
    if (overflow(wide, 12, 'A4-landscape').length) { okCount++; console.log('  ok   wrong: columns wider than the page give design-overflow'); } else fail('design-overflow not detected for wide columns');
    if (overflow(D, 30, 'A4-landscape').length) { okCount++; console.log('  ok   wrong: 30 lines of 7 mm do not fit the page (design-overflow)'); } else fail('design-overflow not detected for a tall table');
    const row = alter(DS, (d) => { d.body[0][0].w = 250; });
    if (overflow(row, 0, 'A4-portrait').length) { okCount++; console.log('  ok   wrong: a row of blocks wider than the page gives design-overflow'); } else fail('design-overflow not detected for a wide row');
  }
  wrong('design, legend without codes', vd, alter(D, (d) => { d.legend = [{ title: 'x' }]; }));
  wrong('design, unknown scope of a legend', vd, alter(D, (d) => { d.legend[0].scope = 'order'; }));

  // factory-plan
  const firstCell = (p) => p.forms[0].sheets[0].entries[0].cells;
  wrong('plan, unknown kind of origin', vl, alter(PL, (p) => { firstCell(p).mark.origin = { kind: 'network', url: 'x' }; }));
  wrong('plan, origin item without units', vl, alter(PL, (p) => { delete firstCell(p).mark.origin.units; }));
  wrong('plan, filled cell with no value', vl, alter(PL, (p) => { firstCell(p).mark.value = null; }));
  wrong('plan, todo cell without reason', vl, alter(PL, (p) => { delete p.forms[0].sheets[0].entries[1].cells.glass.reason; }));
  wrong('plan, filled cell with a hint', vl, alter(PL, (p) => { firstCell(p).mark.hint = 'x'; }));
  wrong('plan, unknown state', vl, alter(PL, (p) => { firstCell(p).mark.state = 'error'; }));
  wrong('plan, unit path of an array index', vl, alter(PL, (p) => { p.forms[0].units = ['items[0]']; }));
  wrong('plan, paper token with a space', vl, alter(PL, (p) => { p.forms[0].paper = 'A4 landscape'; }));
  wrong('plan, unknown reason of an unserved unit', vl, alter(PL, (p) => { p.unserved = [{ unit: '1', product: 'x', reason: 'blocked' }]; }));
  wrong('plan, without summary', vl, alter(PL, (p) => { delete p.summary; }));
  wrong('plan, member price', vl, alter(PL, (p) => { p.price = '1.00'; }));
  wrong('plan, wrong version', vl, alter(PL, (p) => { p.factory = '0.2'; }));
  wrong('plan, order hash not 64 hex', vl, alter(PL, (p) => { p.order.sha256 = 'ABC'; }));
  wrong('plan, sheet without blank', vl, alter(PL, (p) => { delete p.forms[0].sheets[0].blank; }));
  wrong('plan, unknown reason of a script rejection', vl, alter(PL, (p) => { p.scripts = [{ script: 'a', ops: 1, rejected: [{ op: 0, reason: 'because' }], log: [] }]; }));
  check('plan, script entry with a rejection and a failure', vl, alter(PL, (p) => { p.scripts = [{ script: 'door_fill', ops: 2, rejected: [{ op: 1, reason: 'no-right' }], log: ['x'], failed: 'script-timeout' }]; }), true);

  // factory-script-output
  wrong('script output, unknown operation add-entry', vs, alter(SO, (o) => { o.ops[0].op = 'add-entry'; }));
  wrong('script output, operation without why', vs, alter(SO, (o) => { delete o.ops[0].why; }));
  wrong('script output, set with a number', vs, alter(SO, (o) => { o.ops[0].value = 12; }));
  wrong('script output, set without slot', vs, alter(SO, (o) => { delete o.ops[0].slot; }));
  wrong('script output, todo without hint', vs, alter(SO, (o) => { delete o.ops[1].hint; }));
  wrong('script output, add-form without units', vs, alter(named['script-output:dispatch'], (o) => { delete o.ops[0].units; }));
  wrong('script output, log of 101 lines', vs, alter(SO, (o) => { o.log = Array.from({ length: 101 }, () => 'x'); }));
  wrong('script output, a plan instead of operations', vs, { ...PL });
  wrong('script output, an HTML member', vs, alter(SO, (o) => { o.html = '<p>x</p>'; }));
  wrong('script output, without ops', vs, { log: [] });
}

// ---- d. wrong documents (must be refused)
console.log('d. wrong documents (must be refused)');
const bad = [
  ['identifier with a capital letter (product key)', validators.tariff, mutT((d) => { d.products = { Bioclim: {} }; })],
  ['reserved word as property id (if)', validators.tariff, propDoc({ id: 'if', type: 'boolean' })],
  ['reserved word as table key (row)', validators.tariff, mutT((d) => { d.tables = { row: { type: 'rows', columns: [{ id: 'a', type: 'text' }], rows: [] } }; })],
  ['identifier starting with a digit', validators.tariff, propDoc({ id: '1width', type: 'boolean' })],
  ['identifier longer than 64 characters', validators.tariff, propDoc({ id: 'a'.repeat(65), type: 'boolean' })],
  ['unknown member on a product', validators.tariff, prodWith({ foo: 1 })],
  ['unknown member on the root document', validators.tariff, mutT((d) => { d.extra = 1; })],
  ['choice with values AND valuesFrom', validators.tariff, propDoc({ id: 'c', type: 'choice', values: [{ id: 'a' }], valuesFrom: { table: 't', id: 'ref' } })],
  ['choice with neither values nor valuesFrom', validators.tariff, propDoc({ id: 'c', type: 'choice' })],
  ['presentWhen with max 2', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x'], presentWhen: 'true', max: 2 }] })],
  ['component with empty accepts', validators.tariff, prodWith({ components: [{ id: 'c', accepts: [] }] })],
  ['grid without axes', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', values: [['1.00']] } }; })],
  ['grid with nine axes', validators.tariff, mutT((d) => { const a = { id: 'a', values: [1] }; d.tables = { g: { type: 'grid', axes: [a, a, a, a, a, a, a, a, a], values: [] } }; })],
  ['grid whose cell is a text that is not a number', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', axes: [{ id: 'a', values: [1, 2] }], values: ['1.00', 'abc'] } }; })],
  ['grid cell with a decimal comma', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', axes: [{ id: 'a', values: [1] }], values: ['1,5'] } }; })],
  ['unknown property type (date)', validators.tariff, propDoc({ id: 'd', type: 'date' })],
  ['number-only member on a choice (min)', validators.tariff, propDoc({ id: 'c', type: 'choice', values: [{ id: 'a' }], min: 1 })],
  ['text-only member on a number (maxLength)', validators.tariff, propDoc({ id: 'n', type: 'number', maxLength: 10 })],
  ['"first" default candidate on a number', validators.tariff, propDoc({ id: 'n', type: 'number', default: { first: true } })],
  ['wrong oqf version', validators.tariff, mutT((d) => { d.oqf = '0.5'; })],
  ['missing supplier', validators.tariff, mutT((d) => { delete d.supplier; })],
  ['unknown rounding mode', validators.tariff, mutT((d) => { d.tariff.rounding.mode = 'banker'; })],
  ['rounding step as a float', validators.tariff, mutT((d) => { d.tariff.rounding.step = 0.01; })],
  ['line kind "option" in lines', validators.tariff, prodWith({ lines: [{ id: 'l', kind: 'option', price: '1' }] })],
  ['price form with unknown "of"', validators.tariff, prodWith({ lines: [{ id: 'l', price: { percent: '8', of: 'all' } }] })],
  ['price form mixing amount and rate', validators.tariff, prodWith({ lines: [{ id: 'l', price: { amount: '1', rate: '2', quantity: '1' } }] })],
  ['rows column with unknown type', validators.tariff, mutT((d) => { d.tables = { t: { type: 'rows', columns: [{ id: 'a', type: 'date' }], rows: [] } }; })],
  ['expression tree with unknown operator', validators.tariff, prodWith({ computed: [{ id: 'c', expr: { op: '**', args: [{ lit: 1 }, { lit: 2 }] } }] })],
  ['tariff.version longer than 32 characters', validators.tariff, mutT((d) => { d.tariff.version = 'v'.repeat(33); })],
  ['tariff.id with a space (key)', validators.tariff, mutT((d) => { d.tariff.id = 'acme outdoor'; })],
  ['discount code that is not a key', validators.tariff, mutT((d) => { d.discountCodes = [{ id: '-std' }]; })],
  ['media as a plain string', validators.tariff, propDoc({ id: 'b', type: 'boolean', media: 'media/a.jpg' })],
  ['media role unknown', validators.tariff, propDoc({ id: 'b', type: 'boolean', media: [{ path: 'media/a.jpg', role: 'video' }] })],
  ['camelCase function name in JSON form (isNull)', validators.tariff, prodWith({ computed: [{ id: 'c', expr: { call: 'isNull', args: [{ ref: ['width'] }] } }] })],
  ['rows table without key', validators.tariff, mutT((d) => { d.tables = { t: { type: 'rows', columns: [{ id: 'a', type: 'text' }], rows: [] } }; })],
  ['supplier with unknown member', validators.tariff, mutT((d) => { d.supplier.fax = '1'; })],
  ['result: rule message without text', validators.result, { ...sec12, messages: [{ code: 'rule', rule: 'r', severity: 'error' }] }],
  ['range without label', validators.tariff, mutT((d) => { d.ranges = [{ id: 'r' }]; })],
  ['included file containing "include"', sub('tariff', 'includedFile'), { include: ['tariff/a.json'] }],
  ['extension member without x- prefix', sub('tariff', 'product'), { 'y-vendor': 1 }],
  ['constant that is an object', validators.tariff, prodWith({ constants: { c: { a: 1 } } })],
  ['roller-shutter example with a stray member', validators.tariff, (() => { const d = clone(rs); d.products.vr_alu37.bogus = true; return d; })()],
  ['result: amount as a float', validators.result, { ...sec12, lines: [{ ...sec12.lines[0], amount: 9140.5 }] }],
  ['result: total as a number', validators.result, { ...sec12, total: 9630 }],
  ['result: rule message without "rule"', validators.result, { ...sec12, messages: [{ code: 'rule', severity: 'error', text: 'x' }] }],
  ['result: unknown status', validators.result, { ...sec12, status: 'maybe' }],
  ['result: instance carrying oqf', validators.result, { ...sec12, components: [{ id: 'left_screen', instances: [{ ...inst, oqf: '0.1' }] }] }],
  ['cases: unknown member in expect', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: { product: 'p' }, expect: { tolerance: '0.01' } }] }],
  ['cases: input without product', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: {}, expect: {} }] }],
  ['cases: unitTotal as a float', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: { product: 'p' }, expect: { unitTotal: 12.5 } }] }],
  ['conditions: coefficient as a boolean', validators.conditions, { ...sec13, codes: { '*': { discounts: [], coefficient: true } } }],
  ['conditions: missing codes', validators.conditions, { oqf: '0.1', supplier: 'acme' }],
  ['manifest: sha256 too short', validators.manifest, { ...manifest, files: [{ path: 'a.json', sha256: 'abc' }] }],
  ['manifest: missing files', validators.manifest, { oqf: '0.1', tariff: { id: 'a', version: '1' } }],
  // the review of 11 November 2026: what the reader used to accept and the schemas refuse
  ['language tag fr_FR as defaultLanguage', validators.tariff, mutT((d) => { d.tariff.defaultLanguage = 'fr_FR'; })],
  ['language tag de_DE in languages', validators.tariff, mutT((d) => { d.tariff.languages = ['de', 'de_DE']; })],
  ['empty languages', validators.tariff, mutT((d) => { d.tariff.languages = []; })],
  ['label without any language', validators.tariff, prodWith({ label: {} })],
  ['label with a language tag fr_FR', validators.tariff, prodWith({ label: { fr_FR: 'x' } })],
  ['empty list of default candidates', validators.tariff, propDoc({ id: 'c', type: 'choice', values: [{ id: 'a' }], default: [] })],
  ['supplier website as a number', validators.tariff, mutT((d) => { d.supplier.website = 5; })],
  ['unit mm (not a Recommendation 20 code)', validators.tariff, propDoc({ id: 'n', type: 'number', unit: 'mm' })],
  ['unit of a rate price not a code', validators.tariff, prodWith({ lines: [{ id: 'l', price: { rate: '1', quantity: '2', unit: 'metre' } }] })],
  ['property step as a decimal string', validators.tariff, propDoc({ id: 'n', type: 'number', step: '0.5' })],
  ['property step 0', validators.tariff, propDoc({ id: 'n', type: 'number', step: 0 })],
  ['rounding step as a JSON number', validators.tariff, mutT((d) => { d.tariff.rounding = { step: 0.01 }; })],
  ['number axis with decimal strings', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', axes: [{ id: 'a', values: ['1', '2'] }], values: ['1', '2'] } }; })],
  ['component accepting a product twice', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x', 'x'] }] })],
  ['expression node + with three arguments', validators.tariff, prodWith({ computed: [{ id: 'c', expr: { op: '+', args: [{ lit: 1 }, { lit: 2 }, { lit: 3 }] } }] })],
  ['x- is not allowed in a map of names (products)', validators.tariff, mutT((d) => { d.products = { 'x-a': {} }; })],
  ['x- is not allowed as a data key', validators.tariff, propDoc({ id: 'c', type: 'choice', values: [{ id: 'a', data: { 'x-a': 1 } }] })],
  ['x- is not allowed as a constant name', validators.tariff, prodWith({ constants: { 'x-a': 1 } })],
  ['price on request false', validators.tariff, prodWith({ lines: [{ id: 'l', price: { onRequest: false } }] })],
  ['price on request with an amount', validators.tariff, prodWith({ lines: [{ id: 'l', price: { onRequest: true, amount: '1' } }] })],
  ['semantic code with an underscore', validators.tariff, propDoc({ id: 'n', type: 'number', semantic: 'final_slat' })],
  ['semantic code with a capital', validators.tariff, propDoc({ id: 'n', type: 'number', semantic: 'Final-slat' })],
  ['semantic code starting with a digit', validators.tariff, propDoc({ id: 'n', type: 'number', semantic: '1abc' })],
  ['semantic code longer than 128 characters', validators.tariff, propDoc({ id: 'n', type: 'number', semantic: 'a'.repeat(129) })],
  ['component with an unknown assembly', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x'], assembly: 'glued' }] })],
  ['result component with an unknown assembly', validators.result, { ...sec12, components: [{ id: 'c', assembly: 'glued', instances: [] }] }],
  ['expect with an unknown assembly', validators.cases, { oqf: '0.1', cases: [{ id: 'a', input: { product: 'p' }, expect: { assembly: { c: 'glued' } } }] }],
  ['component with a single position', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x'], positions: ['a'] }] })],
  ['component with the same position twice', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x'], positions: ['a', 'a'] }] })],
  ['position that is not an identifier', validators.tariff, prodWith({ components: [{ id: 'c', accepts: ['x'], positions: ['A', 'b'] }] })],
  ['rule with an unknown effect', validators.tariff, prodWith({ rules: [{ id: 'r', when: 'true', effect: 'ask', message: 'm' }] })],
  ['net as a text', validators.tariff, prodWith({ lines: [{ id: 'l', net: 'yes', price: '1' }] })],
  ['unavailable message on a price on request', validators.tariff, prodWith({ lines: [{ id: 'l', price: { onRequest: true, unavailable: 'x' } }] })],
  ['unavailable message that is a number', validators.tariff, prodWith({ lines: [{ id: 'l', price: { amount: '1', unavailable: 5 } }] })],
  ['result with the status maybe', validators.result, { ...sec12, status: 'maybe' }],
  ['price level 10', validators.tariff, prodWith({ lines: [{ id: 'l', price: { amount: '1', level: 10 } }] })],
  ['price level as a text', validators.tariff, prodWith({ lines: [{ id: 'l', price: { amount: '1', level: '1' } }] })],
  ['percent of an unknown word', validators.tariff, prodWith({ lines: [{ id: 'l', price: { percent: '1', of: 'upper' } }] })],
  ['text axis holding null twice', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', axes: [{ id: 'a', type: 'text', values: [null, null] }], values: ['1', '2'] } }; })],
  ['number axis holding null', validators.tariff, mutT((d) => { d.tables = { g: { type: 'grid', axes: [{ id: 'a', values: [1, null] }], values: ['1', '2'] } }; })],
  ['input: quantity 0', sub('cases', 'input'), { product: 'p', quantity: 0 }],
  ['input: quantity negative', sub('cases', 'input'), { product: 'p', quantity: -1 }],
  ['input: quantity as a boolean', sub('cases', 'input'), { product: 'p', quantity: true }],
  ['input: instance quantity 0', sub('cases', 'input'), { product: 'p', components: { c: [{ quantity: 0 }] } }],
  ['expect: ignored as a text', sub('cases', 'expect'), { ignored: 'zzz' }],
  // the extension of the draft
  ['description: an empty object', validators.tariff, prodWith({ description: {} })],
  ['description: a number', validators.tariff, prodWith({ description: 5 })],
  ['description: variants without default read as a text, and "simple" is no language', validators.tariff, prodWith({ description: { simple: 'x' } })],
  ['description: a variant that is a number', validators.tariff, prodWith({ description: { default: 'x', simple: 5 } })],
  ['description: a variant name that is not an identifier', validators.tariff, prodWith({ description: { default: 'x', 'My-Variant': 'y' } })],
  ['description on a computed value', validators.tariff, prodWith({ computed: [{ id: 'c', expr: '1', description: 'x' }] })],
  ['range display with capitals', validators.tariff, mutT((d) => { d.ranges = [{ id: 'r', label: 'R', display: 'Grid' }]; })],
  ['eco line without scheme', validators.tariff, prodWith({ lines: [{ id: 'l', kind: 'eco', price: '1' }] })],
  ['scheme in lower case', validators.tariff, prodWith({ lines: [{ id: 'l', kind: 'eco', scheme: 'fr-deee', price: '1' }] })],
  ['scheme on a fee line', validators.tariff, prodWith({ lines: [{ id: 'l', kind: 'fee', scheme: 'FR-DEEE', price: '1' }] })],
  ['tax category with a capital', validators.tariff, prodWith({ lines: [{ id: 'l', taxCategory: 'Reduced', price: '1' }] })],
  ['measure without unit', validators.tariff, prodWith({ measures: { w: { value: '1' } } })],
  ['measure with a lower-case unit', validators.tariff, prodWith({ measures: { w: { unit: 'kg', value: '1' } } })],
  ['measure without value', validators.tariff, prodWith({ measures: { w: { unit: 'KGM' } } })],
  ['measure id with a capital', validators.tariff, prodWith({ measures: { Weight: { unit: 'KGM', value: '1' } } })],
  ['visual type with capitals', validators.tariff, prodWith({ visual: { type: 'Pergola/Bio' } })],
  ['visual type that is a number', validators.tariff, prodWith({ visual: { type: 5 } })],
  ['visual supplier that is empty', validators.tariff, prodWith({ visual: { supplier: '' } })],
  ['result: eco entry without scheme', validators.result, { ...sec12, eco: [{ unitAmount: '0.50', total: '1.00' }] }],
  ['result: eco amount as a number', validators.result, { ...sec12, eco: [{ scheme: 'FR-DEEE', unitAmount: 0.5, total: '1.00' }] }],
  ['result: measure without unit', validators.result, { ...sec12, measures: [{ id: 'w', value: 1, total: 1 }] }],
  ['expect: eco with an unknown member', sub('cases', 'expect'), { eco: [{ scheme: 'FR-DEEE', tolerance: '0.01' }] }],
  ['performance without value', validators.tariff, prodWith({ performances: { uw: { unitText: 'x' } } })],
  ['performance with a lower-case unit code', validators.tariff, prodWith({ performances: { uw: { unit: 'db', value: '1' } } })],
  ['performance with an empty unit text', validators.tariff, prodWith({ performances: { uw: { unitText: '', value: '1' } } })],
  ['performance id with a capital', validators.tariff, prodWith({ performances: { Uw: { value: '1' } } })],
  ['performance with an unknown member', validators.tariff, prodWith({ performances: { uw: { value: '1', tolerance: 1 } } })],
  ['performances as an array', validators.tariff, prodWith({ performances: [{ id: 'uw', value: '1' }] })],
  ['certification without scheme', validators.tariff, prodWith({ certifications: [{ id: 'ce' }] })],
  ['certification scheme in lower case', validators.tariff, prodWith({ certifications: [{ id: 'ce', scheme: 'ce' }] })],
  ['certification scheme with an underscore', validators.tariff, prodWith({ certifications: [{ id: 'ce', scheme: 'ISO_9001' }] })],
  ['certification without id', validators.tariff, prodWith({ certifications: [{ scheme: 'CE' }] })],
  ['certification validTo not a date', validators.tariff, prodWith({ certifications: [{ id: 'ce', scheme: 'CE', validTo: '12/2027' }] })],
  ['certification with an unknown member', validators.tariff, prodWith({ certifications: [{ id: 'ce', scheme: 'CE', logo: 'x' }] })],
  ['certification of the supplier with a when', validators.tariff, mutT((d) => { d.supplier.certifications = [{ id: 'iso', scheme: 'ISO-9001', when: 'true' }]; })],
  ['certification of a range with a when', validators.tariff, mutT((d) => { d.ranges = [{ id: 'r', label: 'R', certifications: [{ id: 'q', scheme: 'NF', when: 'true' }] }]; })],
  ['certifications as an object', validators.tariff, prodWith({ certifications: { ce: { scheme: 'CE' } } })],
  ['result: performance without value', validators.result, { ...sec12, performances: [{ id: 'uw' }] }],
  ['result: performance value as a boolean', validators.result, { ...sec12, performances: [{ id: 'uw', value: true }] }],
  ['result: certification without scheme', validators.result, { ...sec12, certifications: [{ id: 'ce' }] }],
  ['result: certification with a when', validators.result, { ...sec12, certifications: [{ id: 'ce', scheme: 'CE', when: 'true' }] }],
  ['expect: performance with an unknown member', sub('cases', 'expect'), { performances: [{ id: 'uw', tolerance: 0.1 }] }],
  ['expect: certification scheme in lower case', sub('cases', 'expect'), { certifications: [{ scheme: 'ce' }] }],
];
bad.push(
  ['tariff: member print at the root (rule P4)', validators.tariff, { ...readJson('examples/roller-shutter/tariff.json'), print: {} }],
  ['manifest: unknown module', validators.manifest, { oqf: '0.2', tariff: { id: 'a', version: '1' }, modules: ['shop'], files: [] }],
  ['manifest: module listed twice', validators.manifest, { oqf: '0.2', tariff: { id: 'a', version: '1' }, modules: ['print', 'print'], files: [] }],
  ['print manifest: no models', validators['print-manifest'], { ...printManifest, models: [] }],
  ['print manifest: model with template and pages', validators['print-manifest'], { ...printManifest, models: [{ ...printManifest.models[0], pages: ['a.md'] }] }],
  ['print manifest: model with neither template nor pages', validators['print-manifest'], { ...printManifest, models: [{ id: 'm', label: 'M', path: 'm/' }] }],
  ['print manifest: model path without a final slash', validators['print-manifest'], { ...printManifest, models: [{ ...printManifest.models[0], path: 'models/price-list' }] }],
  ['print manifest: paper token with a space', validators['print-manifest'], { ...printManifest, page: { formats: ['A4 portrait'] } }],
  ['print manifest: unknown paper size', validators['print-manifest'], { ...printManifest, page: { named: { grid: 'A7' } } }],
  ['print manifest: unknown right', validators['print-manifest'], { ...printManifest, rights: ['network.fetch'] }],
  ['print manifest: library addressed by URL (rule P2)', validators['print-manifest'], { ...printManifest, libs: [{ ...printManifest.libs[0], path: 'https://cdn.example.org/liquid.js' }] }],
  ['print manifest: library path with ..', validators['print-manifest'], { ...printManifest, libs: [{ ...printManifest.libs[0], path: '../liquid.js' }] }],
  ['print manifest: library without hash', validators['print-manifest'], { ...printManifest, libs: [{ id: 'l', role: 'qrcode', version: '1', license: 'MIT', path: 'libs/q.js' }] }],
  ['print manifest: model path absolute', validators['print-manifest'], { ...printManifest, models: [{ ...printManifest.models[0], path: '/models/x/' }] }],
  ['print manifest: model with an unknown right', validators['print-manifest'], { ...printManifest, models: [{ ...printManifest.models[0], rights: ['network.fetch'] }] }],
  ['print manifest: unknown member', validators['print-manifest'], { ...printManifest, network: true }],
  ['print manifest: wrong version', validators['print-manifest'], { ...printManifest, print: '0.1' }],
  ['print settings: theme variable without --', validators['print-settings'], { theme: { color: 'red' } }],
  ['print settings: image by URL (rule P2)', validators['print-settings'], { logo: 'https://example.org/logo.png' }],
  ['print settings: paper token wrong', validators['print-settings'], { paper: 'A4 portrait' }],
  ['print settings: image rule without product or value', validators['print-settings'], { images: { rules: [{ file: 'a.svg' }] } }],
  ['print settings: unknown member', validators['print-settings'], { price: '10' }],
  ['functions: function without example', validators.functions, { ...readJson('print/0.4/functions.json'), functions: [{ ...readJson('print/0.4/functions.json').functions[0], examples: [] }] }],
  ['functions: example with no output', validators.functions, { ...readJson('print/0.4/functions.json'), functions: [{ ...readJson('print/0.4/functions.json').functions[0], examples: [{ id: 'a', title: { en: 'a', fr: 'a' }, package: 'p', template: 't' }] }] }],
  ['functions: no French alias', validators.functions, { ...readJson('print/0.4/functions.json'), functions: [{ ...readJson('print/0.4/functions.json').functions[0], aliases: {} }] }],
  ['tariff.languages with an underscore', validators.tariff, mutT((d) => { d.tariff.languages = ['en', 'fr_BE']; })],
  ['label keyed by a tag in the wrong case', validators.tariff, mutT((d) => { d.tariff.label = { 'FR-be': 'x' }; })],
  ['description keyed by a numeric region', validators.tariff, mutT((d) => { d.products = { p: { description: { 'fr-419': 'x' } } }; })],
  ['tariff.markets with an alpha-3 code', validators.tariff, mutT((d) => { d.tariff.markets = ['FR', 'BEL']; })],
  ['tariff.markets in lower case', validators.tariff, mutT((d) => { d.tariff.markets = ['fr']; })],
  ['tariff.markets empty', validators.tariff, mutT((d) => { d.tariff.markets = []; })],
  ['tariff.translations with a path that leaves the package', validators.tariff, mutT((d) => { d.tariff.translations = { fr: '../fr.json' }; })],
  ['tariff.translations keyed by a wrong tag', validators.tariff, mutT((d) => { d.tariff.translations = { fr_BE: 'translations/fr_BE.json' }; })],
  ['tariff.marketMode unknown', validators.tariff, mutT((d) => { d.tariff.marketMode = 'ignore'; })],
  ['markets restriction with only and except', sub('tariff', 'marketRestriction'), { only: ['FR'], except: ['BE'] }],
  ['markets restriction with neither', sub('tariff', 'marketRestriction'), { mode: 'hide' }],
  ['markets restriction with an empty list', sub('tariff', 'marketRestriction'), { only: [] }],
  ['markets restriction with a wrong code', sub('tariff', 'marketRestriction'), { except: ['EUR'] }],
  ['markets restriction with an unknown mode', sub('tariff', 'marketRestriction'), { only: ['FR'], mode: 'ignore' }],
  ['input with a language written fr_BE', sub('cases', 'input'), { product: 'p', language: 'fr_BE' }],
  ['input with a market in lower case', sub('cases', 'input'), { product: 'p', market: 'be' }],
  ['translation without language', validators.translation, { oqf: '0.1', messages: {} }],
  ['translation with a wrong language', validators.translation, { oqf: '0.1', language: 'fr_BE', messages: {} }],
  ['translation with a message that is not a text', validators.translation, { oqf: '0.1', language: 'fr', messages: { 'products.p.label': 3 } }],
  ['translation key with an index', validators.translation, { oqf: '0.1', language: 'fr', messages: { 'products.p.properties[0].label': 'x' } }],
  ['translation key outside the grammar roots', validators.translation, { oqf: '0.1', language: 'fr', messages: { 'p.label': 'x' } }],
  ['translation with review unknown', validators.translation, { oqf: '0.1', language: 'fr', review: 'yes', messages: {} }],
  ['result with a market in lower case', validators.result, { ...sec12, market: 'be' }]
);
if (bad.length < 15) fail('fewer than 15 wrong documents');
for (const [name, v, d] of bad) check('refused: ' + name, v, d, false);

// ---- e. the reader refuses what the schemas refuse (the validity of a tariff is rules 1 to 11 of Part 1, section 15,
// and the schema is the first of them; the reader writes its structure checks by hand, so they are compared here)
console.log('e. the reference reader refuses the wrong tariffs too');
{
  const { validateTariff, loadTariff } = await import(path.join(here, '..', '..', '..', 'tools', 'reader', 'src', 'index.js'));
  const readerValid = (d) => validateTariff(loadTariff(d)).valid;
  let compared = 0;
  for (const [name, v, d] of bad) {
    if (v !== validators.tariff) continue;
    compared++;
    if (readerValid(d)) fail(`the reader accepts a tariff that the schema refuses: ${name}`);
    else { okCount++; console.log(`  ok   reader refuses: ${name}`); }
  }
  // and the other way round: the tariffs that the schema accepts and that are valid are accepted by both
  for (const rel of ['examples/roller-shutter/tariff.json', 'examples/pergola/tariff.json', 'examples/bicycle/tariff.json', 'examples/window/tariff.json', 'examples/entrance-door/tariff.json', 'examples/showcase/tariff.json', ...fs.readdirSync(path.join(spec, 'conformance/0.1/valid')).filter((x) => fs.existsSync(path.join(spec, 'conformance/0.1/valid', x, 'tariff.json'))).map((x) => `conformance/0.1/valid/${x}/tariff.json`)]) {
    const d = readJson(rel);
    if (validators.tariff(d) && readerValid(path.join(spec, rel))) { okCount++; console.log(`  ok   schema and reader both accept ${rel}`); }
    else fail(`schema and reader disagree on ${rel}`);
  }
  console.log(`  (${compared} wrong tariffs compared)`);
}

// ---- e2. the reader and the schema agree on supplier agreements
console.log('e2. the reference reader and the agreements');
{
  const { validateAgreement, loadTariff } = await import(path.join(here, '..', '..', '..', 'tools', 'reader', 'src', 'index.js'));
  const tariff = loadTariff(path.join(spec, 'examples/supplier-agreements/tariff.json'));
  for (const rel of AGREEMENT_FILES) {
    if (validators.agreement(readJson(rel)) && validateAgreement(readJson(rel), tariff).valid) { okCount++; console.log(`  ok   schema and reader both accept ${rel}`); }
    else fail(`schema and reader disagree on ${rel}`);
  }
  let schemaRefused = 0;
  let readerOnly = 0;
  for (const f of fs.readdirSync(path.join(spec, 'conformance/0.1/invalid-agreements')).sort()) {
    const d = readJson(`conformance/0.1/invalid-agreements/${f}`);
    if (validateAgreement(d, tariff).valid) { fail(`the reader accepts the wrong agreement ${f}`); continue; }
    okCount++;
    if (validators.agreement(d)) readerOnly++; else schemaRefused++;
  }
  console.log(`  (every wrong agreement is refused by the reader: ${schemaRefused} also by the schema, ${readerOnly} by the reader only, as rule 12 needs the tariff or the calendar)`);
}

// ---- e3. the reader and the schema agree on dealer conditions with restrictions (section 13.3, rule 13)
console.log('e3. the reference reader and the dealer conditions');
{
  const { validateConditions, loadTariff, evaluate } = await import(path.join(here, '..', '..', '..', 'tools', 'reader', 'src', 'index.js'));
  const dir = 'conformance/0.1/valid/dealer-restrictions';
  const tariff = loadTariff(path.join(spec, dir, 'tariff.json'));
  const cases = readJson(`${dir}/cases.json`).cases;
  const conditions = cases[0].conditions;
  if (validators.conditions(conditions) && validateConditions(conditions, tariff).valid) { okCount++; console.log('  ok   schema and reader both accept the conditions of dealer-restrictions'); }
  else fail('schema and reader disagree on the conditions of dealer-restrictions');
  // the results with restrictions (members `restrictions` of a property, `restriction` of a message) match the result schema
  for (const c of cases) check(`result of dealer-restrictions/${c.id}`, validators['priced-result'], evaluate(tariff, c.input, { conditions: c.conditions, date: c.context?.date }), true);
  // the layers of conditions (section 13.4): every document of the cases of conditions-layers is accepted by the schema and the reader
  {
    const ldir = 'conformance/0.1/valid/conditions-layers';
    const ltariff = loadTariff(path.join(spec, ldir, 'tariff.json'));
    const docs = new Map();
    for (const c of readJson(`${ldir}/cases.json`).cases) for (const d of [c.conditions].flat()) docs.set(d.id, d);
    for (const [id, d] of docs) {
      if (validators.conditions(d) && validateConditions(d, ltariff).valid) { okCount++; console.log(`  ok   schema and reader both accept the ${d.layer} layer '${id}' of conditions-layers`); }
      else fail(`schema and reader disagree on the layer '${id}' of conditions-layers`);
    }
  }
  let schemaRefused = 0;
  let readerOnly = 0;
  for (const f of fs.readdirSync(path.join(spec, 'conformance/0.1/invalid-conditions')).sort()) {
    const d = readJson(`conformance/0.1/invalid-conditions/${f}`);
    if (validateConditions(d, tariff).valid) { fail(`the reader accepts the wrong conditions ${f}`); continue; }
    okCount++;
    if (validators.conditions(d)) readerOnly++; else schemaRefused++;
  }
  console.log(`  (every wrong conditions document is refused by the reader: ${schemaRefused} also by the schema, ${readerOnly} by the reader only, as rule 13 needs the tariff or the calendar)`);
}

// ---- e. corrections of the draft: the result of an order, the priced result, and the bounds and members of the exchanged documents
console.log('e. priced result, order, acknowledgement, conditions, agreement, manifest');
{
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const alter = (x, fn) => { const y = copy(x); fn(y); return y; };
  const { loadTariff, evaluate, evaluateBasket, applyConditions } = await import(path.join(here, '..', '..', '..', 'tools', 'reader', 'src', 'index.js'));
  const vr = validators.result, vp = validators['priced-result'];

  // a real output of the reader with three layers of conditions, their restrictions and an agreement (as `oqf price`)
  const dir = 'examples/dealer-conditions';
  const tariff = loadTariff(path.join(spec, dir, 'tariff.json'));
  const conditions = ['1-supplier', '2-program', '3-dealer'].map((n) => readJson(`${dir}/conditions/${n}.json`));
  const agreements = [readJson(`${dir}/agreements/spring-2027.json`)];
  const date = '2027-03-15';
  const input = { product: 'pergola', values: { lighting: true } };
  const restricted = evaluate(tariff, input, { conditions, date });
  const priced = applyConditions(tariff, restricted, conditions, { agreements, date });
  const alone = evaluate(tariff, input);
  check('priced result of the three layers', vp, priced, true);
  check('priced result of one document, without trace', vp, applyConditions(tariff, restricted, conditions[0], { date }), true);
  check('result with restrictions only', vp, restricted, true);
  check('result of the tariff alone, as a result', vr, alone, true);
  check('result of the tariff alone, as a priced result', vp, alone, true);
  check('priced result is not a result', vr, priced, false);
  check('result with restrictions is not a result', vr, restricted, false);
  for (const [name, fn] of [['purchase on a line', (r) => { r.lines[0].purchase = '1.00'; }], ['sale on a line', (r) => { r.lines[0].sale = '1.00'; }],
    ['layers on a line', (r) => { r.lines[0].layers = []; }], ['benefits on a line', (r) => { r.lines[0].benefits = []; }],
    ['purchaseTotal', (r) => { r.purchaseTotal = '1.00'; }], ['agreements', (r) => { r.agreements = []; }],
    ['restrictions on a property', (r) => { r.properties[0].restrictions = [{ restriction: 'x', mode: 'warn', by: 'dealer' }]; }],
    ['message restricted', (r) => { r.messages.push({ code: 'restricted', severity: 'warning' }); }]]) {
    check(`wrong: result of a tariff alone with ${name}`, vr, alter(alone, fn), false);
  }
  check('wrong: priced result, unknown member on a line', vp, alter(priced, (r) => { r.lines[0].margin = '1.00'; }), false);
  check('wrong: priced result, purchase as a number', vp, alter(priced, (r) => { r.lines[0].purchase = 1; }), false);
  check('wrong: priced result, saleTotal without the others', vp, alter(alone, (r) => { r.saleTotal = '1.00'; }), false);
  check('wrong: priced result, unknown status of an agreement', vp, alter(priced, (r) => { r.agreements[0].status = 'on'; }), false);
  check('currency in a result', vr, alter(alone, (r) => { r.currency = 'EUR'; }), true);
  check('wrong: currency not an ISO 4217 form', vr, alter(alone, (r) => { r.currency = 'euro'; }), false);
  {
    const bt = loadTariff(path.join(spec, 'conformance/0.1/valid/basket-lines/tariff.json'));
    const bc = readJson('conformance/0.1/valid/basket-lines/cases.json').cases.find((c) => Array.isArray(c.input.items) && c.input.items.length);
    const basket = applyConditions(bt, evaluateBasket(bt, bc.input), { oqf: '0.3', supplier: bt.document.supplier.id, codes: { '*': { discounts: ['10'], coefficient: '2' } } });
    check('priced basket', sub('priced-result', 'basketResult'), basket, true);
    check('wrong: priced basket as a basket of the tariff alone', sub('result', 'basketResult'), basket, false);
  }

  // order and acknowledgement
  const order = readJson('examples/pergola/order.json');
  order.oqf = '0.3';
  order.tariff.contentSha256 = 'a'.repeat(64);
  order.tariff.currency = 'EUR';
  check('order with contentSha256 and currency', validators.order, order, true);
  check('wrong: contentSha256 not 64 hex', validators.order, alter(order, (o) => { o.tariff.contentSha256 = 'abc'; }), false);
  check('wrong: order currency', validators.order, alter(order, (o) => { o.tariff.currency = 'e'; }), false);
  check('wrong: order whose result carries a purchase price', validators.order, alter(order, (o) => { o.items[0].result.lines[0].purchase = '1.00'; }), false);
  check('wrong: order of version 0.5', validators.order, alter(order, (o) => { o.oqf = '0.5'; }), false);
  const ack = { oqf: '0.3',
    acknowledgement: { order: 'D-2026-00417', supplierOrder: 'AR-88412', date: '2026-11-13', status: 'accepted-with-changes' },
    supplier: { id: 'demo' }, dealer: { id: 'FR-80-0042' }, tariff: { id: 'demo_outdoor', version: '2026.1' },
    items: [{ line: 1, status: 'accepted' }],
    basket: { lines: [{ id: 'carriage', kind: 'fee', amount: '60.00', discountCode: 'std', visibility: 'customer' }], itemsTotal: '300.00', total: '360.00' } };
  check('acknowledgement with the basket applied', validators.acknowledgement, ack, true);
  check('wrong: acknowledgement basket without total', validators.acknowledgement, alter(ack, (a) => { delete a.basket.total; }), false);

  // dealer conditions: bounds of a discount and of a coefficient
  const cond = { oqf: '0.3', supplier: 'demo', codes: { '*': { discounts: [0, '100', '38.5'], coefficient: '0.5' } } };
  check('conditions at the bounds', validators.conditions, cond, true);
  for (const [name, fn] of [['discount 150', (c) => { c.codes['*'].discounts = [150]; }], ['discount "100.5"', (c) => { c.codes['*'].discounts = ['100.5']; }],
    ['discount -1', (c) => { c.codes['*'].discounts = ['-1']; }], ['coefficient 0', (c) => { c.codes['*'].coefficient = 0; }],
    ['coefficient "0.00"', (c) => { c.codes['*'].coefficient = '0.00'; }], ['coefficient -2', (c) => { c.codes['*'].coefficient = -2; }]]) {
    check(`wrong: conditions with ${name}`, validators.conditions, alter(cond, fn), false);
  }

  check('agreement with a currency', validators.agreement, { ...agreements[0], currency: 'EUR' }, true);
  check('wrong: agreement currency', validators.agreement, { ...agreements[0], currency: 'Euro' }, false);
  const manifest = { oqf: '0.3', tariff: { id: 'demo', version: '1' }, files: [{ path: 'tariff.json', sha256: 'a'.repeat(64) }] };
  check('manifest 0.3', validators.manifest, manifest, true);
  check('wrong: manifest of version 9.9', validators.manifest, { ...manifest, oqf: '9.9' }, false);

  // the documents of the valid cases of conformance/0.3 match their schemas
  for (const [kind, file, name] of [['orders', 'order.json', 'order'], ['conditions', 'conditions.json', 'conditions'], ['agreements', 'agreement.json', 'agreement'], ['packages', 'package/manifest.json', 'manifest'], ['orders', 'item.json', 'result']]) {
    for (const dir of fs.readdirSync(path.join(spec, 'conformance/0.3', kind, 'valid')).sort()) {
      const rel = `conformance/0.3/${kind}/valid/${dir}/${file}`;
      if (fs.existsSync(path.join(spec, rel))) check(rel, validators[name], file === 'item.json' ? readJson(rel).result : readJson(rel), true);
    }
  }
}

// ---- dealer editions (specification, Part 5): documents, who signs, names, packages given
console.log('dealer editions');
for (const f of ['supplier', 'both', 'white-label']) check(`dealer-edition/${f}.json`, validators['dealer-settings'], readJson(`examples/dealer-edition/${f}.json`), true);
{
  const C = 'conformance/0.4', list = (d) => fs.readdirSync(path.join(spec, d)).sort();
  for (const [kind, name] of [['editions', 'edition'], ['settings', 'dealer-settings']]) for (const state of ['valid', 'refused']) for (const f of list(`${C}/${kind}/${state}`)) {
    check(`${kind}/${state}/${f}`, validators[name], readJson(`${C}/${kind}/${state}/${f}`).document, state === 'valid');
  }
  const expect = (label, ok, got) => { if (ok) { okCount++; console.log(`  ok   ${label}`); } else fail(`${label} -> ${JSON.stringify(got)}`); };
  // Part 5 section 5.1 and 5.3, written here as the text says it
  const sign = ({ tariff, conditions, declaration, company, signature }) => {
    const right = conditions ?? tariff ?? (company && declaration === company ? 'declared' : 'blocked'), without = ['dealer', 'neutral'].includes(signature);
    const applied = right === 'required' ? (without ? signature : 'dealer') : without && !['allowed', 'declared'].includes(right) ? 'both' : signature ?? 'both';
    return { right, signature: applied, warning: signature != null && applied !== signature };
  };
  for (const c of readJson(`${C}/signature.json`).cases) { const got = sign(c); expect('signature: ' + c.name, JSON.stringify(got) === JSON.stringify(c.expect), got); }
  // Part 5 section 4.2: the lookup list of Part 1 section 2.3, over the names of the dealer first
  const shorter = (t) => { const p = t.split('-'); return p.map((_, i) => p.slice(0, p.length - i).join('-')); };
  const lookup = (texts, c) => [...shorter(c.language), ...shorter(c.default), ...c.languages, ...Object.keys(texts).sort()].map((t) => texts[t]).find((t) => t);
  for (const c of readJson(`${C}/names.json`).cases) { const got = lookup(c.names, c) ?? lookup(c.label, c); expect('names: ' + c.name, got === c.expect, got); }
  // Part 5 section 8 and rule E7
  const crypto = require('node:crypto');
  for (const state of ['valid', 'refused']) for (const d of list(`${C}/packages/${state}`)) {
    const root = path.join(spec, C, 'packages', state, d, 'package'), files = fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(root, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/')).filter((f) => f !== 'manifest.json');
    const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')), m = read('manifest.json'), wrong = [];
    if (!validators.manifest(m)) wrong.push('manifest'); const has = files.includes('edition/edition.json'), declared = (m.modules ?? []).includes('edition'); if (has !== declared) wrong.push('module');
    for (const f of files) if (!m.files.some((x) => x.path === f && x.sha256 === crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex'))) wrong.push(f);
    if (has) { const e = read('edition/edition.json'); if (!validators.edition(e)) wrong.push('edition'); if (e.tariff.id !== m.tariff.id) wrong.push('tariff'); if (files.some((f) => /^(conditions(\/|\.json$)|agreements\/)/.test(f))) wrong.push('conditions'); }
    expect(`packages/${state}/${d}`, (wrong.length === 0) === (state === 'valid'), wrong);
  }
  // the rights of a supplier, in a tariff and in the conditions
  const t = readJson('examples/roller-shutter/tariff.json'); t.supplier.whiteLabel = 'allowed'; check('tariff with supplier.whiteLabel', validators.tariff, t, true); t.supplier.whiteLabel = false; check('wrong: whiteLabel as a boolean', validators.tariff, t, false);
  const c = { oqf: '0.4', supplier: 'demo', whiteLabel: 'required', codes: {} }; check('conditions of the supplier with whiteLabel', validators.conditions, c, true); check('wrong: whiteLabel given by the dealer to itself', validators.conditions, { ...c, layer: 'dealer' }, false);
  // options of a print model
  const o = { options: [{ id: 'contents', type: 'boolean', label: 'Table of contents', default: true, group: 'content' }, { id: 'density', type: 'choice', label: { en: 'Density', fr: 'Densité' }, default: 'normal', values: [{ id: 'normal', label: 'Normal' }, { id: 'compact', label: 'Compact' }] }, { id: 'watermark', type: 'text', label: 'Watermark', visibleWhen: { density: ['normal'] } }], optionGroups: [{ id: 'content', label: 'Content' }], presets: [{ id: 'counter', label: 'For the counter', values: { density: 'compact', contents: false } }] };
  check('print settings with options', validators['print-settings'], o, true);
  for (const [name, fn] of [['a choice without values', (x) => { delete x.options[1].values; }], ['a boolean with a text as default', (x) => { x.options[0].default = 'yes'; }], ['an unknown type', (x) => { x.options[0].type = 'script'; }], ['an option without label', (x) => { delete x.options[2].label; }]]) { const x = JSON.parse(JSON.stringify(o)); fn(x); check('wrong: ' + name, validators['print-settings'], x, false); }
}

console.log(`\nsummary: ${okCount} checks passed, ${failures} failed, ${bad.length} wrong documents tried`);
process.exit(failures ? 1 : 0);

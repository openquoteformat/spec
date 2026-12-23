// Renders Annex A (the function reference of Part 3 and, from 0.3, of Part 4) from the catalogue print/<version>/functions.json.
//
//   node guides/tools/make-function-reference.mjs [0.2|0.3|0.4]            writes spec/<version>/en/annex-a-functions.md and spec/<version>/fr/annex-a-functions.fr.md (default version: 0.2)
//   node guides/tools/make-function-reference.mjs [0.2|0.3|0.4] --check    writes nothing; exits 1 when a file is not what the catalogue gives
//
// The output is deterministic: same catalogue, same bytes. The catalogue is validated by schemas/<version>/functions.schema.json;
// this script also refuses a function that has no example, no French alias or a text missing in one language.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const version = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '0.2';
if (!['0.2', '0.3', '0.4'].includes(version)) { console.error(`unknown version "${version}" (0.2, 0.3 or 0.4)`); process.exit(2); }
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'print', version, 'functions.json'), 'utf8'));
const checkOnly = process.argv.includes('--check');

// ---- the words of the two renderings
const W = {
  en: {
    file: 'annex-a-functions.md', part: 'part-3-print.md', other: '../fr/annex-a-functions.fr.md',
    title: `OpenQuote Format ${version} — Annex A: Function reference (working draft)`,
    status: `Status: **working draft ${version}**. This annex is normative, in English. Its French mirror is [annex-a-functions.fr.md](../fr/annex-a-functions.fr.md); where they differ, this file wins. It is generated from \`print/${version}/functions.json\` (licence CC0-1.0) by \`guides/tools/make-function-reference.mjs\`: do not edit it by hand.`,
    intro: 'This annex lists every tag and filter that a print renderer MUST provide to the templates of Part 3 (§5), with its parameters, the HTML it writes, the rights it needs (Part 3 §3.4) and at least one example with its expected output. The names are English; each has a French alias, and a renderer MUST accept both (Part 3 §5.1). A parameter has an English name and a French alias too.',
    contents: 'Contents', conv: 'Conventions', index: 'Index', formats: 'Number formats', sources: 'Value sources', functions: 'Functions',
    convText: [
      'A **tag** is written `{% name parameter: value, … %}`; a **filter** is written `{{ value | name: parameter, … }}` (Part 3 §5.1).',
      'A parameter written without its name is read as the parameter whose position is given in the table (position 0 is the value of a filter).',
      '"Required" means that the function gives a visible error without it (Part 3 §5.6). A default is the value used when the parameter is absent.',
      'Examples run on the package named in each example (`examples/…` of this repository), with the amounts that the reference reader gives. The outputs are compared as DOM, not as text: the order of attributes and the white space between elements do not count. An output that is a list of fragments ("contains") is true when each fragment is found in the result.',
      'In the French rendering of an example the language of the document is `fr`; the texts and the number formats follow Part 3 §7.7.',
    ],
    cols: { name: 'Function', alias: 'French alias', kind: 'Kind', cat: 'Category', rights: 'Rights', param: 'Parameter', palias: 'French alias', type: 'Type', req: 'Required', def: 'Default', pos: 'Position', values: 'Values' },
    kind: { tag: 'tag', filter: 'filter' },
    cat: { find: 'Finding things in the tariff', price: 'Amounts', format: 'Number and unit formats', explain: 'Explanations and worked examples', option: 'Options', table: 'Tables', image: 'Images', text: 'Small marks and notes', document: 'Document functions (QR code, PDF fields)', factory: 'Form templates (Part 4: slots, tick boxes, choices, lines, legend of codes)' },
    none: 'none', yes: 'yes', no: '', returns: 'Writes', params: 'Parameters', short: 'Short syntax', shortOrder: 'In the short syntax of Part 3 §6.3, the unnamed values are read in this order', examples: 'Examples', template: 'Template', output: 'Output', contains: 'The output contains', rightsLabel: 'Rights', classes: 'Classes', noneParams: 'This function has no parameter.', context: 'Variables given to the template', package: 'Package', dyn: 'any property of the product',
    kindOf: 'kind', source: 'source', depends: 'depends on', list: 'one of',
    introFactory: 'The functions of the category "Form templates" (A.5.10) are the ones that a factory renderer MUST provide to the templates of the forms of Part 4 (§8), besides the functions of Part 3 that Part 4 §8.7 allows; they read the filling plan, never the tariff or the order, and they write no amount.',
  },
  fr: {
    file: 'annex-a-functions.fr.md', part: 'part-3-print.fr.md', other: '../en/annex-a-functions.md',
    title: `OpenQuote Format ${version} — Annexe A : Référence des fonctions (brouillon de travail)`,
    status: `Statut : **brouillon de travail ${version}**. Ce fichier est le miroir français de [annex-a-functions.md](../en/annex-a-functions.md), qui est le texte normatif ; en cas de différence, le texte anglais prévaut. Il est généré à partir de \`print/${version}/functions.json\` (licence CC0-1.0) par \`guides/tools/make-function-reference.mjs\` : ne pas le modifier à la main.`,
    intro: 'Cette annexe liste toutes les balises et tous les filtres qu\'un moteur de rendu d\'impression DOIT fournir aux gabarits de la partie 3 (§5), avec leurs paramètres, le HTML qu\'ils écrivent, les droits dont ils ont besoin (partie 3 §3.4) et au moins un exemple avec sa sortie attendue. Les noms sont anglais ; chacun a un alias français, et un moteur DOIT accepter les deux (partie 3 §5.1). Un paramètre a lui aussi un nom anglais et un alias français.',
    contents: 'Sommaire', conv: 'Conventions', index: 'Index', formats: 'Formats de nombre', sources: 'Sources de valeurs', functions: 'Fonctions',
    convText: [
      'Une **balise** s\'écrit `{% nom paramètre: valeur, … %}` ; un **filtre** s\'écrit `{{ valeur | nom: paramètre, … }}` (partie 3 §5.1).',
      'Un paramètre écrit sans son nom se lit comme le paramètre dont la position est donnée dans le tableau (la position 0 est la valeur d\'un filtre).',
      '« Obligatoire » veut dire que la fonction donne une erreur visible sans lui (partie 3 §5.6). Un défaut est la valeur employée quand le paramètre est absent.',
      'Les exemples s\'exécutent sur le paquet nommé dans chaque exemple (`examples/…` de ce dépôt), avec les montants que donne le lecteur de référence. Les sorties se comparent comme du DOM, non comme du texte : l\'ordre des attributs et les espaces entre éléments ne comptent pas. Une sortie qui est une liste de fragments (« contient ») est vraie quand chaque fragment se trouve dans le résultat.',
      'Dans le rendu français d\'un exemple, la langue du document est `fr` ; les textes et les formats de nombre suivent la partie 3 §7.7.',
    ],
    cols: { name: 'Fonction', alias: 'Alias français', kind: 'Genre', cat: 'Catégorie', rights: 'Droits', param: 'Paramètre', palias: 'Alias français', type: 'Type', req: 'Obligatoire', def: 'Défaut', pos: 'Position', values: 'Valeurs' },
    kind: { tag: 'balise', filter: 'filtre' },
    cat: { find: 'Retrouver des éléments du tarif', price: 'Montants', format: 'Formats de nombre et d\'unité', explain: 'Explications et exemples chiffrés', option: 'Options', table: 'Tableaux', image: 'Images', text: 'Petites marques et notes', document: 'Fonctions de document (QR code, champs PDF)', factory: 'Gabarits de bons (partie 4 : cases, cases à cocher, choix, lignes, légende des codes)' },
    none: 'aucun', yes: 'oui', no: '', returns: 'Écrit', params: 'Paramètres', short: 'Syntaxe courte', shortOrder: 'Dans la syntaxe courte de la partie 3 §6.3, les valeurs sans nom se lisent dans cet ordre', examples: 'Exemples', template: 'Gabarit', output: 'Sortie', contains: 'La sortie contient', rightsLabel: 'Droits', classes: 'Classes', noneParams: 'Cette fonction n\'a aucun paramètre.', context: 'Variables données au gabarit', package: 'Paquet', dyn: 'toute propriété du produit',
    kindOf: 'genre', source: 'source', depends: 'dépend de', list: 'parmi',
    introFactory: 'Les fonctions de la catégorie « Gabarits de bons » (A.5.10) sont celles qu\'un moteur de rendu de bons DOIT fournir aux gabarits des bons de la partie 4 (§8), en plus des fonctions de la partie 3 que la partie 4 §8.7 autorise ; elles lisent le plan de remplissage, jamais le tarif ni la commande, et n\'écrivent aucun montant.',
  },
};

// ---- validation of the catalogue (what the schema cannot say)
const problems = [];
const seen = new Set();
for (const f of catalogue.functions) {
  const id = `${f.kind}:${f.name}`;
  if (seen.has(id)) problems.push(`${id}: defined twice`);
  seen.add(id);
  if (!f.aliases?.fr) problems.push(`${id}: no French alias`);
  if (!f.examples?.length) problems.push(`${id}: no example`);
  for (const l of ['en', 'fr']) if (!f.summary?.[l]) problems.push(`${id}: summary missing in ${l}`);
  for (const p of f.parameters) for (const l of ['en', 'fr']) if (!p.summary?.[l]) problems.push(`${id}.${p.name}: summary missing in ${l}`);
  for (const e of f.examples) if ((e.output === undefined) === (e.outputContains === undefined)) problems.push(`${id}/${e.id}: needs output or outputContains, not both`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

// ---- helpers
const esc = (t) => String(t).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const code = (t) => '`' + String(t).replace(/`/g, '\'') + '`';
const fence = (text, lang = '') => {
  const body = String(text);
  const longest = Math.max(2, ...[...body.matchAll(/`+/g)].map((m) => m[0].length));
  const f = '`'.repeat(longest + 1);
  return `${f}${lang}\n${body}\n${f}`;
};
const order = ['find', 'price', 'format', 'explain', 'option', 'table', 'image', 'text', 'document', 'factory'];
const byCat = (c) => catalogue.functions.filter((f) => f.category === c);
const anchor = (f) => `${f.kind}-${f.name}`;

const render = (lang) => {
  const w = W[lang];
  const o = [];
  const p = (...l) => o.push(...l);
  p(`# ${w.title}`, '', w.status, '', w.intro, '');
  if (version !== '0.2') p(w.introFactory, '');
  p(`${w.contents}: A.1 ${w.conv} · A.2 ${w.index} · A.3 ${w.formats} · A.4 ${w.sources} · A.5 ${w.functions}`, '', '---', '');

  p(`## A.1 ${w.conv}`, '');
  for (const t of w.convText) p(`- ${t}`);
  p('');

  p(`## A.2 ${w.index}`, '');
  p(`| ${w.cols.name} | ${w.cols.alias} | ${w.cols.kind} | ${w.cols.cat} | ${w.cols.rights} |`, '|---|---|---|---|---|');
  for (const c of order) for (const f of byCat(c)) {
    p(`| [${code(f.name)}](#${anchorOf(f, lang)}) | ${code(f.aliases.fr)} | ${w.kind[f.kind]} | ${w.cat[f.category]} | ${f.rights.length ? f.rights.map(code).join(', ') : w.none} |`);
  }
  p('');

  p(`## A.3 ${w.formats}`, '', catalogue.formats.map(code).join(', ') + '.', '');
  p(`## A.4 ${w.sources}`, '', `| ${w.source} | |`, '|---|---|');
  for (const [k, v] of Object.entries(catalogue.sources)) p(`| ${code(k)} | ${esc(v[lang])} |`);
  p('');

  p(`## A.5 ${w.functions}`, '');
  let n = 0;
  for (const c of order) {
    const list = byCat(c);
    if (!list.length) continue;
    n++;
    p(`### A.5.${n} ${w.cat[c]}`, '');
    for (const f of list) {
      p(`#### ${code(f.name)} (${w.kind[f.kind]}) <a id="${anchorOf(f, lang)}"></a>`, '');
      p(`${w.cols.alias}: ${code(f.aliases.fr)} · ${w.cols.rights}: ${f.rights.length ? f.rights.map(code).join(', ') : w.none}`, '');
      p(f.summary[lang], '');
      p(`**${w.params}**`, '');
      if (!f.parameters.length) p(w.noneParams, '');
      else {
        p(`| ${w.cols.param} | ${w.cols.palias} | ${w.cols.type} | ${w.cols.req} | ${w.cols.def} | ${w.cols.values} | |`, '|---|---|---|---|---|---|---|');
        for (const q of f.parameters) {
          let v = '';
          if (q.values?.list) v = `${w.list} ${q.values.list.map(code).join(', ')}`;
          else if (q.values?.source) v = `${w.source} ${code(q.values.source)}` + (q.values.dependsOn ? ` (${w.depends} ${[].concat(q.values.dependsOn).map(code).join(', ')})` : '');
          if (q.dynamic) v = (v ? v + '; ' : '') + w.dyn;
          p(`| ${code(q.name)} | ${code(q.aliases?.fr ?? q.name)} | ${code(q.type)} | ${q.required ? w.yes : w.no} | ${q.default !== undefined ? code(JSON.stringify(q.default)) : ''} | ${esc(v)} | ${esc(q.summary[lang])} |`);
        }
        p('');
        const positions = f.parameters.filter((q) => q.position !== undefined).map((q) => `${q.position}: ${code(q.name)}`);
        if (positions.length) p(`${w.cols.pos}: ${positions.join(', ')}`, '');
      }
      p(`**${w.returns}**: ${f.returns.description[lang]}` + (f.returns.classes?.length ? ` ${w.classes}: ${f.returns.classes.map(code).join(', ')}.` : '') + ` (${w.kindOf}: ${code(f.returns.kind)})`, '');
      if (f.short) p(`**${w.short}.** ${w.shortOrder}: ${f.short.order.length ? f.short.order.map(code).join(', ') : w.none}.`, '');
      p(`**${w.examples}**`, '');
      for (const e of f.examples) {
        p(`${e.title[lang]} (${w.package}: ${code(e.package)})`, '');
        p(fence(e.template, 'liquid'), '');
        if (f.category === 'factory' && e.context) p(`${w.context}:`, '', fence(JSON.stringify(e.context, null, 2), 'json'), '');
        if (e.outputContains) p(`${w.contains}:`, '', ...e.outputContains.map((x) => `- ${code(x)}`), '');
        else p(`${w.output}:`, '', fence(typeof e.output === 'string' ? e.output : e.output[lang], 'html'), '');
      }
    }
  }
  return o.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
};
function anchorOf(f, lang) { return `fn-${f.kind}-${f.name}`; }

let stale = 0;
for (const lang of ['en', 'fr']) {
  const target = path.join(root, 'spec', version, lang, W[lang].file);
  const text = render(lang);
  if (checkOnly) {
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (current !== text) { stale++; console.error(`stale: ${path.relative(root, target)}`); }
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
    console.log(`wrote ${path.relative(root, target)} (${catalogue.functions.length} functions)`);
  }
}
process.exit(stale ? 1 : 0);

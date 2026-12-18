// Checks that the English and French texts of a version have the same section numbering.
//   node guides/tools/check-parity.mjs [0.2]
// For every pair spec/<v>/en/<name>.md and spec/<v>/fr/<name>.fr.md, the lists of numbered headings (1, 1.1, A.5.2, ...) must be the same.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const version = process.argv[2] ?? '0.2';
const dir = path.join(root, 'spec', version);
let bad = 0;
const numbers = (file) => {
  const out = [];
  let inFence = false;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (/^(`{3,}|~{3,})/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = /^(#{2,4}) ((?:[A-Z]\.)?\d+(?:\.\d+)*)[ .]/.exec(line);
    if (m) out.push(m[2]);
  }
  return out;
};
for (const f of fs.readdirSync(path.join(dir, 'en')).filter((x) => x.endsWith('.md'))) {
  const en = path.join(dir, 'en', f);
  const fr = path.join(dir, 'fr', f.replace(/\.md$/, '.fr.md'));
  if (!fs.existsSync(fr)) { console.log(`MISSING ${path.relative(root, fr)}`); bad++; continue; }
  const a = numbers(en), b = numbers(fr);
  if (JSON.stringify(a) === JSON.stringify(b)) console.log(`ok   ${f}: ${a.length} numbered headings`);
  else { bad++; console.log(`DIFF ${f}: en ${a.length}, fr ${b.length}`); for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { console.log(`     first difference at ${i}: en ${a[i]} fr ${b[i]}`); break; } }
}
process.exit(bad ? 1 : 0);

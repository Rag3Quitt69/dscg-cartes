// Fails when two cards in cards/*.json ask the same question (normalised: case, accents, punctuation).
import fs from 'node:fs';
import path from 'node:path';
const dir = path.join(import.meta.dirname, '..', '..', 'cards');
const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const seen = new Map();
let bad = 0;
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
  for (const c of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).cards) {
    const k = norm(c.question);
    if (seen.has(k)) { console.error(`doublon : ${c.id} = ${seen.get(k)} « ${c.question} »`); bad++; } else seen.set(k, c.id);
  }
}
if (bad) process.exit(1);
console.log(`✓ ${seen.size} questions distinctes`);

// Validates principes/*.json. Exits with code 1 if one is invalid, which fails the build.
// A missing or empty folder is fine: no fiche then has a Principes tab.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validatePrincipes } from '../src/principes/library.ts';

const dir = join(import.meta.dirname, '..', 'principes');
const names = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.json')).sort() : [];
if (names.length === 0) {
  console.log('✓ aucun principe (dossier principes/ absent ou vide)');
  process.exit(0);
}

let failed = false;
let total = 0;
for (const name of names) {
  const deckId = name.slice(0, -'.json'.length);
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(dir, name), 'utf8'));
  } catch (e) {
    console.error(`✗ principes/${name} : JSON illisible (${(e as Error).message})`);
    failed = true;
    continue;
  }
  const errors = validatePrincipes(data, deckId);
  if (!existsSync(join(dir, '..', 'fiches', `${deckId}.html`))) errors.push(`aucune fiche fiches/${deckId}.html`);
  if (errors.length) {
    console.error(`✗ principes/${name} : ${errors.length} erreur(s)\n  ${errors.join('\n  ')}`);
    failed = true;
    continue;
  }
  const n = (data as { principes: unknown[] }).principes.length;
  total += n;
  console.log(`✓ ${name} : ${n} principe(s)`);
}
if (failed) process.exit(1);
console.log(`✓ ${total} principe(s) valides dans ${names.length} fichier(s)`);

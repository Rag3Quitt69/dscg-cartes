// Validates exercices/liens.json. Exits with code 1 if it is invalid, which fails the build.
// A missing or empty file is fine: the exercises tab is then empty.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateExercices } from '../src/exercices/library.ts';

const path = join(import.meta.dirname, '..', 'exercices', 'liens.json');
const text = existsSync(path) ? readFileSync(path, 'utf8').trim() : '';
if (!text) {
  console.log('✓ aucun exercice (exercices/liens.json absent ou vide)');
  process.exit(0);
}

let data: unknown;
try {
  data = JSON.parse(text);
} catch (e) {
  console.error(`✗ exercices/liens.json : JSON illisible (${(e as Error).message})`);
  process.exit(1);
}
const errors = validateExercices(data);
if (errors.length) {
  console.error(`✗ ${errors.length} erreur(s) dans exercices/liens.json :\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ ${(data as { exercices: unknown[] }).exercices.length} exercice(s) valides`);

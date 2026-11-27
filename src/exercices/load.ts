// Embeds exercices/liens.json at build time, if it exists. Adding an exercise needs no code change.
import { validateExercices, type Exercice, type ExercicesFile } from './library.ts';

const modules = import.meta.glob<unknown>('../../exercices/liens.json', { eager: true, import: 'default' });

function load(): Exercice[] {
  const data = Object.values(modules)[0];
  if (data === undefined) return [];
  const errors = validateExercices(data);
  if (errors.length) throw new Error(`exercices/liens.json invalide :\n${errors.join('\n')}`);
  return (data as ExercicesFile).exercices;
}

export const exercices = load();

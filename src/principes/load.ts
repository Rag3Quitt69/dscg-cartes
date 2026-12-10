// Embeds every principes/*.json at build time. Adding a fiche's principles needs no code change.
import { buildPrincipes, principesFor as find, type Principe } from './library.ts';

const modules = import.meta.glob<unknown>('../../principes/*.json', { eager: true, import: 'default' });

const index = buildPrincipes(Object.entries(modules).map(([path, data]) => ({ path, data })));

export function principesFor(deckId: string): readonly Principe[] {
  return find(index, deckId);
}

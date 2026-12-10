// The "Principes" tab of a fiche: simple two-sided flashcards of the chapter's key rules.
// One file per fiche, principes/<deckId>.json. Nothing is scheduled or recorded.
// Pure: no DOM, no storage, no clock, so it is covered by tests.

export interface Principe {
  /** Definitive: `<deckId>-p001`. Never renumbered nor reused. */
  id: string;
  /** Name of the principle, shown on the front. */
  titre: string;
  /** The rule, one or two sentences; only **bold** is interpreted. */
  regle: string;
  /** Article, text or case law, or "cours". */
  source?: string;
}

export interface PrincipesFile {
  schema: 1;
  deck: string;
  principes: Principe[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every problem in principes/<deckId>.json, in French. Empty when the file is valid. */
export function validatePrincipes(data: unknown, deckId: string): string[] {
  if (!isObject(data)) return ['le fichier doit être un objet { schema, deck, principes }'];
  const errors: string[] = [];
  if (data.schema !== 1) errors.push('« schema » doit valoir 1');
  if (data.deck !== deckId) errors.push(`« deck » doit valoir « ${deckId} », le nom du fichier`);
  if (!Array.isArray(data.principes)) return [...errors, '« principes » doit être une liste'];

  const idRe = new RegExp(`^${escapeRe(deckId)}-p\\d{3}$`);
  const seen = new Set<string>();
  data.principes.forEach((p: unknown, i) => {
    let where = `principe n° ${i + 1}`;
    if (!isObject(p)) {
      errors.push(`${where} : doit être un objet`);
      return;
    }
    if (typeof p.id === 'string' && p.id) where = p.id;
    if (typeof p.id !== 'string' || !idRe.test(p.id)) errors.push(`${where} : « id » doit suivre le format ${deckId}-p001`);
    else if (seen.has(p.id)) errors.push(`${where} : « id » en double`);
    else seen.add(p.id);
    if (typeof p.titre !== 'string' || !p.titre.trim()) errors.push(`${where} : « titre » manquant`);
    if (typeof p.regle !== 'string' || !p.regle.trim()) errors.push(`${where} : « regle » manquante`);
    if (p.source !== undefined && (typeof p.source !== 'string' || !p.source.trim()))
      errors.push(`${where} : « source » doit être un texte non vide`);
  });
  return errors;
}

/** Deck id from a path such as `../../principes/ue1-ch01.json`. */
export function deckIdFromPath(path: string): string {
  return (path.split('/').pop() ?? path).replace(/\.json$/, '');
}

/** Index of validated files by deck. Throws with every error if one file is invalid. */
export function buildPrincipes(files: readonly { path: string; data: unknown }[]): Map<string, Principe[]> {
  const byDeck = new Map<string, Principe[]>();
  const problems: string[] = [];
  for (const { path, data } of files) {
    const deckId = deckIdFromPath(path);
    const errors = validatePrincipes(data, deckId);
    if (errors.length) problems.push(`principes/${deckId}.json :\n  ${errors.join('\n  ')}`);
    else byDeck.set(deckId, (data as PrincipesFile).principes);
  }
  if (problems.length) throw new Error(problems.join('\n'));
  return byDeck;
}

/** The principles of a fiche, in file order; empty when it has none. */
export function principesFor(index: ReadonlyMap<string, readonly Principe[]>, deckId: string): readonly Principe[] {
  return index.get(deckId) ?? [];
}

/** A small seeded generator (mulberry32), so a shuffle is reproducible in tests. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A new array in a random order fixed by `seed` (Fisher-Yates). The input is left untouched. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  const next = random(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Index after moving by `step` (+1 / -1), wrapping around. */
export function stepIndex(index: number, step: number, length: number): number {
  if (length <= 0) return 0;
  return (((index + step) % length) + length) % length;
}

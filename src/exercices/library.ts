// The exercises tab: links to exercise statements and their solutions, kept in Google Drive.
// Only titles and links live in the (public) repository, never the documents themselves.
// Pure: no DOM, no storage, so it is covered by tests.
import type { UeNode } from '../cards/catalog.ts';

export interface DriveDoc {
  /** Title of the file in Drive. */
  nom: string;
  url: string;
}

export interface Exercice {
  /** Definitive: `ue4-ch03-ex01`, or `ue4-divers-ex01` when the chapter is unknown. */
  id: string;
  ue: string;
  /** null: not filed under a chapter ("Autres"). */
  chapitre: number | null;
  titre: string;
  enonce?: DriveDoc;
  corrige?: DriveDoc;
  /** Status written in the corrigé: checked against the prof's correction, or still to be checked in class. */
  statutCorrige?: StatutCorrige;
}

export type StatutCorrige = 'prof' | 'a-valider';
export const STATUTS_CORRIGE: readonly StatutCorrige[] = ['prof', 'a-valider'];

export interface ExercicesFile {
  schema: 1;
  exercices: Exercice[];
}

export interface ExerciseChapter {
  chapitre: number | null;
  /** Title of the deck with the same UE and chapter, if there is one. */
  titre: string | null;
  exercices: Exercice[];
}

export interface ExerciseShelf {
  ue: string;
  ueTitre: string | null;
  chapters: ExerciseChapter[];
}

const UES = ['UE1', 'UE2', 'UE3', 'UE4', 'UE5', 'UE6', 'UE7'];
const ID_RE = /^ue([1-7])-(?:ch(\d{2})|divers)-ex\d{2}$/;
const URL_RE = /^https:\/\/(drive|docs)\.google\.com\//;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function docErrors(where: string, field: string, v: unknown): string[] {
  if (v === undefined) return [];
  if (!isObject(v)) return [`${where} : « ${field} » doit être un objet { nom, url }`];
  const errors: string[] = [];
  if (typeof v.nom !== 'string' || !v.nom.trim()) errors.push(`${where} : « ${field}.nom » manquant`);
  if (typeof v.url !== 'string' || !URL_RE.test(v.url))
    errors.push(`${where} : « ${field}.url » doit commencer par https://drive.google.com/ ou https://docs.google.com/`);
  return errors;
}

/** Every problem in the file, in French. Empty when the file is valid. */
export function validateExercices(data: unknown): string[] {
  if (!isObject(data)) return ['le fichier doit être un objet { schema, exercices }'];
  const errors: string[] = [];
  if (data.schema !== 1) errors.push('« schema » doit valoir 1');
  if (!Array.isArray(data.exercices)) return [...errors, '« exercices » doit être une liste'];

  const seen = new Set<string>();
  data.exercices.forEach((ex: unknown, i) => {
    let where = `exercice n° ${i + 1}`;
    if (!isObject(ex)) {
      errors.push(`${where} : doit être un objet`);
      return;
    }
    const id = ex.id;
    if (typeof id === 'string') where = id;
    if (typeof id !== 'string' || !ID_RE.test(id)) {
      errors.push(`${where} : « id » doit suivre le format ue4-ch03-ex01 ou ue4-divers-ex01`);
    } else if (seen.has(id)) {
      errors.push(`${where} : « id » en double`);
    } else {
      seen.add(id);
    }
    if (typeof ex.ue !== 'string' || !UES.includes(ex.ue)) errors.push(`${where} : « ue » doit valoir UE1 à UE7`);
    const ch = ex.chapitre;
    if (ch !== null && !(typeof ch === 'number' && Number.isInteger(ch) && ch >= 0))
      errors.push(`${where} : « chapitre » doit être un entier positif ou null`);
    if (typeof ex.titre !== 'string' || !ex.titre.trim()) errors.push(`${where} : « titre » manquant`);
    if (ex.enonce === undefined && ex.corrige === undefined)
      errors.push(`${where} : il faut au moins un énoncé ou un corrigé`);
    errors.push(...docErrors(where, 'enonce', ex.enonce), ...docErrors(where, 'corrige', ex.corrige));
    if (ex.statutCorrige !== undefined) {
      if (!STATUTS_CORRIGE.includes(ex.statutCorrige as StatutCorrige))
        errors.push(`${where} : « statutCorrige » doit valoir "prof" ou "a-valider"`);
      else if (ex.corrige === undefined) errors.push(`${where} : « statutCorrige » sans corrigé`);
    }

    // The id must agree with the UE and chapter, so that it never needs renumbering.
    const m = typeof id === 'string' ? ID_RE.exec(id) : null;
    if (m && typeof ex.ue === 'string' && ex.ue !== `UE${m[1]}`) errors.push(`${where} : l'« id » ne correspond pas à l'UE`);
    if (m && (ch === null || typeof ch === 'number')) {
      const idCh = m[2] === undefined ? null : Number(m[2]);
      if (idCh !== ch) errors.push(`${where} : l'« id » ne correspond pas au chapitre`);
    }
  });
  return errors;
}

/** Exercises by UE (UE1…UE7), then by chapter (ascending, unfiled ones last), in file order within a chapter. */
export function exerciseShelves(items: readonly Exercice[], tree: readonly UeNode[]): ExerciseShelf[] {
  return UES.flatMap((ue) => {
    const mine = items.filter((ex) => ex.ue === ue);
    if (mine.length === 0) return [];
    const node = tree.find((n) => n.ue === ue);
    const numbers = [...new Set(mine.map((ex) => ex.chapitre))].sort((a, b) =>
      a === null ? 1 : b === null ? -1 : a - b,
    );
    return [
      {
        ue,
        ueTitre: node?.ueTitre ?? null,
        chapters: numbers.map((chapitre) => ({
          chapitre,
          titre: chapitre === null ? null : (node?.chapters.find((c) => c.deck.chapitre === chapitre)?.deck.titre ?? null),
          exercices: mine.filter((ex) => ex.chapitre === chapitre),
        })),
      },
    ];
  });
}

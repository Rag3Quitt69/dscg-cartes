import { describe, expect, it } from 'vitest';
import type { UeNode } from '../cards/catalog.ts';
import type { Deck } from '../cards/types.ts';
import { exerciseShelves, validateExercices, type Exercice } from './library.ts';

const deck = (id: string, ue: string, chapitre: number, titre: string) =>
  ({ id, ue, ueTitre: `Titre ${ue}`, chapitre, titre, themes: [] }) as unknown as Deck;
const ue = (name: string, decks: Deck[]): UeNode => ({
  ue: name,
  ueTitre: `Titre ${name}`,
  cardCount: 0,
  chapters: decks.map((d) => ({ deck: d, themes: [], cardCount: 0 })),
});
const doc = { nom: 'Fichier.pdf', url: 'https://drive.google.com/file/d/abc/view' };
const ex = (id: string, ueName: string, chapitre: number | null, extra: Partial<Exercice> = {}): Exercice => ({
  id,
  ue: ueName,
  chapitre,
  titre: `Titre ${id}`,
  enonce: doc,
  ...extra,
});

describe('validateExercices', () => {
  it('accepts a valid file, an empty one, and a corrigé without énoncé', () => {
    expect(validateExercices({ schema: 1, exercices: [] })).toEqual([]);
    expect(
      validateExercices({
        schema: 1,
        exercices: [
          ex('ue4-ch03-ex01', 'UE4', 3, { corrige: { nom: 'C', url: 'https://docs.google.com/document/d/x/edit' } }),
          { id: 'ue1-divers-ex01', ue: 'UE1', chapitre: null, titre: 'Seul', corrige: doc },
        ],
      }),
    ).toEqual([]);
  });

  it('rejects a file that is not the expected shape', () => {
    expect(validateExercices(null)).toHaveLength(1);
    expect(validateExercices({ schema: 2, exercices: 'x' })).toEqual([
      '« schema » doit valoir 1',
      '« exercices » doit être une liste',
    ]);
  });

  it('reports duplicate ids, bad formats and missing documents', () => {
    const errors = validateExercices({
      schema: 1,
      exercices: [
        ex('ue4-ch03-ex01', 'UE4', 3),
        ex('ue4-ch03-ex01', 'UE4', 3),
        ex('UE4-3-1', 'UE4', 3),
        ex('ue8-ch01-ex01', 'UE8', 1),
        { id: 'ue1-ch01-ex01', ue: 'UE1', chapitre: 1, titre: 'Rien' },
        ex('ue1-ch02-ex01', 'UE1', 2, { enonce: { nom: 'x', url: 'https://example.com/x' } }),
        ex('ue1-ch02-ex02', 'UE1', -1),
      ],
    });
    expect(errors).toContain('ue4-ch03-ex01 : « id » en double');
    expect(errors).toContain('UE4-3-1 : « id » doit suivre le format ue4-ch03-ex01 ou ue4-divers-ex01');
    expect(errors).toContain('ue8-ch01-ex01 : « ue » doit valoir UE1 à UE7');
    expect(errors).toContain('ue1-ch01-ex01 : il faut au moins un énoncé ou un corrigé');
    expect(errors).toContain(
      'ue1-ch02-ex01 : « enonce.url » doit commencer par https://drive.google.com/ ou https://docs.google.com/',
    );
    expect(errors).toContain('ue1-ch02-ex02 : « chapitre » doit être un entier positif ou null');
  });

  it('requires the id to agree with the UE and the chapter', () => {
    expect(validateExercices({ schema: 1, exercices: [ex('ue1-ch02-ex01', 'UE4', 3)] })).toEqual([
      "ue1-ch02-ex01 : l'« id » ne correspond pas à l'UE",
      "ue1-ch02-ex01 : l'« id » ne correspond pas au chapitre",
    ]);
    expect(validateExercices({ schema: 1, exercices: [ex('ue1-divers-ex01', 'UE1', 2)] })).toEqual([
      "ue1-divers-ex01 : l'« id » ne correspond pas au chapitre",
    ]);
  });
});

describe('statutCorrige', () => {
  const corrige = { nom: 'C', url: 'https://docs.google.com/document/d/x/edit' };
  it('is optional and accepts "prof" and "a-valider"', () => {
    expect(
      validateExercices({
        schema: 1,
        exercices: [
          ex('ue4-ch03-ex01', 'UE4', 3, { corrige, statutCorrige: 'prof' }),
          ex('ue4-ch03-ex02', 'UE4', 3, { corrige, statutCorrige: 'a-valider' }),
          ex('ue4-ch03-ex03', 'UE4', 3, { corrige }),
        ],
      }),
    ).toEqual([]);
  });

  it('rejects other values and a status without corrigé', () => {
    expect(
      validateExercices({
        schema: 1,
        exercices: [
          { ...ex('ue4-ch03-ex01', 'UE4', 3, { corrige }), statutCorrige: 'valide' },
          ex('ue4-ch03-ex02', 'UE4', 3, { statutCorrige: 'prof' }),
        ],
      }),
    ).toEqual([
      'ue4-ch03-ex01 : « statutCorrige » doit valoir "prof" ou "a-valider"',
      'ue4-ch03-ex02 : « statutCorrige » sans corrigé',
    ]);
  });
});

describe('exerciseShelves', () => {
  const tree = [ue('UE4', [deck('ue4-ch00', 'UE4', 0, 'Prérequis'), deck('ue4-ch02', 'UE4', 2, 'Intro conso')])];

  it('groups by UE in UE order, then by chapter with unfiled ones last', () => {
    const items = [
      ex('ue6-ch05-ex01', 'UE6', 5),
      ex('ue4-divers-ex01', 'UE4', null),
      ex('ue4-ch03-ex01', 'UE4', 3),
      ex('ue4-ch02-ex02', 'UE4', 2),
      ex('ue4-ch00-ex01', 'UE4', 0),
      ex('ue4-ch02-ex01', 'UE4', 2),
    ];
    const shelves = exerciseShelves(items, tree);
    expect(shelves.map((s) => [s.ue, s.ueTitre])).toEqual([
      ['UE4', 'Titre UE4'],
      ['UE6', null],
    ]);
    expect(shelves[0]?.chapters.map((c) => [c.chapitre, c.titre, c.exercices.map((e) => e.id)])).toEqual([
      [0, 'Prérequis', ['ue4-ch00-ex01']],
      [2, 'Intro conso', ['ue4-ch02-ex02', 'ue4-ch02-ex01']],
      [3, null, ['ue4-ch03-ex01']],
      [null, null, ['ue4-divers-ex01']],
    ]);
  });

  it('is empty without exercises', () => {
    expect(exerciseShelves([], tree)).toEqual([]);
  });
});

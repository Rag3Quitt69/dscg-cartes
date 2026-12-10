import { describe, expect, it } from 'vitest';
import { buildPrincipes, deckIdFromPath, principesFor, shuffle, stepIndex, validatePrincipes } from './library.ts';

const p = (id: string, extra: Record<string, unknown> = {}) => ({ id, titre: `Titre ${id}`, regle: `Règle ${id}`, source: 'cours', ...extra });
const file = (deck: string, principes: unknown[]) => ({ schema: 1, deck, principes });

describe('validatePrincipes', () => {
  it('accepts a valid file, an empty list and a missing source', () => {
    expect(validatePrincipes(file('ue1-ch01', [p('ue1-ch01-p001'), p('ue1-ch01-p002', { source: undefined })]), 'ue1-ch01')).toEqual([]);
    expect(validatePrincipes(file('ue1-ch01', []), 'ue1-ch01')).toEqual([]);
  });

  it('rejects a file that is not the expected shape', () => {
    expect(validatePrincipes(null, 'x')).toEqual(['le fichier doit être un objet { schema, deck, principes }']);
    expect(validatePrincipes({ schema: 2, deck: 'autre', principes: {} }, 'ue1-ch01')).toEqual([
      '« schema » doit valoir 1',
      '« deck » doit valoir « ue1-ch01 », le nom du fichier',
      '« principes » doit être une liste',
    ]);
  });

  it('reports bad or duplicate ids and empty fields', () => {
    const errors = validatePrincipes(
      file('ue1-ch01', [
        p('ue1-ch01-p001'),
        p('ue1-ch01-p001'),
        p('ue1-ch02-p001'),
        p('ue1-ch01-p1'),
        p('ue1-ch01-p004', { titre: '  ' }),
        p('ue1-ch01-p005', { regle: '' }),
        p('ue1-ch01-p006', { source: '' }),
        'texte',
      ]),
      'ue1-ch01',
    );
    expect(errors).toEqual([
      'ue1-ch01-p001 : « id » en double',
      'ue1-ch02-p001 : « id » doit suivre le format ue1-ch01-p001',
      'ue1-ch01-p1 : « id » doit suivre le format ue1-ch01-p001',
      'ue1-ch01-p004 : « titre » manquant',
      'ue1-ch01-p005 : « regle » manquante',
      'ue1-ch01-p006 : « source » doit être un texte non vide',
      'principe n° 8 : doit être un objet',
    ]);
  });

  it('does not treat regex characters in the deck id as patterns', () => {
    expect(validatePrincipes(file('a.b', [p('axb-p001')]), 'a.b')).toEqual(['axb-p001 : « id » doit suivre le format a.b-p001']);
  });
});

describe('buildPrincipes and principesFor', () => {
  it('indexes files by deck id taken from the path', () => {
    expect(deckIdFromPath('../../principes/ue4-ch13b.json')).toBe('ue4-ch13b');
    const index = buildPrincipes([{ path: '../../principes/ue1-ch01.json', data: file('ue1-ch01', [p('ue1-ch01-p001')]) }]);
    expect(principesFor(index, 'ue1-ch01').map((x) => x.id)).toEqual(['ue1-ch01-p001']);
    expect(principesFor(index, 'ue1-ch02')).toEqual([]);
  });

  it('throws with the file name when a file is invalid', () => {
    expect(() => buildPrincipes([{ path: 'principes/ue1-ch01.json', data: file('ue1-ch02', []) }])).toThrow(/principes\/ue1-ch01\.json/);
  });

  it('accepts no file at all', () => {
    expect(buildPrincipes([]).size).toBe(0);
  });
});

describe('shuffle', () => {
  const items = Array.from({ length: 20 }, (_, i) => i);

  it('is a permutation and leaves the input untouched', () => {
    const out = shuffle(items, 42);
    expect([...out].sort((a, b) => a - b)).toEqual(items);
    expect(items).toEqual(Array.from({ length: 20 }, (_, i) => i));
  });

  it('is reproducible for a seed and varies across seeds', () => {
    expect(shuffle(items, 7)).toEqual(shuffle(items, 7));
    expect(shuffle(items, 7)).not.toEqual(shuffle(items, 8));
    expect(shuffle(items, 7)).not.toEqual(items);
  });

  it('handles empty and single lists', () => {
    expect(shuffle([], 1)).toEqual([]);
    expect(shuffle(['a'], 1)).toEqual(['a']);
  });
});

describe('stepIndex', () => {
  it('wraps around both ends', () => {
    expect(stepIndex(0, 1, 3)).toBe(1);
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});

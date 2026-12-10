import { describe, expect, it } from 'vitest';
import { buildPrincipes, deckIdFromPath, parseRegle, principesFor, validatePrincipes } from './library.ts';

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

describe('parseRegle', () => {
  it('keeps a plain sentence as one paragraph', () => {
    expect(parseRegle('Une **règle** simple.')).toEqual([{ kind: 'text', text: 'Une **règle** simple.' }]);
  });

  it('groups consecutive "- " lines into one list after an intro', () => {
    expect(parseRegle('Trois conditions :\n- consentement\n-  capacité \n\n- contenu licite\nSinon, nullité.')).toEqual([
      { kind: 'text', text: 'Trois conditions :' },
      { kind: 'list', items: ['consentement', 'capacité', 'contenu licite'] },
      { kind: 'text', text: 'Sinon, nullité.' },
    ]);
  });

  it('does not treat a dash inside a sentence as a bullet', () => {
    expect(parseRegle('Délai de 5 ans - sauf exception.')).toEqual([{ kind: 'text', text: 'Délai de 5 ans - sauf exception.' }]);
  });

  it('is rejected by the validator when a bullet is empty', () => {
    expect(validatePrincipes(file('ue1-ch01', [p('ue1-ch01-p001', { regle: 'Intro :\n- a\n-' })]), 'ue1-ch01')).toEqual([
      'ue1-ch01-p001 : « regle » contient une puce vide',
    ]);
  });
});

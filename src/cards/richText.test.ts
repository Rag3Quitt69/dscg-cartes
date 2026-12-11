import { describe, expect, it } from 'vitest';
import { isNumericCell, parseAnswer, parseBold, splitCasAnswer, splitCasQuestion } from './richText.ts';

describe('parseBold', () => {
  it('keeps plain text and line breaks', () => {
    expect(parseBold('a\nb')).toEqual([{ text: 'a\nb', bold: false }]);
  });
  it('extracts bold parts', () => {
    expect(parseBold('La **nullité** est **relative**.')).toEqual([
      { text: 'La ', bold: false },
      { text: 'nullité', bold: true },
      { text: ' est ', bold: false },
      { text: 'relative', bold: true },
      { text: '.', bold: false },
    ]);
  });
  it('leaves an unmatched marker literal', () => {
    expect(parseBold('a ** b')).toEqual([{ text: 'a ** b', bold: false }]);
  });
});

describe('splitCasAnswer', () => {
  it('splits labelled lines into steps, capitalizing each text', () => {
    expect(splitCasAnswer('**Problème** : a ?\n**Règle** : b (art. 1).\n**Conclusion** : c.')).toEqual([
      { label: 'Problème', text: 'A ?' },
      { label: 'Règle', text: 'B (art. 1).' },
      { label: 'Conclusion', text: 'C.' },
    ]);
  });

  it('keeps bold inside the text of a step', () => {
    expect(splitCasAnswer('**Règle** : il faut **deux** conditions\n**Conclusion** : oui')?.[0]).toEqual({ label: 'Règle', text: 'Il faut **deux** conditions' });
  });

  it('returns null for an answer that is not split into steps', () => {
    expect(splitCasAnswer('Non : la clause est abusive.')).toBeNull();
    expect(splitCasAnswer('**Règle** : seule étape')).toBeNull();
    expect(splitCasAnswer('**Règle** : a\nune ligne libre')).toBeNull();
  });
});

describe('splitCasQuestion', () => {
  it('separates the facts from the question asked', () => {
    expect(splitCasQuestion('Faits un.\nFaits deux.\n\n**Que faire ?**')).toEqual({ facts: 'Faits un.\nFaits deux.', ask: '**Que faire ?**' });
  });

  it('returns null for a one-paragraph question', () => {
    expect(splitCasQuestion('Que faire ?')).toBeNull();
  });
});

describe('parseAnswer', () => {
  it('keeps a plain answer as paragraphs, one per line', () => {
    expect(parseAnswer('Non : le retrait empêche le contrat.\nMais il est **fautif**.')).toEqual([
      { kind: 'text', text: 'Non : le retrait empêche le contrat.' },
      { kind: 'text', text: 'Mais il est **fautif**.' },
    ]);
  });

  it('turns "- " and "• " lines into one bullet list', () => {
    expect(parseAnswer('Trois conditions :\n- un\n• deux\n- trois\nFin.')).toEqual([
      { kind: 'text', text: 'Trois conditions :' },
      { kind: 'bullets', items: ['un', 'deux', 'trois'] },
      { kind: 'text', text: 'Fin.' },
    ]);
  });

  it('turns consecutive numbered lines into steps, keeping the numbers', () => {
    expect(parseAnswer('1. Comporter les éléments.\n2. Exprimer la volonté.')).toEqual([
      { kind: 'steps', items: [{ n: 1, text: 'Comporter les éléments.' }, { n: 2, text: 'Exprimer la volonté.' }] },
    ]);
    // A single numbered line stays a paragraph.
    expect(parseAnswer('2026. Une date.')).toEqual([{ kind: 'text', text: '2026. Une date.' }]);
  });

  it('reads "|" columns as a table and drops the separator line', () => {
    expect(parseAnswer('Compte | Montant\n--- | ---\nStocks | 1 200 €\nTotal | 1 200 €')).toEqual([
      { kind: 'table', rows: [['Compte', 'Montant'], ['Stocks', '1 200 €'], ['Total', '1 200 €']] },
    ]);
    expect(parseAnswer('A | B seul')).toEqual([{ kind: 'text', text: 'A | B seul' }]);
  });

  it('loses no text', () => {
    const text = 'Intro\n- a **b**\n1. un\n2. deux\nX | 3\nY | 4\nFin';
    const flat = parseAnswer(text)
      .flatMap((b) =>
        b.kind === 'text' ? [b.text] : b.kind === 'bullets' ? b.items : b.kind === 'steps' ? b.items.map((s) => s.text) : b.rows.flat(),
      )
      .join('');
    expect(flat).toBe('Introa **b**undeuxX3Y4Fin');
  });
});

describe('isNumericCell', () => {
  it('spots amounts and percentages only', () => {
    expect(isNumericCell('1 200 €')).toBe(true);
    expect(isNumericCell('**12,5 %**')).toBe(true);
    expect(isNumericCell('Stocks')).toBe(false);
    expect(isNumericCell('Art. 1112')).toBe(false);
  });
});

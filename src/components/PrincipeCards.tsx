import { useEffect, useMemo, useState } from 'react';
import { shuffle, stepIndex, type Principe } from '../principes/library.ts';
import { RichText } from './RichText.tsx';
import { themeStyle } from './themeStyle.ts';

interface Props {
  principes: readonly Principe[];
}

/** The fiche's principles as simple flashcards: title on the front, rule on the back. Nothing is recorded. */
export function PrincipeCards({ principes }: Props) {
  const [seed, setSeed] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const order = useMemo(() => (seed === null ? principes : shuffle(principes, seed)), [principes, seed]);
  const card = order[Math.min(index, order.length - 1)];

  const go = (step: number) => {
    setIndex((i) => stepIndex(i, step, order.length));
    setFlipped(false);
  };
  const reorder = (next: number | null) => {
    setSeed(next);
    setIndex(0);
    setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ' || e.key === 'Enter') {
        // A focused button handles these keys itself.
        if (e.target instanceof HTMLButtonElement) return;
        setFlipped((f) => !f);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!card) return null;
  return (
    <div className="principes" style={themeStyle('ardoise')}>
      <button
        type="button"
        className={`principe-card${flipped ? ' flipped' : ''}`}
        aria-label={flipped ? `${card.titre}, verso` : `${card.titre}, recto : touche pour voir la règle`}
        onClick={() => setFlipped((f) => !f)}
      >
        {flipped ? (
          <span className="principe-back" aria-live="polite">
            <span className="principe-mini">{card.titre}</span>
            <span className="principe-regle"><RichText text={card.regle} /></span>
            {card.source && <span className="principe-source">{card.source}</span>}
          </span>
        ) : (
          <span className="principe-front">
            <span className="principe-titre">{card.titre}</span>
            <span className="principe-hint">Touche pour voir la règle</span>
          </span>
        )}
      </button>
      <div className="principe-nav">
        <button type="button" className="principe-arrow" aria-label="Principe précédent" onClick={() => go(-1)}>‹</button>
        <output className="principe-count" aria-live="polite">{Math.min(index, order.length - 1) + 1} / {order.length}</output>
        <button type="button" className="principe-arrow" aria-label="Principe suivant" onClick={() => go(1)}>›</button>
      </div>
      <div className="principe-order">
        <button type="button" className="toc-btn" onClick={() => reorder(Math.floor(Math.random() * 2 ** 31))}>Mélanger</button>
        <button type="button" className="toc-btn" disabled={seed === null} onClick={() => reorder(null)}>Dans l’ordre</button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { parseRegle, type Principe } from '../principes/library.ts';
import { RichText } from './RichText.tsx';

interface Props {
  principes: readonly Principe[];
}

/** A rule as paragraphs and bullet lists ("- " lines), with **bold**. */
function Regle({ text }: { text: string }) {
  return (
    <div className="principe-regle">
      {parseRegle(text).map((b, i) =>
        b.kind === 'text' ? (
          <p key={i}><RichText text={b.text} /></p>
        ) : (
          <ul key={i} className="principe-puces">
            {b.items.map((item, j) => <li key={j}><RichText text={item} /></li>)}
          </ul>
        ),
      )}
    </div>
  );
}

/**
 * The fiche's principles as soft cards, all visible at once, in file order.
 * The rules can be hidden to test oneself on the titles; that choice is not saved.
 */
export function PrincipesList({ principes }: Props) {
  const [hideRules, setHideRules] = useState(false);
  const n = principes.length;
  return (
    <div className="principes">
      <div className="principes-inner">
        <div className="principes-head">
          <p className="principes-intro">{n} principe{n > 1 ? 's' : ''} essentiel{n > 1 ? 's' : ''}</p>
          <button type="button" className="principes-toggle" aria-pressed={hideRules} onClick={() => setHideRules((h) => !h)}>
            {hideRules ? 'Afficher les règles' : 'Masquer les règles'}
          </button>
        </div>
        <ol className={`principes-list${hideRules ? ' rules-hidden' : ''}`}>
          {principes.map((p, i) => (
            <li key={p.id} className="principe">
              <div className="principe-head">
                <span className="principe-n" aria-hidden="true">{i + 1}</span>
                <h3 className="principe-titre">{p.titre}</h3>
              </div>
              {!hideRules && (
                <>
                  <Regle text={p.regle} />
                  {p.source && (
                    <p className="principe-source">
                      <span aria-hidden="true">§</span>
                      <span className="visually-hidden">Source : </span>
                      {p.source}
                    </p>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

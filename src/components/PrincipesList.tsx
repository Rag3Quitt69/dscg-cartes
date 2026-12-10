import type { Principe } from '../principes/library.ts';
import { RichText } from './RichText.tsx';

interface Props {
  principes: readonly Principe[];
}

/** The fiche's principles as a plain list, all visible at once, in file order. */
export function PrincipesList({ principes }: Props) {
  return (
    <div className="principes">
      <ol className="principes-list">
        {principes.map((p, i) => (
          <li key={p.id} className="principe">
            <span className="principe-n" aria-hidden="true">{i + 1}.</span>
            <div className="principe-body">
              <h3 className="principe-titre">{p.titre}</h3>
              <p className="principe-regle"><RichText text={p.regle} /></p>
              {p.source && <p className="principe-source">{p.source}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

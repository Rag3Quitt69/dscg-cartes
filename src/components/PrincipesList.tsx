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
              <Regle text={p.regle} />
              {p.source && <p className="principe-source">{p.source}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

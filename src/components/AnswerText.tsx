import { isNumericCell, parseAnswer } from '../cards/richText.ts';
import { RichText } from './RichText.tsx';

/** A card answer: paragraphs, bullet lists, numbered steps and simple tables, text unchanged. */
export function AnswerText({ text }: { text: string }) {
  return (
    <div className="answer-text">
      {parseAnswer(text).map((b, i) => {
        if (b.kind === 'text') return <p key={i}><RichText text={b.text} /></p>;
        if (b.kind === 'bullets')
          return (
            <ul key={i} className="answer-bullets">
              {b.items.map((item, j) => <li key={j}><RichText text={item} /></li>)}
            </ul>
          );
        if (b.kind === 'steps')
          return (
            <ol key={i} className="answer-steps">
              {b.items.map((s, j) => (
                <li key={j}>
                  <span className="answer-step-n" aria-hidden="true">{s.n}</span>
                  <span className="visually-hidden">{s.n}. </span>
                  <span><RichText text={s.text} /></span>
                </li>
              ))}
            </ol>
          );
        const [head, ...rows] = b.rows;
        return (
          <div key={i} className="answer-table-wrap">
            <table className="answer-table">
              {head && (
                <thead>
                  <tr>{head.map((c, j) => <th key={j}><RichText text={c} /></th>)}</tr>
                </thead>
              )}
              <tbody>
                {rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, k) => (
                      <td key={k} className={isNumericCell(c) ? 'num' : undefined}><RichText text={c} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

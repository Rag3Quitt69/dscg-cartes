import { chapterLabel } from '../cards/catalog.ts';
import { Link } from 'react-router-dom';
import { FicheDoneBox } from '../components/FicheDoneBox.tsx';
import { useAppData } from '../data/AppData.tsx';
import { hasFiche } from '../fiches/fiches.ts';
import { ficheShelves, shortDay, toggleFicheDone } from '../fiches/library.ts';
import { studyDayKey } from '../scheduler/day.ts';

export function FichesScreen() {
  const { catalog, settings, updateSettings } = useAppData();
  const shelves = ficheShelves(catalog.tree, hasFiche);
  const done = settings.fichesFaites;
  const toggle = (deckId: string) =>
    void updateSettings({ fichesFaites: toggleFicheDone(done, deckId, studyDayKey(new Date(), settings.dayStartHour)) });

  return (
    <main className="screen">
      <h1 className="screen-title">Fiches</h1>
      {shelves.length === 0 && <p className="muted">Les fiches de révision apparaîtront ici avec leurs chapitres.</p>}
      {shelves.map((shelf) => {
        const doneCount = shelf.fiches.filter((f) => f.deckId in done).length;
        return (
          <section key={shelf.ue} className="ue">
            <div className="ue-head">
              <div className="label">
                {shelf.ue} · {doneCount}/{shelf.fiches.length} faite{doneCount > 1 ? 's' : ''}
              </div>
              <h2>{shelf.ueTitre}</h2>
              <div
                className="progress"
                role="progressbar"
                aria-label={`Fiches faites en ${shelf.ue}`}
                aria-valuemin={0}
                aria-valuemax={shelf.fiches.length}
                aria-valuenow={doneCount}
              >
                <span style={{ width: `${shelf.fiches.length ? (100 * doneCount) / shelf.fiches.length : 0}%` }} />
              </div>
            </div>
            <ul className="panel rows fiche-list">
              {shelf.fiches.map((f) => {
                const day = done[f.deckId];
                return (
                  <li key={f.deckId} className={`row-split${day ? ' fiche-done' : ''}`}>
                    <FicheDoneBox done={!!day} title={f.titre} onToggle={() => toggle(f.deckId)} />
                    <Link className="row" to={`/fiches/${f.deckId}`}>
                      <span className="row-main">
                        <span className="label">
                          {chapterLabel(f.chapitre)}
                          {day && <span className="fiche-day"> · faite le {shortDay(day)}</span>}
                        </span>
                        <span className="row-title">{f.titre}</span>
                      </span>
                      <span className="chevron" aria-hidden="true">›</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

import { chapterLabel } from '../cards/catalog.ts';
import { useAppData } from '../data/AppData.tsx';
import { exerciseShelves, type DriveDoc, type StatutCorrige } from '../exercices/library.ts';
import { exercices } from '../exercices/load.ts';

function DocLink({ doc, label, kind }: { doc: DriveDoc | undefined; label: string; kind: 'enonce' | 'corrige' }) {
  if (!doc) return null;
  return (
    <a className={`doc-link ${kind}`} href={doc.url} target="_blank" rel="noopener noreferrer" title={doc.nom}>
      <span className="doc-link-icon" aria-hidden="true">{kind === 'enonce' ? '¶' : '✓'}</span>
      {label}
    </a>
  );
}

const STATUT: Record<StatutCorrige, string> = { prof: 'Corrigé du prof', 'a-valider': 'À valider en cours' };

/** Exercise statements and their solutions, by UE then chapter, as soft cards like the principles. */
export function ExercicesScreen() {
  const { catalog } = useAppData();
  const shelves = exerciseShelves(exercices, catalog.tree);

  return (
    <main className="screen">
      <h1 className="screen-title">Exercices</h1>
      <p className="muted exo-note">Les documents s’ouvrent dans ton Google Drive : il faut du réseau et ton compte Google.</p>
      {shelves.length === 0 && <p className="muted">Tes exercices apparaîtront ici, rangés par UE et par chapitre.</p>}
      {shelves.map((shelf) => (
        <section key={shelf.ue} className="ue">
          <div className="ue-head">
            <div className="label">{shelf.ue}</div>
            {shelf.ueTitre && <h2>{shelf.ueTitre}</h2>}
          </div>
          {shelf.chapters.map((ch) => (
            <section key={ch.chapitre ?? 'autres'} className="exo-chapter">
              <div className="exo-chapter-head">
                <span className="principe-n exo-chapter-n" aria-hidden="true">{ch.chapitre ?? '·'}</span>
                <div className="exo-chapter-text">
                  <div className="label">{ch.chapitre === null ? 'Autres' : chapterLabel(ch.chapitre)}</div>
                  {ch.titre && <h3>{ch.titre}</h3>}
                </div>
              </div>
              <ul className="exo-list">
                {ch.exercices.map((ex) => (
                  <li key={ex.id} className="exo-card">
                    <div className="exo-card-head">
                      <h4 className="exo-title">{ex.titre}</h4>
                      {ex.corrige && ex.statutCorrige && (
                        <span className={`exo-statut ${ex.statutCorrige}`}>{STATUT[ex.statutCorrige]}</span>
                      )}
                    </div>
                    <div className="exo-links">
                      <DocLink doc={ex.enonce} label="Énoncé" kind="enonce" />
                      <DocLink doc={ex.corrige} label="Corrigé" kind="corrige" />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      ))}
    </main>
  );
}

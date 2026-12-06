import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CHRONICLE_CATEGORIES, getMonument, MONUMENTS, type Monument } from '../content/monuments';
import { FINAL_CHRONICLE, type AbyssAudienceScript, type AbyssProgress } from '../content/abyss';
import { hasCompleteChronicle, HISPANIA_CHAPTERS } from '../content/hispaniaHistory';
import { getWorldPresentation } from '../content/worldPresentations';
import { eventNpcPortrait } from '../game/sprites/eventNpcs';
import { monumentPortrait } from '../game/sprites/monuments';
import '../styles/chronicles.css';

export function Chronicles({ read, abyss, onVisit, onClose }: {
  read: Readonly<Record<string, boolean>>;
  abyss: AbyssProgress;
  onVisit: () => void;
  onClose: () => void;
}) {
  const revealed = abyss === 'revealed';
  const pages: BookPage[] = MONUMENTS.filter(monument => read[monument.id] === true).map(monument => ({
    id: monument.id, title: monument.title, category: CHRONICLE_CATEGORIES[monument.category],
    paragraphs: [monument.inscription], portrait: () => monumentPortrait(monument),
  }));
  const inscriptionCount = pages.length;
  if (revealed) pages.push({
    id: 'abyss', title: 'El autor de las Crónicas', category: 'El verdadero Abismo',
    paragraphs: [FINAL_CHRONICLE], portrait: () => eventNpcPortrait('merchant_bot'),
  });
  return <ChronicleBook title="Crónicas de Hispania" pages={pages}
    summary={`${inscriptionCount}/${MONUMENTS.length} inscripciones leídas`}
    appendix={<ChronicleMapProgress read={read} />}
    onVisit={abyss !== 'unseen' ? onVisit : undefined} onClose={onClose} />;
}

function ChronicleMapProgress({ read }: { read: Readonly<Record<string, boolean>> }) {
  const counts = new Map<number, { total: number; read: number }>();
  for (const monument of MONUMENTS) {
    const count = counts.get(monument.map) ?? { total: 0, read: 0 };
    count.total++;
    if (read[monument.id] === true) count.read++;
    counts.set(monument.map, count);
  }
  return (
    <details className="chronicle-map-progress">
      <summary>Progreso por mapa</summary>
      <p>Inscripciones leídas en la ruta normal.</p>
      <dl>
        {[...counts].sort(([a], [b]) => a - b).map(([map, count]) => {
          return (
            <div key={map} data-complete={count.read === count.total}>
              <dt>{getWorldPresentation(map).name}</dt>
              <dd>{count.read} de {count.total}</dd>
            </div>
          );
        })}
      </dl>
    </details>
  );
}

export function HispaniaHistory({ read, abyss, onClose }: {
  read: Readonly<Record<string, boolean>>;
  abyss: AbyssProgress;
  onClose: () => void;
}) {
  if (!hasCompleteChronicle(read, abyss)) return null;
  const pages = HISPANIA_CHAPTERS.map(chapter => ({
    id: chapter.number,
    title: chapter.title,
    category: `Capítulo ${chapter.number}`,
    paragraphs: chapter.paragraphs,
    portrait: () => {
      const monument = getMonument(chapter.illustration);
      return monument ? monumentPortrait(monument) : undefined;
    },
  }));
  return <ChronicleBook title="Historia completa de Hispania" summary={`${pages.length} capítulos`}
    pages={pages} onClose={onClose} complete />;
}

type BookPage = {
  id: string;
  title: string;
  category: string;
  paragraphs: readonly string[];
  portrait?: () => string | undefined;
};

function ChronicleBook({ title, summary, pages, appendix, onVisit, onClose, complete = false }: {
  title: string;
  summary: string;
  pages: readonly BookPage[];
  appendix?: ReactNode;
  onVisit?: () => void;
  onClose: () => void;
  complete?: boolean;
}) {
  const [bookPage, setBookPage] = useState(0);
  const [indexOpen, setIndexOpen] = useState(false);
  const indexButton = useRef<HTMLButtonElement>(null);
  const indexPanel = useRef<HTMLElement>(null);
  const pageCount = pages.length;
  const index = Math.min(bookPage, Math.max(0, pageCount - 1));
  const page = pages[index];
  const showIndex = indexOpen && pageCount > 1;
  const portrait = page?.portrait?.();

  useEffect(() => {
    if (showIndex) indexPanel.current?.focus();
  }, [showIndex]);

  const closeIndex = () => {
    setIndexOpen(false);
    indexButton.current?.focus();
  };
  const groups = new Map<string, { page: BookPage; position: number }[]>();
  if (showIndex) {
    pages.forEach((entry, position) => {
      const heading = complete ? 'Capítulos de Hispania' : entry.category;
      const item = { page: entry, position };
      const siblings = groups.get(heading);
      if (siblings) siblings.push(item);
      else groups.set(heading, [item]);
    });
  }

  return (
    <div className="screen">
      <div className="screen-content chronicles" data-complete={complete} onKeyDown={event => {
        if (event.key === 'Escape' && showIndex) {
          event.preventDefault();
          closeIndex();
        }
      }}>
        <h2 className="section-title">{title}</h2>
        <p className="chronicles-progress">{summary}</p>
        <div className="chronicle-book">
          <div className="chronicle-leaf chronicle-plate">
            {page && <span className="chronicle-section">{page.category}</span>}
            {portrait && <img src={portrait} alt="" />}
            {page && <span className="chronicle-folio" aria-live="polite">{complete ? 'Capítulo' : 'Página'} {index + 1} de {pageCount}</span>}
          </div>
          {showIndex ? (
            <nav id="chronicle-index" aria-label="Índice del tomo" className="chronicle-leaf chronicle-index" ref={indexPanel} tabIndex={-1}>
              {Array.from(groups, ([heading, entries]) => (
                <section key={heading}>
                  <h3>{heading}</h3>
                  <ol>
                    {entries.map(({ page: entry, position }) => (
                      <li key={entry.id}>
                        <button type="button" aria-current={index === position ? 'page' : undefined} onClick={() => {
                          setBookPage(position);
                          closeIndex();
                        }}>
                          <span>{entry.title}</span><span>{complete ? entry.id : position + 1}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </nav>
          ) : (
            <article className="chronicle-leaf chronicle-text" key={page?.id ?? 'empty'} tabIndex={complete ? 0 : undefined}>
              {page ? <><h3>{page.title}</h3>{page.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</>
                : <p>Aún no has leído ninguna inscripción.</p>}
            </article>
          )}
        </div>
        {pageCount > 1 && <nav aria-label={complete ? 'Capítulos de Hispania' : 'Páginas del tomo'} className="chronicle-navigation">
          <button type="button" className="menu-btn" disabled={showIndex || index === 0} onClick={() => setBookPage(index - 1)}>Anterior</button>
          <button type="button" className="menu-btn" ref={indexButton} aria-expanded={showIndex}
            aria-controls={showIndex ? 'chronicle-index' : undefined}
            onClick={() => showIndex ? closeIndex() : setIndexOpen(true)}>
            {showIndex ? 'Volver a la página' : 'Índice'}
          </button>
          <button type="button" className="menu-btn" disabled={showIndex || index === pageCount - 1} onClick={() => setBookPage(index + 1)}>Siguiente</button>
        </nav>}
        {appendix}
        <div className="screen-actions">
          {onVisit && <button type="button" className="menu-btn" onClick={onVisit}>Regresar al Abismo</button>}
          <button type="button" className="menu-btn" onClick={onClose}>Cerrar el tomo</button>
        </div>
      </div>
    </div>
  );
}

export function AbyssAudience({ script, line, interactKey, onAdvance }: {
  script: AbyssAudienceScript;
  line: number;
  interactKey: string;
  onAdvance: () => void;
}) {
  const revealed = line >= script.revealAt;
  return (
    <dialog className="inscription-dialog abyss-audience" data-revealed={revealed} aria-labelledby="abyss-speaker"
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal(); }}
      onCancel={event => event.preventDefault()}
      onKeyDown={event => {
        if (event.code !== interactKey || event.repeat || event.code === 'Enter' || event.code === 'Space') return;
        event.preventDefault();
        onAdvance();
      }}>
      {revealed && <img src={eventNpcPortrait('merchant_bot')} alt="" />}
      <h2 id="abyss-speaker">{revealed ? 'KRONOS' : '???'}</h2>
      <p aria-live="polite">{script.lines[line]}</p>
      <button type="button" className="menu-btn" onClick={onAdvance}>
        {script.kind === 'homecoming' ? 'Cerrar' : line === script.lines.length - 1 ? 'Despedirse' : 'Continuar'}
      </button>
    </dialog>
  );
}

export function InscriptionDialog({ monument, comment, unlocked, onClose }: {
  monument: Monument;
  comment?: string;
  unlocked: readonly string[];
  onClose: () => void;
}) {
  return (
    <dialog className="inscription-dialog monument-page" aria-labelledby="inscription-title"
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal(); }}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <article className="monument-page-paper">
        <img src={monumentPortrait(monument)} alt="" />
        <div>
          <div className="monument-page-category">{CHRONICLE_CATEGORIES[monument.category]}</div>
          <h2 id="inscription-title">{monument.title}</h2>
          <p>{monument.inscription}</p>
          {comment && <blockquote className="inscription-comment">
            <cite>Kronos</cite><p>{comment}</p>
          </blockquote>}
          {unlocked.length > 0 && <p className="inscription-unlocks" role="status">Logros desbloqueados · {unlocked.join(' · ')}</p>}
          <button type="button" className="menu-btn" onClick={onClose}>Continuar</button>
        </div>
      </article>
    </dialog>
  );
}

export function GardenNote({ message, onClose }: { message: { title: string; text: string }; onClose: () => void }) {
  return (
    <dialog className="inscription-dialog monument-page" aria-labelledby="garden-note-title"
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal(); }}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <article className="monument-page-paper garden-note-paper">
        <div>
          <div className="monument-page-category">Invernadero Sellado</div>
          <h2 id="garden-note-title">{message.title}</h2>
          <p>{message.text}</p>
          <button type="button" className="menu-btn" onClick={onClose}>Continuar</button>
        </div>
      </article>
    </dialog>
  );
}

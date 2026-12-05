import { useState } from 'react';
import { CHRONICLE_CATEGORIES, getMonument, MONUMENTS, type Monument } from '../content/monuments';
import { ABYSS_DIALOGUE, ABYSS_REVEAL_LINE, FINAL_CHRONICLE, type AbyssProgress } from '../content/abyss';
import { hasCompleteChronicle, HISPANIA_CHAPTERS } from '../content/hispaniaHistory';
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
  const pages: BookPage[] = MONUMENTS.filter(monument => read[monument.id]).map(monument => ({
    id: monument.id, title: monument.title, category: CHRONICLE_CATEGORIES[monument.category],
    paragraphs: [monument.inscription], portrait: () => monumentPortrait(monument),
  }));
  if (revealed) pages.push({
    id: 'abyss', title: 'El autor de las Crónicas', category: 'El verdadero Abismo',
    paragraphs: [FINAL_CHRONICLE], portrait: () => eventNpcPortrait('merchant_bot'),
  });
  return <ChronicleBook title="Crónicas de Hispania" pages={pages}
    summary={`${pages.length}/${MONUMENTS.length + Number(revealed)} entradas descubiertas`}
    onVisit={abyss !== 'unseen' ? onVisit : undefined} onClose={onClose} />;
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

function ChronicleBook({ title, summary, pages, onVisit, onClose, complete = false }: {
  title: string;
  summary: string;
  pages: readonly BookPage[];
  onVisit?: () => void;
  onClose: () => void;
  complete?: boolean;
}) {
  const [bookPage, setBookPage] = useState(0);
  const pageCount = pages.length;
  const index = Math.min(bookPage, Math.max(0, pageCount - 1));
  const page = pages[index];
  const portrait = page?.portrait?.();
  return (
    <div className="screen">
      <div className="screen-content chronicles" data-complete={complete}>
        <h2 className="section-title">{title}</h2>
        <p className="chronicles-progress">{summary}</p>
        <div className="chronicle-book">
          <div className="chronicle-leaf chronicle-plate">
            {page && <span className="chronicle-section">{page.category}</span>}
            {portrait && <img src={portrait} alt="" />}
            {page && <span className="chronicle-folio" aria-live="polite">{complete ? 'Capítulo' : 'Página'} {index + 1} de {pageCount}</span>}
          </div>
          <article className="chronicle-leaf chronicle-text" key={page?.id ?? 'empty'} tabIndex={complete ? 0 : undefined}>
            {page ? <><h3>{page.title}</h3>{page.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</>
              : <p>Aún no has leído ninguna inscripción.</p>}
          </article>
        </div>
        {pageCount > 1 && <nav aria-label={complete ? 'Capítulos de Hispania' : 'Páginas del tomo'} className="chronicle-navigation">
          <button type="button" className="menu-btn" disabled={index === 0} onClick={() => setBookPage(index - 1)}>Anterior</button>
          <select aria-label={complete ? 'Ir a un capítulo' : 'Ir a una historia'} className="menu-btn" value={index} onChange={event => setBookPage(Number(event.target.value))}>
            {pages.map((entry, i) => <option value={i} key={entry.id}>{complete ? `${entry.category} · ${entry.title}` : entry.title}</option>)}
          </select>
          <button type="button" className="menu-btn" disabled={index === pageCount - 1} onClick={() => setBookPage(index + 1)}>Siguiente</button>
        </nav>}
        <div className="screen-actions">
          {onVisit && <button type="button" className="menu-btn" onClick={onVisit}>Regresar al Abismo</button>}
          <button type="button" className="menu-btn" onClick={onClose}>Cerrar el tomo</button>
        </div>
      </div>
    </div>
  );
}

export function AbyssAudience({ line, interactKey, onAdvance, returningAsKronos = false }: {
  line: number;
  interactKey: string;
  onAdvance: () => void;
  returningAsKronos?: boolean;
}) {
  const revealed = returningAsKronos || line >= ABYSS_REVEAL_LINE;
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
      <p aria-live="polite">{returningAsKronos ? 'Siempre es agradable volver a casa.' : ABYSS_DIALOGUE[line]}</p>
      <button type="button" className="menu-btn" onClick={onAdvance}>
        {returningAsKronos ? 'Cerrar' : line === ABYSS_DIALOGUE.length - 1 ? 'Despedirse' : 'Continuar'}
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

import { useState } from 'react';
import { CHRONICLE_CATEGORIES, MONUMENTS, type Monument } from '../content/monuments';
import { ABYSS_DIALOGUE, ABYSS_REVEAL_LINE, FINAL_CHRONICLE, type AbyssProgress } from '../content/abyss';
import { eventNpcPortrait } from '../game/sprites/eventNpcs';
import { monumentPortrait } from '../game/sprites/monuments';
import '../styles/chronicles.css';

export function Chronicles({ read, abyss, onVisit, onClose }: {
  read: Readonly<Record<string, boolean>>;
  abyss: AbyssProgress;
  onVisit: () => void;
  onClose: () => void;
}) {
  const [bookPage, setBookPage] = useState(0);
  const revealed = abyss === 'revealed';
  const pages = MONUMENTS.filter(monument => read[monument.id]).map(monument => ({
    id: monument.id, title: monument.title, category: CHRONICLE_CATEGORIES[monument.category],
    text: monument.inscription, monument,
  }));
  const pageCount = pages.length + Number(revealed);
  const index = Math.min(bookPage, Math.max(0, pageCount - 1));
  const finalPage = revealed && index === pages.length;
  const page = finalPage
    ? { title: 'El autor de las Crónicas', category: 'El verdadero Abismo', text: FINAL_CHRONICLE }
    : pages[index];
  const portrait = finalPage ? eventNpcPortrait('merchant_bot')
    : pages[index] ? monumentPortrait(pages[index].monument) : undefined;
  return (
    <div className="screen">
      <div className="screen-content chronicles">
        <h2 className="section-title">Crónicas de Hispania</h2>
        <p className="chronicles-progress">{pageCount}/{MONUMENTS.length + Number(revealed)} entradas descubiertas</p>
        <div className="chronicle-book">
          <div className="chronicle-leaf chronicle-plate">
            {page && <span className="chronicle-section">{page.category}</span>}
            {portrait && <img src={portrait} alt="" />}
            {page && <span className="chronicle-folio" aria-live="polite">Página {index + 1} de {pageCount}</span>}
          </div>
          <article className="chronicle-leaf chronicle-text" key={finalPage ? 'abyss' : pages[index]?.id ?? 'empty'}>
            {page ? <><h3>{page.title}</h3><p>{page.text}</p></>
              : <p>Aún no has leído ninguna inscripción.</p>}
          </article>
        </div>
        {pageCount > 1 && <nav aria-label="Páginas del tomo" className="chronicle-navigation">
          <button type="button" className="menu-btn" disabled={index === 0} onClick={() => setBookPage(index - 1)}>Anterior</button>
          <select aria-label="Ir a una historia" className="menu-btn" value={index} onChange={event => setBookPage(Number(event.target.value))}>
            {pages.map((entry, i) => <option value={i} key={entry.id}>{entry.title}</option>)}
            {revealed && <option value={pages.length}>El autor de las Crónicas</option>}
          </select>
          <button type="button" className="menu-btn" disabled={index === pageCount - 1} onClick={() => setBookPage(index + 1)}>Siguiente</button>
        </nav>}
        <div className="screen-actions">
          {abyss !== 'unseen' && <button type="button" className="menu-btn" onClick={onVisit}>Regresar al Abismo</button>}
          <button type="button" className="menu-btn" onClick={onClose}>Cerrar el tomo</button>
        </div>
      </div>
    </div>
  );
}

export function AbyssAudience({ line, interactKey, onAdvance }: {
  line: number;
  interactKey: string;
  onAdvance: () => void;
}) {
  const revealed = line >= ABYSS_REVEAL_LINE;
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
      <p aria-live="polite">{ABYSS_DIALOGUE[line]}</p>
      <button type="button" className="menu-btn" onClick={onAdvance}>
        {line === ABYSS_DIALOGUE.length - 1 ? 'Despedirse' : 'Continuar'}
      </button>
    </dialog>
  );
}

export function InscriptionDialog({ monument, unlocked, onClose }: {
  monument: Monument;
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
          {unlocked.length > 0 && <p className="inscription-unlocks" role="status">Logros desbloqueados · {unlocked.join(' · ')}</p>}
          <button type="button" className="menu-btn" onClick={onClose}>Continuar</button>
        </div>
      </article>
    </dialog>
  );
}

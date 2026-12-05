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
  const count = MONUMENTS.filter(monument => read[monument.id]).length;
  const revealed = abyss === 'revealed';
  return (
    <div className="screen">
      <div className="screen-content chronicles">
        <h2 className="section-title">Crónicas de Hispania</h2>
        <p>{count + Number(revealed)}/{MONUMENTS.length + Number(revealed)} entradas descubiertas</p>
        {count === 0 && !revealed && <p>Aún no has leído ninguna inscripción.</p>}
        <div className="list-scroll chronicle-categories">
          {Object.entries(CHRONICLE_CATEGORIES).map(([category, name]) => {
            const entries = MONUMENTS.filter(monument => monument.category === category);
            const discovered = entries.filter(monument => read[monument.id]);
            if (discovered.length === 0) return null;
            return (
              <details key={category} className="chronicle-category">
                <summary>{name} <span>{discovered.length}/{entries.length}</span></summary>
                {discovered.map(monument => (
                  <article className="chronicle-entry" key={monument.id}>
                    <img src={monumentPortrait(monument)} alt="" />
                    <div><h3>{monument.title}</h3><p>{monument.inscription}</p></div>
                  </article>
                ))}
              </details>
            );
          })}
          {revealed && (
            <details className="chronicle-category">
              <summary>El verdadero Abismo <span>1/1</span></summary>
              <article className="chronicle-entry">
                <img src={eventNpcPortrait('merchant_bot')} alt="" />
                <div><h3>El autor de las Crónicas</h3><p>{FINAL_CHRONICLE}</p></div>
              </article>
            </details>
          )}
        </div>
        <div className="screen-actions">
          {abyss !== 'unseen' && <button type="button" className="menu-btn" onClick={onVisit}>Regresar al Abismo</button>}
          <button type="button" className="menu-btn" onClick={onClose}>Volver</button>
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
    <dialog className="inscription-dialog" aria-labelledby="inscription-title"
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal(); }}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <img src={monumentPortrait(monument)} alt="" />
      <h2 id="inscription-title">{monument.title}</h2>
      <p>{monument.inscription}</p>
      {unlocked.length > 0 && <p className="inscription-unlocks" role="status">Logros desbloqueados · {unlocked.join(' · ')}</p>}
      <button type="button" className="menu-btn" onClick={onClose}>Continuar</button>
    </dialog>
  );
}

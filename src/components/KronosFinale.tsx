import { KRONOS_ID } from '../content/kronos';
import { CharacterPortrait } from './CharacterPortrait';
import '../styles/kronos-finale.css';

export function KronosFinale({ won, fell }: { won: boolean; fell: boolean }) {
  const title = won ? 'El Abismo prevalece' : fell ? 'El Abismo te reclama' : 'Retirada al Abismo';
  return (
    <header className="kronos-finale" data-fell={fell || undefined}>
      <div className="kronos-finale-art" aria-hidden="true">
        <div className="kronos-finale-rift" />
        <CharacterPortrait id={KRONOS_ID} />
      </div>
      <div>
        <span className="kronos-finale-result">{won ? 'Victoria de Kronos' : 'Fin de la partida'}</span>
        <h2 id="run-results-title" className="section-title">{title}</h2>
      </div>
    </header>
  );
}

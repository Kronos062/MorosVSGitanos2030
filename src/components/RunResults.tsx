import type { ReactNode } from 'react';
import { CharacterPortrait } from './CharacterPortrait';
import { KronosFinale } from './KronosFinale';
import type { CharacterDef } from '../content/characters';
import { KRONOS_ID } from '../content/kronos';
import { formatPlaytime, type RunSnapshot } from '../game/runProgress';
import type { GameStats } from '../game/types';
import '../styles/run-results.css';

const number = new Intl.NumberFormat('es-ES');

interface RunResultsProps {
  stats: GameStats;
  snapshot: RunSnapshot;
  character: CharacterDef;
  newHighScore: boolean;
  discoveries: { label: string; entries: string[] }[];
  onEndless?: () => void;
  onRetry: () => void;
  onMenu: () => void;
  children?: ReactNode;
}

export function RunResults({
  stats, snapshot, character, newHighScore, discoveries, onEndless, onRetry, onMenu, children,
}: RunResultsProps) {
  const won = snapshot.won;
  const practice = snapshot.origin !== undefined && snapshot.origin !== 'public';
  const fell = !won && stats.hp <= 0;
  const kronos = character.id === KRONOS_ID;
  const groups = discoveries.filter(group => group.entries.length > 0);
  const totals = [
    { label: 'Tiempo de juego', value: formatPlaytime(snapshot.playedMs) },
    { label: 'Bajas', value: number.format(snapshot.kills) },
    { label: 'Jefes derrotados', value: number.format(snapshot.bosses) },
    { label: 'Salas despejadas en este mapa', value: `${stats.roomsCleared}/${stats.roomsTotal}` },
  ];

  return (
    <>
      <div className="screen" role="dialog" aria-modal="true" aria-labelledby="run-results-title" inert={!!children}>
        <div className={`screen-content run-results${kronos ? ' kronos-results' : ''}`} data-outcome={won ? 'victory' : fell ? 'defeat' : 'retreat'}>
          {kronos ? <KronosFinale won={won} fell={fell} /> : (
            <header className="run-results-header">
              <div className="run-results-portrait"><CharacterPortrait id={character.id} /></div>
              <div>
                <p>{character.name}</p>
                <h2 id="run-results-title">{won ? 'Victoria' : fell ? 'Caída en las calles' : 'Retirada'}</h2>
              </div>
            </header>
          )}

          <p className="run-results-location">
            {stats.biomeName} · Mapa {stats.mapNumber}/{stats.totalMaps} · Ciclo {snapshot.cycle}
            {practice && ' · Partida de prueba sin progreso guardado'}
          </p>

          <div className="run-results-body" data-discoveries={groups.length > 0 || undefined}>
            <div className="run-results-totals">
              <dl className="run-results-featured">
                <div>
                  <dt>Puntuación</dt>
                  <dd>{number.format(stats.score)}</dd>
                  {!practice && newHighScore && <dd className="run-results-record">Nuevo récord</dd>}
                </div>
                <div>
                  <dt>{practice ? 'Monedas de prueba' : 'Monedas ganadas para el perfil'}</dt>
                  <dd><span className="coin-mark" aria-hidden="true">M</span> {number.format(snapshot.gold)}</dd>
                  {!!stats.victoryGoldBonus && <dd className="run-results-bonus">
                    Incluye {number.format(stats.victoryGoldBonus)} del bono de La Gran Cacería
                  </dd>}
                </div>
              </dl>
              <dl className="run-results-metrics">
                {totals.map(({ label, value }) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </div>
            {groups.length > 0 && (
              <section className="run-results-discoveries" aria-labelledby="run-results-discoveries-title">
                <h3 id="run-results-discoveries-title">Hallazgos de la partida</h3>
                {groups.map(({ label, entries }) => (
                  <div key={label}>
                    <h4>{label}</h4>
                    <ul>{entries.map((name, i) => <li key={i}>{name}</li>)}</ul>
                  </div>
                ))}
              </section>
            )}
          </div>

          <div className="run-results-actions">
            {onEndless && <button type="button" className="menu-btn primary" onClick={onEndless}>Continuar · Ciclo {snapshot.cycle + 1}</button>}
            <button type="button" className={onEndless ? 'menu-btn' : 'menu-btn primary'} onClick={onRetry}>Reintentar</button>
            <button type="button" className="menu-btn" onClick={onMenu}>Menú</button>
          </div>
        </div>
      </div>
      {children}
    </>
  );
}

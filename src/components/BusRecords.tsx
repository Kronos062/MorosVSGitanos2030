import { useState } from 'react';
import { CHARACTERS, getCharacter } from '../content/characters';
import { WEAPON_LEGACIES } from '../content/weaponLegacies';
import { audio } from '../game/audio';
import { ACHIEVEMENTS } from '../game/achievements';
import type { SaveData } from '../game/persistence';
import { LEGACY_KINDS, LEGACY_LEVEL_MS } from '../game/runProgress';
import { CharacterPortrait } from './CharacterPortrait';
import { LegacyMark } from './DragonLegacy';
import '../styles/records.css';

const TABS = [['scores', 'Clasificación'], ['history', 'Historial'], ['mastery', 'Dominio'], ['achievements', 'Logros']] as const;
const number = new Intl.NumberFormat('es-ES');

function playtime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${number.format(hours)} h ${minutes} min` : `${minutes} min ${seconds % 60} s`;
}

export function BusRecords({ save, onClose }: { save: Pick<SaveData, 'highScores' | 'abyssScores' | 'abyss' | 'progress'>; onClose: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('scores');
  const [scores, setScores] = useState<'standard' | 'abyss'>('standard');
  const { progress } = save;
  const highScores = scores === 'abyss' && save.abyss === 'revealed' ? save.abyssScores : save.highScores;
  const unlocked = ACHIEVEMENTS.filter(({ id }) => progress.achievements[id]).length;
  const characters = CHARACTERS.map(character => ({
    character, runs: progress.characterRuns[character.id] ?? 0,
  })).filter(item => item.runs > 0).sort((a, b) => b.runs - a.runs);

  const history = [
    ['Partidas registradas', number.format(progress.runs)],
    ['Victorias', number.format(progress.wins)],
    ['Tiempo de juego', playtime(progress.playedMs)],
    ['Bajas', number.format(progress.kills)],
    ['Jefes derrotados', number.format(progress.bosses)],
    ['Monedas ganadas', number.format(progress.gold)],
    ['Mejor ciclo', progress.bestCycle > 0 ? number.format(progress.bestCycle) : '—'],
  ];

  return (
    <div className="screen">
      <div className="screen-content records-screen">
        <h2 className="section-title">Puntuaciones</h2>
        <nav className="records-nav" aria-label="Registros del jugador">
          {TABS.map(([id, label]) => (
            <button type="button" className={tab === id ? 'menu-btn primary' : 'menu-btn'} key={id}
              aria-pressed={tab === id} onClick={() => { audio.play('button'); setTab(id); }}>{label}</button>
          ))}
        </nav>

        {tab === 'scores' && (
          <section aria-label="Mejores puntuaciones" className="highscores-list">
            {save.abyss === 'revealed' && <nav className="records-nav" aria-label="Clasificaciones">
              <button type="button" className="menu-btn" aria-pressed={scores === 'standard'} onClick={() => setScores('standard')}>General</button>
              <button type="button" className="menu-btn" aria-pressed={scores === 'abyss'} onClick={() => setScores('abyss')}>Kronos</button>
            </nav>}
            {highScores.length === 0 ? <p>Aún no hay puntuaciones registradas.</p> : highScores.map((score, index) => (
              <div key={`${score.date}-${index}`} className="highscore-row">
                <span className="highscore-rank">#{index + 1}</span>
                <span>{getCharacter(score.characterId).name} · Ol. {score.wave} · {number.format(score.kills)} bajas</span>
                <strong className="highscore-value">{number.format(score.score)}</strong>
              </div>
            ))}
          </section>
        )}

        {tab === 'history' && (
          <section aria-label="Historial acumulado">
            {progress.runs === 0 && <p>El historial empieza a registrarse con tu próxima partida.</p>}
            <dl className="records-totals">
              {history.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            {characters.length > 0 && <>
              <h3 className="records-subtitle">Personajes más jugados</h3>
              <ul className="records-characters">
                {characters.map(({ character, runs }) => (
                  <li key={character.id}>
                    <span><CharacterPortrait id={character.id} variant="idle" /> {character.name}</span>
                    <strong>{number.format(runs)} {runs === 1 ? 'partida' : 'partidas'}</strong>
                  </li>
                ))}
              </ul>
            </>}
          </section>
        )}

        {tab === 'mastery' && (
          <section aria-label="Dominio de legados">
            <p className="records-note">Cada cinco minutos de juego con un arma del legado en mano suman un nivel de dominio. El dominio es una estadística.</p>
            <ul className="records-mastery">
              {LEGACY_KINDS.map(kind => {
                const legacy = WEAPON_LEGACIES[kind];
                const time = progress.legacyMs[kind] ?? 0;
                const level = Math.floor(time / LEGACY_LEVEL_MS);
                return <li key={kind}>
                  <h3 style={{ color: legacy.color }}><LegacyMark kind={kind} /> {legacy.name}</h3>
                  <strong>Nivel {number.format(level)}</strong>
                  <progress value={time % LEGACY_LEVEL_MS} max={LEGACY_LEVEL_MS} style={{ color: legacy.color }}
                    aria-label={`Progreso de ${legacy.name} hasta el nivel ${level + 1}`} />
                  <small>{playtime(time)} de uso</small>
                </li>;
              })}
            </ul>
          </section>
        )}

        {tab === 'achievements' && (
          <section aria-labelledby="achievement-title">
            <h3 className="records-subtitle" id="achievement-title">Logros · {unlocked}/{ACHIEVEMENTS.length}</h3>
            <ul className="records-achievements">
              {ACHIEVEMENTS.map(({ id, name, description, legacy, hidden }) => {
                const earned = !!progress.achievements[id];
                return <li key={id} data-earned={earned}>
                  <span className="records-achievement-icon" aria-hidden="true">
                    {legacy ? <LegacyMark kind={legacy} /> : <i />}
                  </span>
                  <div>
                    <h4>{hidden && !earned ? 'Logro secreto' : name}</h4>
                    {(!hidden || earned) && <p>{description}</p>}
                    <small>{earned ? 'Conseguido' : 'Pendiente'}</small>
                  </div>
                </li>;
              })}
            </ul>
          </section>
        )}

        <footer className="records-footer">
          <button type="button" className="menu-btn" onClick={onClose}>Volver al autobús</button>
        </footer>
      </div>
    </div>
  );
}

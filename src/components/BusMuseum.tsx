import { useState } from 'react';
import { getBossPhases } from '../content/bosses';
import { ALTERNATE_BOSSES, BOSSES, SUNKEN_WARDEN, getEnemy } from '../content/enemies';
import { ARCHIVE_RELIC, CHANGED_RELICS, DIMENSION_RELICS, ECHO_RELIC, FORGE_RELIC, GARDEN_RELIC, getLegacyRelic, HOLLOW_SUN_RELIC, ITEMS, LEGACY_RELICS, MINUTE_RELIC, SUNKEN_RELIC, TRAVELLER_RELICS, VOID_RELIC } from '../content/items';
import { getRelicFamily, RELIC_FAMILIES } from '../content/relicFamilies';
import { PET_DEFS, PET_RARITY_COLORS, PET_RARITY_NAMES, getPet } from '../content/pets';
import { ANCESTRAL_RESONANCES } from '../content/ancestralResonances';
import { getWeaponLegacyKind, WEAPON_LEGACIES, type WeaponLegacyKind } from '../content/weaponLegacies';
import { RARITY_COLORS, WEAPON_BASES } from '../content/weapons';
import { ABYSS_WEAPON } from '../content/kronos';
import { WORLD_EVENTS, WORLD_EVENT_GROUPS } from '../content/worldEvents';
import { audio } from '../game/audio';
import type { SaveData } from '../game/persistence';
import { LegacyMark } from './DragonLegacy';
import { PetPortrait } from './PetPortrait';
import '../styles/museum.css';

const SECTIONS = [
  ['relics', 'Reliquias'], ['legacies', 'Legados'], ['resonances', 'Resonancias'], ['bosses', 'Jefes'], ['pets', 'Mascotas'], ['events', 'Eventos'],
] as const;
const RELIC_GROUPS = [
  { name: 'Ancestrales', entries: LEGACY_RELICS },
  { name: 'Hallazgos', entries: ITEMS },
];
const LEGACY_GROUPS = (Object.keys(WEAPON_LEGACIES) as WeaponLegacyKind[]).map(kind => ({
  kind, ...WEAPON_LEGACIES[kind], weapons: WEAPON_BASES.filter(weapon => getWeaponLegacyKind(weapon.id) === kind),
}));
const objectSprite = (id: string) => `${import.meta.env.BASE_URL}assets/sprites/objects/${id}.png`;
const relicSprites = new Set([...LEGACY_RELICS, ...TRAVELLER_RELICS, ECHO_RELIC, SUNKEN_RELIC].map(relic => relic.id));
const eventPercent = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 2 });
const eventDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
const DISCOVERIES = [
  { relic: ARCHIVE_RELIC, name: 'Archivo del Último Inventario',
    detail: 'Al abrir ocho cofres durante una partida, una pared falsa puede ceder en una sala despejada.',
    reward: 'Llave del Archivo y 45 monedas.' },
  { relic: MINUTE_RELIC, name: 'Andén del Minuto Perdido',
    detail: 'A partir del mapa 4, derrota al jefe en un máximo de 30 segundos y despeja su sala.',
    reward: 'Aguja del Minuto Perdido.' },
  { relic: GARDEN_RELIC, name: 'Invernadero Sellado',
    detail: 'Cruza dos mapas consecutivos sin perder vida por daño. Busca una celosía en la entrada del mapa siguiente.',
    reward: 'Semilla de Vidrio.' },
  { relic: FORGE_RELIC, name: 'Fragua de los Seis',
    detail: 'Reúne cinco armas distintas del mismo legado en una partida y supera las dos oleadas de la fragua.',
    reward: 'Broche del Temple y la reliquia de ese legado si aún te falta.' },
  { relic: ECHO_RELIC, name: 'Cámara de los Tres Ecos',
    detail: 'Recoge tres reliquias distintas de una misma familia en una partida y derrota a los guardianes de la cámara.',
    reward: 'Sigilo del Eco.' },
  { relic: SUNKEN_RELIC, name: 'Cripta de Bajamar',
    detail: 'Busca el umbral inundado en una sala despejada entre los mapas 5 y 9. Dentro te espera el Campanero Hundido.',
    reward: 'Brújula de Bajamar.' },
];

export function BusMuseum({ save, onArmory, onClose }: {
  save: Pick<SaveData, 'armory' | 'bestiary' | 'relics' | 'pets' | 'worldEvents' | 'abyss'>;
  onArmory: () => void;
  onClose: () => void;
}) {
  const [section, setSection] = useState<(typeof SECTIONS)[number][0]>('relics');
  const armoryWeapons = save.abyss === 'revealed' ? [...WEAPON_BASES, ABYSS_WEAPON] : WEAPON_BASES;
  const weaponsFound = armoryWeapons.filter(weapon => save.armory[weapon.id]).length;
  const secretRelics = [VOID_RELIC, ...DIMENSION_RELICS, ...CHANGED_RELICS, HOLLOW_SUN_RELIC, ...DISCOVERIES.map(entry => entry.relic)]
    .filter(relic => save.relics[relic.id]);
  const discoveries = DISCOVERIES.filter(entry => save.relics[entry.relic.id]);
  const bosses = [...BOSSES, ...[...ALTERNATE_BOSSES, SUNKEN_WARDEN].filter(boss => save.bestiary[boss.id])];

  return (
    <div className="screen">
      <div className="screen-content museum">
        <header className="museum-heading">
          <h2 className="section-title">Museo</h2>
        </header>
        <nav className="museum-nav" aria-label="Colecciones del museo">
          {SECTIONS.map(([id, label]) => (
            <button type="button" className={section === id ? 'menu-btn primary' : 'menu-btn'} key={id}
              aria-pressed={section === id} onClick={() => { audio.play('button'); setSection(id); }}>
              {label}
            </button>
          ))}
          <button type="button" className="menu-btn" onClick={onArmory}>Armas · {weaponsFound}/{armoryWeapons.length}</button>
        </nav>

        {section === 'relics' && (
          <section aria-label="Reliquias">
            {(secretRelics.length ? [...RELIC_GROUPS, { name: 'Secretas', entries: secretRelics }] : RELIC_GROUPS).map(({ name, entries }) => {
              const found = entries.filter(relic => save.relics[relic.id]).length;
              return <div key={name} className="museum-group">
                <h3>{name} <span>{found}/{entries.length}</span></h3>
                <div className="museum-grid">
                  {entries.map(relic => {
                    const discovered = !!save.relics[relic.id];
                    const legacy = getLegacyRelic(relic.id)?.legacy;
                    const family = getRelicFamily(relic);
                    return <article className="museum-entry" key={relic.id}>
                      <img className="museum-exhibit" src={objectSprite(relicSprites.has(relic.id) ? relic.id : 'pickup_relic')} alt="" loading="lazy" />
                      <div>
                        <h4 style={{ color: legacy ? WEAPON_LEGACIES[legacy].color : RARITY_COLORS[relic.rarity] }}>{relic.name}</h4>
                        <p>{relic.description}</p>
                        {family && <small style={{ color: RELIC_FAMILIES[family].color }}>{RELIC_FAMILIES[family].name} · </small>}
                        <small className="museum-state" data-found={discovered}>{discovered ? 'Registrada' : 'Por encontrar'}</small>
                        {legacy && (
                          <details>
                            <summary>Cómo encontrarla</summary>
                            <p>Consigue un arma de este legado en la ruta normal. Desde entonces, las reliquias de jefes o de cofres de armería y de jefe pueden ser de este legado.</p>
                            <p>Si es el primer legado que completas en la partida, también puedes conseguir su reliquia al superar la Fragua de los Seis.</p>
                          </details>
                        )}
                      </div>
                    </article>;
                  })}
                </div>
              </div>;
            })}
          </section>
        )}

        {section === 'legacies' && (
          <section className="museum-group" aria-labelledby="museum-legacy-title">
            <h3 id="museum-legacy-title">Legados y bonificaciones</h3>
            <div className="museum-grid">
              {LEGACY_GROUPS.map(({ kind, name, color, bonuses, weapons }) => {
                const discovered = weapons.filter(weapon => save.armory[weapon.id]);
                return <article className="museum-entry" key={kind}>
                  <span className="museum-exhibit"><LegacyMark kind={kind} /></span>
                  <div>
                    <h4 style={{ color }}>{name}</h4>
                    <small className="museum-state">{discovered.length}/{weapons.length} armas en la armería</small>
                    <ul>{bonuses.map(bonus => <li key={bonus.pieces}><strong>{bonus.pieces} armas</strong> · {bonus.name}</li>)}</ul>
                    {discovered.length > 0 && (
                      <details>
                        <summary>Armas descubiertas</summary>
                        <ul>{discovered.map(weapon => <li key={weapon.id}>{weapon.name}</li>)}</ul>
                      </details>
                    )}
                  </div>
                </article>;
              })}
            </div>
          </section>
        )}

        {section === 'resonances' && <MuseumResonances save={save} />}

        {section === 'bosses' && (
          <section className="museum-group" aria-labelledby="museum-boss-title">
            <h3 id="museum-boss-title">Jefes derrotados <span>{bosses.filter(boss => save.bestiary[boss.id] > 0).length}/{bosses.length}</span></h3>
            <div className="museum-grid">
              {bosses.map(boss => {
                const kills = save.bestiary[boss.id] ?? 0;
                return <article className="museum-entry" key={boss.id}>
                  <span className="museum-exhibit"><i className="museum-boss-mark" aria-hidden="true" style={{ color: kills ? boss.color : undefined }} /></span>
                  <div>
                    <h4>{kills ? boss.name : 'Jefe sin registrar'}</h4>
                    {kills > 0 ? <>
                      <p>{boss.lore}</p>
                      <small className="museum-state" data-found="true">{kills} {kills === 1 ? 'victoria' : 'victorias'}</small>
                      <details>
                        <summary>Fases de combate</summary>
                        <ul>{getBossPhases(boss.id).map(phase => (
                          <li key={phase.name}><strong>{phase.name}</strong> · {phase.description}
                            {!!phase.minAscensionLevel && <small> · Ascensión {phase.minAscensionLevel}+</small>}
                          </li>
                        ))}</ul>
                      </details>
                    </> : <p>Derrota a este jefe para abrir su ficha.</p>}
                  </div>
                </article>;
              })}
            </div>
          </section>
        )}

        {section === 'pets' && (
          <section className="museum-group" aria-labelledby="museum-pet-title">
            <h3 id="museum-pet-title">Mascotas <span>{PET_DEFS.filter(pet => save.pets[pet.id]).length}/{PET_DEFS.length}</span></h3>
            <div className="museum-grid">
              {PET_DEFS.map(pet => {
                const discovered = !!save.pets[pet.id];
                const hidden = pet.rarity === 'secret' && !discovered;
                return <article className="museum-entry" key={pet.id}>
                  <span className="museum-exhibit">{hidden ? <span className="museum-pet-unknown" aria-hidden="true">?</span> : <PetPortrait pet={pet} />}</span>
                  <div>
                    <h4 style={{ color: PET_RARITY_COLORS[pet.rarity] }}>{hidden ? 'Mascota desconocida' : pet.name}</h4>
                    {!hidden && <p>{pet.ability}</p>}
                    <small className="museum-state" data-found={discovered}>
                      {PET_RARITY_NAMES[pet.rarity]} · {discovered ? 'En tu colección' : 'Por obtener'}
                    </small>
                  </div>
                </article>;
              })}
            </div>
          </section>
        )}
        {section === 'events' && (
          <section className="museum-group" aria-labelledby="museum-event-title">
            <h3 id="museum-event-title">Eventos mundiales <span>{WORLD_EVENTS.filter(event => save.worldEvents[event.id]).length}/{WORLD_EVENTS.length}</span></h3>
            <div className="museum-grid">
              {WORLD_EVENT_GROUPS.flatMap(group => group.entries.map(event => {
                const seen = save.worldEvents[event.id];
                const chance = (group.end - group.start) / 100 / group.entries.length;
                return <article className="museum-entry" key={event.id}>
                  <span className="museum-exhibit" aria-hidden="true">
                    <i className="museum-event-mark" style={{ color: seen ? event.color : undefined }} />
                  </span>
                  <div>
                    <h4 style={{ color: seen ? event.color : undefined }}>{seen ? event.name : 'Evento por descubrir'}</h4>
                    <small className="museum-state">{group.name} · {eventPercent.format(chance)} al iniciar</small>
                    {seen && <>
                      <p>{event.description}</p>
                      <p>{event.reward}</p>
                      <small className="museum-state" data-found="true">
                        {seen.count} {seen.count === 1 ? 'activación' : 'activaciones'} · Primer hallazgo el {eventDate.format(new Date(seen.firstSeen))}
                      </small>
                    </>}
                  </div>
                </article>;
              }))}
            </div>
            {discoveries.length > 0 && (
              <>
                <h3>Secretos descubiertos</h3>
                <div className="museum-grid">
                  {discoveries.map(({ relic, name, detail, reward }) => <article className="museum-entry" key={relic.id}>
                    <span className="museum-exhibit" aria-hidden="true">
                      <i className="museum-event-mark" style={{ color: relic.color }} />
                    </span>
                    <div><h4>{name}</h4>
                      <p>{detail}</p>
                      <p>Recompensa · {reward}</p>
                    </div>
                  </article>)}
                </div>
              </>
            )}
          </section>
        )}
        <footer className="museum-footer">
          <button type="button" className="menu-btn" onClick={onClose}>Volver al autobús</button>
        </footer>
      </div>
    </div>
  );
}

function MuseumResonances({ save }: { save: Pick<SaveData, 'bestiary' | 'pets'> }) {
  return (
    <section className="museum-group museum-resonances" aria-labelledby="museum-resonance-title">
      <h3 id="museum-resonance-title">Resonancias ancestrales</h3>
      <p>Reúne las armas, la reliquia y la victoria contra el jefe en una misma partida. La mascota debe estar en tu colección. Puedes elegir y cambiar una resonancia activa desde Pausa.</p>
      <div className="museum-grid">
        {ANCESTRAL_RESONANCES.map(({ id, name, description, color, requires }) => {
          const pet = getPet(requires.petId);
          const petOwned = !!save.pets[requires.petId];
          const relic = getLegacyRelic(requires.relicId);
          const bossSeen = (save.bestiary[requires.bossId] ?? 0) > 0;
          const bossName = bossSeen ? getEnemy(requires.bossId)?.name : undefined;
          return (
            <article key={id} className="museum-entry">
              <span className="museum-exhibit" aria-hidden="true"><LegacyMark kind={requires.legacy} /></span>
              <div>
                <h4 style={{ color }}>{name}</h4>
                <p>{description}</p>
                <dl>
                  <div><dt>Armas</dt><dd>{requires.pieces} distintas · {WEAPON_LEGACIES[requires.legacy].name}</dd></div>
                  <div><dt>Reliquia</dt><dd>{relic?.name ?? 'Reliquia del legado'}</dd></div>
                  <div><dt>Mascota</dt><dd>{pet?.rarity === 'secret' && !petOwned ? 'Mascota secreta por descubrir' : pet?.name ?? 'Mascota del legado'}<small className="museum-state" data-found={petOwned}>{petOwned ? 'En tu colección' : 'Por conseguir'}</small></dd></div>
                  <div><dt>Jefe</dt><dd>{bossName ?? 'Jefe por descubrir'}</dd></div>
                </dl>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CharacterPortrait } from './components/CharacterPortrait';
import { EquipIcon } from './components/EquipIcon';
import { eventNpcPortrait } from './game/sprites/eventNpcs';
import { PetPortrait } from './components/PetPortrait';
import { TouchJoystick } from './components/TouchJoystick';
import { BusLobby, type BusService } from './components/BusLobby';
import { BusCasino } from './components/BusCasino';
import { BusGacha } from './components/BusGacha';
import { BusMuseum } from './components/BusMuseum';
import { AbyssAudience, Chronicles, GardenNote, HispaniaHistory, InscriptionDialog } from './components/Chronicles';
import { KronosFinale } from './components/KronosFinale';
import { MONUMENTS, type Monument } from './content/monuments';
import { getAbyssAudience, type AbyssAudienceScript } from './content/abyss';
import { hasCompleteChronicle } from './content/hispaniaHistory';
import { ABYSS_WEAPON, KRONOS_ID } from './content/kronos';
import { BusRecords } from './components/BusRecords';
import { getLegacyRelic, LEGACY_RELICS } from './content/items';
import { DragonMark, LegacyMark, LegacyProgress, LegacyRelic, VoidMark } from './components/DragonLegacy';
import { DEFAULT_ULTIMATE_ENERGY_COST, getWeaponLegacyKind, WEAPON_LEGACIES } from './content/weaponLegacies';
import { CHARACTERS, getCharacter, getCharactersByFaction, getPlayableCharacters, factionColor, factionName, formatPassiveMod } from './content/characters';
import type { Faction } from './content/characters';
import { getBaseWeapon, WEAPON_RARITY_COLORS, WEAPON_BASES } from './content/weapons';
import { ASCENSION_LEVELS } from './content/ascension';
import { ANCESTRAL_RESONANCES } from './content/ancestralResonances';
import { BESTIARY_LORE, getEnemy } from './content/enemies';
import { PET_DEFS, getPet, PET_RARITY_COLORS, type PetDef } from './content/pets';
import { UPGRADES, upgradeCost, type PetDrawCount, type UpgradeKind } from './game/lobbyEconomy';
import { GameEngine } from './game/engine';
import { audio } from './game/audio';
import { music, MENU_TRACKS } from './game/music';
import type { EventInstance, GameStats, GameScreen, SkillChoice, InputAction, MinimapData, BuildStats, ItemPickupData, NearbyPickupEntry, BuildItemEntry, EquipSlot } from './game/types';
import { EQUIP_SLOT_LABELS, EQUIP_SLOT_ICONS, RARITY_COLORS as EQ_COLORS, SET_DEFS } from './content/equipment';

import {
  loadSave,
  writeSave,
  discoverWeapon,
  discoverRelic,
  recordMonument,
  recordAbyssPassage,
  recordAbyssAudience,
  recordAbyssHomecoming,
  rescuePet,
  recordWorldEvent,
  recordKills,
  buyUpgrade,
  recordRunResult,
  setVolume,
  setSfxVolume,
  setBinding,
  resetBindings,
  setFaction,
  switchFaction,
  changeWallet,
  drawPets,
  equipPet,
  codeLabel,
  factionLabel,
  DEFAULT_BINDINGS,
  exportSaveToJson,
  importSaveFromJson,
  type SaveData,
} from './game/persistence';
import { newRunProgress } from './game/runProgress';
import { ACHIEVEMENTS, type AchievementFlags } from './game/achievements';

const emptyStats: GameStats = {
  hp: 0, maxHp: 1, shield: 0, maxShield: 0, level: 1, xp: 0, xpToNext: 55, dashPct: 1,
  score: 0, wave: 0, kills: 0, combo: 0, multiplier: 1,
  weaponName: '', weaponColor: '#00f0ff', stackedPickupCount: 0,
  boss: null, weaponPrompt: null, itemPrompt: null, chestPrompt: null, portalPrompt: null,
  ended: null, goldEarned: 0,
  currentRoomLabel: '', roomsCleared: 0, roomsTotal: 0,
  mapNumber: 1, totalMaps: 10,
  biomeName: '', biomeIcon: '', biomeColor: '#00f0ff',
  minimap: null, build: null,
};

function rivalRecordKey(characterId: string) {
  return `rival:${characterId}`;
}

const BINDING_ROWS: Array<{ action: InputAction; label: string }> = [
  { action: 'moveUp', label: 'Arriba' },
  { action: 'moveDown', label: 'Abajo' },
  { action: 'moveLeft', label: 'Izquierda' },
  { action: 'moveRight', label: 'Derecha' },
  { action: 'attack', label: 'Atacar' },
  { action: 'dash', label: 'Dash' },
  { action: 'swapWeapon', label: 'Cambiar arma' },
  { action: 'ultimate', label: 'Ultimate' },
  { action: 'interact', label: 'Interactuar' },
  { action: 'pause', label: 'Pausa' },
  { action: 'openBuild', label: 'Build' },
  { action: 'openMap', label: 'Mapa' },
];

function CoinMark() {
  return <span className="coin-mark" aria-hidden="true">M</span>;
}

function PendingInscriptionMark({ x, y, size }: { x?: number; y?: number; size: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 0h8v1h1v9h1v2H0v-2h1V1h1z" fill="#291a35" />
      <path d="M2 2h8v8H2z" fill="#d5b5f0" />
      <path d="M4 4h4v1H4zm0 2h4v1H4zm0 2h3v1H4z" fill="#532f6a" />
    </svg>
  );
}

function MinimapView({ data, large = false }: { data: MinimapData; large?: boolean }) {
  const pad = 12;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of data.rooms) {
    if (!r.discovered && r.id !== data.currentRoomId) continue;
    minX = Math.min(minX, r.bounds.x); minY = Math.min(minY, r.bounds.y);
    maxX = Math.max(maxX, r.bounds.x + r.bounds.w); maxY = Math.max(maxY, r.bounds.y + r.bounds.h);
  }
  for (const c of data.corridors) {
    if (!c.discovered) continue;
    minX = Math.min(minX, c.bounds.x); minY = Math.min(minY, c.bounds.y);
    maxX = Math.max(maxX, c.bounds.x + c.bounds.w); maxY = Math.max(maxY, c.bounds.y + c.bounds.h);
  }
  if (!Number.isFinite(minX)) { minX = 0; minY = 0; maxX = 100; maxY = 100; }
  const bw = maxX - minX || 1; const bh = maxY - minY || 1;
  const boxW = large ? Math.min(720, window.innerWidth * 0.86) : 170;
  const boxH = large ? Math.min(360, window.innerHeight * 0.5) : 78;
  const scale = Math.min((boxW - pad * 2) / bw, (boxH - pad * 2) / bh);
  const tx = (x: number) => pad + (x - minX) * scale;
  const ty = (y: number) => pad + (y - minY) * scale;
  const pending = data.rooms.filter(room => room.pendingInscription).length;
  return (
    <svg width={boxW} height={boxH} className={large ? 'minimap-svg large' : 'minimap-svg'} viewBox={`0 0 ${boxW} ${boxH}`}
      role="img" aria-label={`Mapa de salas. Inscripciones pendientes en salas visitadas: ${pending}`}>
      <rect x={0} y={0} width={boxW} height={boxH} fill="rgba(10,12,16,0.92)" stroke="rgba(255,204,0,0.35)" />
      {data.corridors.map((c, i) => {
        if (!c.discovered) return null;
        return <rect key={`c-${i}`} x={tx(c.bounds.x)} y={ty(c.bounds.y)} width={Math.max(2, c.bounds.w * scale)} height={Math.max(2, c.bounds.h * scale)} fill="rgba(255,204,0,0.25)" />;
      })}
      {data.rooms.map((r) => {
        if (!r.discovered && r.id !== data.currentRoomId) return null;
        let fill = 'rgba(80,90,110,0.7)';
        if (r.status === 'cleared') fill = 'rgba(57,255,136,0.45)';
        if (r.status === 'active') fill = 'rgba(255,85,0,0.55)';
        if (r.kind === 'boss') fill = r.status === 'cleared' ? 'rgba(255,43,214,0.45)' : 'rgba(255,43,214,0.3)';
        if (r.kind === 'treasure') fill = 'rgba(255,225,74,0.35)';
        const isCurrent = r.id === data.currentRoomId;
        const x = tx(r.bounds.x), y = ty(r.bounds.y);
        const w = Math.max(4, r.bounds.w * scale), h = Math.max(4, r.bounds.h * scale);
        const markSize = large ? 15 : 8;
        return (
          <g key={r.id}>
            <rect x={x} y={y} width={w} height={h} fill={fill} stroke={isCurrent ? '#00f0ff' : 'rgba(255,255,255,0.2)'} strokeWidth={isCurrent ? 2 : 1} />
            {r.pendingInscription ? (
              <>
                <title>Sala de la Memoria · Inscripción pendiente</title>
                <PendingInscriptionMark x={Math.round(x + w / 2 - markSize / 2)}
                  y={Math.round(y + (h >= markSize * 2 ? 3 : (h - markSize) / 2))} size={markSize} />
              </>
            ) : large && <text x={x + w / 2} y={y + h / 2 + 3} textAnchor="middle" fill="#e2e8f0" fontSize={10} fontFamily="monospace">{r.label}</text>}
          </g>
        );
      })}
      <circle cx={tx(data.player.x)} cy={ty(data.player.y)} r={large ? 5 : 3} fill="#00f0ff" stroke="#fff" strokeWidth={1} />
    </svg>
  );
}

const PAUSE_SECTIONS = [
  ['overview', 'Resumen'], ['stats', 'Estadísticas'], ['weapons', 'Armas'],
  ['armor', 'Armadura'], ['relics', 'Reliquias'], ['legacies', 'Legados'], ['resonances', 'Resonancias'],
] as const;
type PauseSection = (typeof PAUSE_SECTIONS)[number][0];

function BuildPanel({ build, section, onSelectResonance }: {
  build: BuildStats;
  section: PauseSection;
  onSelectResonance: (id: string) => void;
}) {
  type SlotKey = 'helm' | 'chest' | 'pants' | 'boots';
  const legacyWeapons = {
    dragon: build.dragonWeapons, void: build.voidWeapons, hunter: build.hunterWeapons,
    berserker: build.berserkerWeapons, arcane: build.arcaneWeapons, colossus: build.colossusWeapons,
  };
  return (
    <div className="pause-build">
        <div className="build-column build-player-column" hidden={section !== 'stats'}>
          <h3 className="build-player-heading" style={{ color: build.color, marginBottom: 12, letterSpacing: '0.08em' }}>{build.name} · Nivel {build.level} · XP {build.xp.toFixed(2)}/{build.xpToNext}</h3>

          <div className="build-section build-stats-section" style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 800, color: '#ffe14a', marginBottom: 8, letterSpacing: '0.1em' }}>ESTADÍSTICAS FINALES</div>
            <div className="build-grid">
              <div className="build-cell"><span className="build-cell-label">Vida</span><span className="build-cell-value" style={{ color: '#ff2a4b' }}>{Math.ceil(build.hp)}/{build.maxHp}</span></div>
              <div className="build-cell"><span className="build-cell-label">Escudo</span><span className="build-cell-value" style={{ color: '#00f0ff' }}>{build.shield}</span></div>
              <div className="build-cell"><span className="build-cell-label">Armadura</span><span className="build-cell-value">{build.armor}</span></div>
              <div className="build-cell"><span className="build-cell-label">Velocidad</span><span className="build-cell-value" style={{ color: '#39ff88' }}>{Math.round(build.speed * build.speedMult)}</span></div>
              <div className="build-cell"><span className="build-cell-label">Crítico</span><span className="build-cell-value" style={{ color: '#ffe14a' }}>{Math.round(build.critChance * 100)}%</span></div>
              <div className="build-cell"><span className="build-cell-label">Robo vida</span><span className="build-cell-value" style={{ color: '#ff2bd6' }}>{Math.round(build.lifesteal * 100)}%</span></div>
              <div className="build-cell"><span className="build-cell-label">Daño ×</span><span className="build-cell-value" style={{ color: '#ff8800' }}>×{build.damageMult.toFixed(2)}</span></div>
              <div className="build-cell"><span className="build-cell-label">Cadencia ×</span><span className="build-cell-value" style={{ color: '#00c8ff' }}>×{build.fireRateMult.toFixed(2)}</span></div>
              <div className="build-cell"><span className="build-cell-label">Perforación +</span><span className="build-cell-value">+{build.pierceBonus}</span></div>
              <div className="build-cell"><span className="build-cell-label">Proyectiles +</span><span className="build-cell-value">+{build.countBonus}</span></div>
              {build.bounceBonus > 0 && <div className="build-cell"><span className="build-cell-label">Rebotes +</span><span className="build-cell-value">+{build.bounceBonus}</span></div>}
              {build.explosionBonus > 0 && <div className="build-cell"><span className="build-cell-label">Explosión +</span><span className="build-cell-value">+{build.explosionBonus}</span></div>}
            </div>
          </div>
          {build.upgrades.length > 0 && <p className="pause-upgrades">Mejoras · {build.upgrades.join(' · ')}</p>}
        </div>

        <div className="pause-catalog" hidden={section !== 'legacies'}>
          {LEGACY_RELICS.map(({ legacy }) => <LegacyProgress key={legacy} kind={legacy} weapons={legacyWeapons[legacy]} />)}
          <ColossusProtection build={build} />
        </div>

        <div className="pause-catalog" hidden={section !== 'relics'}>
          {LEGACY_RELICS.map(relic => (
            <LegacyRelic key={relic.id} relic={relic} eligible={legacyWeapons[relic.legacy].length > 0}
              owned={build.legacyRelics.includes(relic.id)} />
          ))}
        </div>

        <div className="pause-catalog" hidden={section !== 'resonances'}>
          <p className="resonance-instructions">Puedes activar una resonancia a la vez y cambiarla desde Pausa.</p>
          {ANCESTRAL_RESONANCES.map(({ id, name, description, requires }) => {
            const pieces = Math.min(requires.pieces, legacyWeapons[requires.legacy].length);
            const active = build.ancestralResonanceId === id;
            const available = build.availableResonanceIds.includes(id);
            const requirements = [
              { label: WEAPON_LEGACIES[requires.legacy].name + ' · ' + pieces + '/' + requires.pieces, met: pieces >= requires.pieces },
              { label: getLegacyRelic(requires.relicId)?.name, met: build.legacyRelics.includes(requires.relicId) },
              { label: 'Tener ' + getPet(requires.petId)?.name + ' en la colección', met: build.resonanceOwnedPets.includes(requires.petId) },
              { label: 'Derrotar a ' + getEnemy(requires.bossId)?.name, met: build.resonanceBosses.includes(requires.bossId) },
            ];
            return <article key={id} className="run-resonance" data-active={active}>
              <h3><LegacyMark kind={requires.legacy} /> {name}</h3>
              <p>{description}</p>
              <ul>{requirements.map(({ label, met }) => <li key={label}>
                <span className={met ? 'status-mark is-active' : 'status-mark'} aria-hidden="true" />
                {label} <small>{met ? 'Cumplido' : 'Pendiente'}</small>
              </li>)}</ul>
              <button type="button" className={'menu-btn' + (active ? ' primary' : '')}
                aria-label={active ? name + ' activa' : 'Activar ' + name}
                aria-pressed={active} disabled={active || !available} onClick={() => onSelectResonance(id)}>
                {active ? 'Activa' : available ? 'Activar' : 'Bloqueada'}
              </button>
            </article>;
          })}
        </div>

        <div className="pause-arsenal" hidden={section !== 'weapons'}>
          <div className="build-section build-weapon-section" style={{ marginBottom: 14, padding: '10px 12px', background: 'rgba(255,204,0,0.08)', border: '1px solid rgba(255,204,0,0.25)', borderRadius: 4 }}>
            <div style={{ fontWeight: 800, color: build.weaponColor, marginBottom: 6 }}>ARMA EQUIPADA</div>
            <div><strong style={{ color: WEAPON_RARITY_COLORS[build.weaponRarity as keyof typeof WEAPON_RARITY_COLORS] ?? build.weaponColor }}>{build.weaponName}</strong> <span style={{fontSize:'0.7rem', color:'#8891b8'}}>{build.weaponRarity === 'mythic' ? 'MÍTICA' : build.weaponRarity.toUpperCase()}</span></div>
            {build.weaponAffixName && (
              <div style={{ marginTop: 4, padding: '4px 8px', background: 'rgba(0,0,0,0.3)', borderLeft: `3px solid ${build.weaponAffixColor ?? '#fff'}`, borderRadius: 2 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: build.weaponAffixColor ?? '#fff' }}>
                  {build.weaponRarity === 'mythic' ? build.weaponAffixName : `Afijo: ${build.weaponAffixName}`}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{build.weaponAffixDescription}</div>
              </div>
            )}
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
              <div>Daño: {build.weaponDamage} · Cadencia: {(build.weaponFireRate * build.fireRateMult).toFixed(1)}/s · Dispersión: {Math.round(build.weaponSpread * 100)}%</div>
              <div>Proyectiles: {build.weaponCount} · Perforación: {build.weaponPierce}</div>
              {(build.weaponBurst ?? 0) > 1 && <div>Ráfaga: ×{build.weaponBurst}</div>}
              {(build.weaponBounce ?? 0) > 0 && <div>Rebotes: {build.weaponBounce}</div>}
              {(build.weaponExplosion ?? 0) > 0 && <div>Explosión: r{build.weaponExplosion}</div>}
              <div>Tags: {build.weaponTags.join(', ')}</div>
            </div>
          </div>

          {build.hasNearbyWeapon && (
            <div className="build-section build-nearby-section" style={{ marginBottom: 14, padding: '10px 12px', background: 'rgba(0,200,255,0.08)', border: '1px solid rgba(0,200,255,0.25)', borderRadius: 4 }}>
              <div style={{ fontWeight: 800, color: '#00c8ff', marginBottom: 4 }}>ARMA CERCANA</div>
              <div>{build.nearbyWeaponName}</div>
            </div>
          )}

          <section className="pause-reserve">
            <h3>Arma de reserva</h3>
            <p>{build.reserveWeaponName ?? 'Vacía'}</p>
          </section>
        </div>

        <div className="pause-armor" hidden={section !== 'armor'}>
          <div className="build-section build-equipment-section" style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 800, color: '#b04dff', marginBottom: 8, letterSpacing: '0.1em' }}>EQUIPO</div>
            {(['helm','chest','pants','boots'] as SlotKey[]).map((slot) => {
              const eq = build.equippedItems.find((e) => e.slot === slot);
              const setInfo = eq?.setId ? build.activeSets.find((s) => s.setId === eq.setId) : undefined;
              return (
                <div key={slot} style={{ padding: '6px 10px', marginBottom: 4, background: 'rgba(0,0,0,0.3)', border: `1px solid ${eq ? eq.color+'55' : 'rgba(255,255,255,0.08)'}`, borderRadius: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                      {EQUIP_SLOT_ICONS[slot]} {EQUIP_SLOT_LABELS[slot]}
                    </span>
                    {eq ? (
                      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <EquipIcon setId={eq.setId} slot={eq.slot} frame={EQ_COLORS[eq.rarity as keyof typeof EQ_COLORS]} fallback={eq.icon} />
                        <strong style={{ color: eq.color, fontSize: '0.82rem' }}>{eq.name}</strong>
                        <span style={{ fontSize: '0.65rem', color: EQ_COLORS[eq.rarity as keyof typeof EQ_COLORS] ?? '#888' }}>{eq.rarity.toUpperCase()}</span>
                      </span>
                    ) : (
                      <span style={{ color: '#555', fontSize: '0.75rem' }}>Vacío</span>
                    )}
                  </div>
                  {eq && (
                    <div style={{ fontSize: '0.68rem', color: '#8891b8', marginTop: 3, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span>{eq.mods.map((m) => m.label).join(' · ')}</span>
                      {setInfo && <span style={{ color: setInfo.color }}>Conjunto {setInfo.name} ({setInfo.equipped}/4)</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {build.activeSets.length > 0 && (
            <div className="build-section build-sets-section" style={{ marginBottom: 14, padding: '10px 12px', background: 'rgba(176,77,255,0.08)', border: '1px solid rgba(176,77,255,0.25)', borderRadius: 4 }}>
              <div style={{ fontWeight: 800, color: '#b04dff', marginBottom: 8, letterSpacing: '0.1em' }}>SINERGIAS DE CONJUNTO</div>
              {build.activeSets.map((s) => {
                const slotKeys: SlotKey[] = ['helm', 'chest', 'pants', 'boots'];
                return (
                  <div key={s.setId} style={{ marginBottom: 8, padding: '8px 10px', background: 'rgba(0,0,0,0.3)', border: `1px solid ${s.color}40`, borderRadius: 4 }}>
                    <div style={{ fontWeight: 800, color: s.color, marginBottom: 4 }}>
                      {s.name} <span style={{fontSize:'0.7rem',color:'#8891b8'}}>{s.equipped}/4 piezas</span>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 6, fontSize: '0.7rem' }}>
                      {slotKeys.map((slot) => {
                        const has = build.equippedItems.some((e) => e.slot === slot && e.setId === s.setId);
                        return (
                          <span key={slot} style={{ color: has ? '#39ff88' : '#666' }}>
                            {EQUIP_SLOT_LABELS[slot]} {has ? '✓' : '✗'}
                          </span>
                        );
                      })}
                    </div>
                    {s.bonuses.map((b, j) => (
                      <div key={j} style={{ fontSize: '0.75rem', color: b.active ? '#39ff88' : '#555', padding: '2px 0' }}>
                        <span className={b.active ? 'status-mark is-active' : 'status-mark'} aria-hidden="true" /> {b.pieces}p: {b.description}
                      </div>
                    ))}
                    {s.playstyle && (
                      <div style={{ fontSize: '0.72rem', color: '#8891b8', marginBottom: 4 }}>
                        {s.playstyle}
                      </div>
                    )}
                    {s.strengths.length > 0 && (
                      <div style={{ fontSize: '0.7rem', marginBottom: 3 }}>
                        <span style={{ color: '#39ff88' }}>Fortalezas: </span>
                        {s.strengths.map((tag, i) => (
                          <span key={i} style={{ display: 'inline-block', padding: '1px 6px', margin: '0 2px', background: 'rgba(57,255,136,0.12)', border: '1px solid rgba(57,255,136,0.25)', borderRadius: 3, fontSize: '0.65rem' }}>{tag}</span>
                        ))}
                      </div>
                    )}
                    {s.weaknesses.length > 0 && (
                      <div style={{ fontSize: '0.7rem', marginBottom: 3 }}>
                        <span style={{ color: '#ff5500' }}>Debilidades: </span>
                        {s.weaknesses.map((tag, i) => (
                          <span key={i} style={{ display: 'inline-block', padding: '1px 6px', margin: '0 2px', background: 'rgba(255,85,0,0.12)', border: '1px solid rgba(255,85,0,0.25)', borderRadius: 3, fontSize: '0.65rem' }}>{tag}</span>
                        ))}
                      </div>
                    )}
                    {s.synergyDescription && (
                      <div style={{ fontSize: '0.72rem', marginTop: 4, color: s.synergyActive ? '#ffe14a' : '#666' }}>
                        {s.synergyActive ? 'ACTIVA' : 'INACTIVA'} · Sinergia: {s.synergyDescription}
                      </div>
                    )}
                    {s.counterSynergy && (
                      <div style={{ fontSize: '0.72rem', marginTop: 4, color: s.counterSynergyActive ? '#ff5500' : '#666' }}>
                        {s.counterSynergyActive ? 'ACTIVA' : 'INACTIVA'} · Contrasinergia: {s.counterSynergy.description}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
    </div>
  );
}

function ColossusProtection({ build }: { build: BuildStats }) {
  const { colossusShieldCooldown: shield, colossusGuardCooldown: guard } = build;
  if (shield === null) return null;
  return <p className="colossus-protection">
    Escudo del Coloso · {shield > 0 ? Math.ceil(shield) + ' s' : 'Listo'}
    {guard !== null && (' · Guardia ' + (guard > 0 ? Math.ceil(guard) + ' s' : 'lista'))}
  </p>;
}

function RunLoadout({ build }: { build: BuildStats }) {
  return (
    <details className="run-loadout">
      <summary>Build · {build.equippedItems.length}/{build.maxItemSlots}{build.dragonWeapons.length > 0 &&
        <span className="dragon-badge"> · <DragonMark /> {Math.min(5, build.dragonWeapons.length)}/5</span>}
        {build.voidWeapons.length > 0 && <span className="void-badge"> · <VoidMark /> {Math.min(5, build.voidWeapons.length)}/5</span>}
        {build.hunterWeapons.length > 0 && <span className="hunter-badge"> · <LegacyMark kind="hunter" /> {Math.min(5, build.hunterWeapons.length)}/5</span>}
        {build.berserkerWeapons.length > 0 && <span className="berserker-badge"> · <LegacyMark kind="berserker" /> {Math.min(5, build.berserkerWeapons.length)}/5{build.berserkerRage && ' Furia'}</span>}
        {build.arcaneWeapons.length > 0 && <span className="arcane-badge" title="Legado Arcano"> · <LegacyMark kind="arcane" /> {Math.min(5, build.arcaneWeapons.length)}/5</span>}
        {build.colossusWeapons.length > 0 && <span className="colossus-badge" title="Legado del Coloso"> · <LegacyMark kind="colossus" /> {Math.min(5, build.colossusWeapons.length)}/5</span>}</summary>
      <div className="run-loadout-body">
        <strong style={{ color: build.weaponColor }}>{build.weaponName}</strong>
        {build.reserveWeaponName && <p>Reserva · {build.reserveWeaponName}</p>}
        <p>{Math.round(build.weaponDamage * build.damageMult)} daño · {build.armor} armadura</p>
        <ColossusProtection build={build} />
        {build.legacyRelics.length > 0 && (
          <p>Reliquias · {build.legacyRelics.map(id => getLegacyRelic(id)?.name).join(' · ')}</p>
        )}
        {build.equippedItems.length > 0 && (
          <ul>{build.equippedItems.map(item => <li key={item.slot}>{item.name}</li>)}</ul>
        )}
        {build.activeSets.length > 0 && (
          <p>{build.activeSets.map(set => `${set.name} ${set.equipped}/4`).join(' · ')}</p>
        )}
        {build.upgrades.length > 0 && <p>Mejoras · {build.upgrades.join(' · ')}</p>}
      </div>
    </details>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [busService, setBusService] = useState<BusService | null>(null);
  const [optionsOrigin, setOptionsOrigin] = useState<'menu' | 'paused'>('menu');
  const [optionSection, setOptionSection] = useState('audio');
  const [bestiarySection, setBestiarySection] = useState<Faction | 'profiles'>('bando_moros');
  const [showCharacterSheet, setShowCharacterSheet] = useState(false);
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const economySave = useRef(save);
  economySave.current = save;
  const mapShown = useRef(0);
  const [arrival, setArrival] = useState<{ name: string; skills: boolean; worldEvent?: GameStats['worldEvent'] } | null>(null);
  const [rescuedPet, setRescuedPet] = useState<PetDef | null>(null);
  const [selectedChar, setSelectedChar] = useState('tariq');
  const [stats, setStats] = useState<GameStats>(emptyStats);
  const [skillChoices, setSkillChoices] = useState<SkillChoice[]>([]);
  const [endResult, setEndResult] = useState<'victory' | 'defeat' | null>(null);
  const [rebinding, setRebinding] = useState<InputAction | null>(null);
  const [factionConfirm, setFactionConfirm] = useState(false);
  const [itemPickup, setItemPickup] = useState<{ item: ItemPickupData; equipped: BuildItemEntry[]; resolve: (slot: EquipSlot | null) => void } | null>(null);
  const [pickupChoice, setPickupChoice] = useState<{ items: NearbyPickupEntry[]; resolve: (pickupId: number | null) => void } | null>(null);
  const [eventData, setEventData] = useState<{ instance: EventInstance; resolve: (idx: number | null) => void } | null>(null);
  const [inscription, setInscription] = useState<{
    monument: Monument; comment?: string; previousAchievements: AchievementFlags;
  } | null>(null);
  const [audience, setAudience] = useState<{ script: AbyssAudienceScript; line: number } | null>(null);
  const [gardenMessage, setGardenMessage] = useState<{ title: string; text: string } | null>(null);
  const [pauseSection, setPauseSection] = useState<PauseSection>('overview');
  const [mapOrigin, setMapOrigin] = useState<'playing' | 'paused'>('playing');
  const runStartRef = useRef<{ armory: Record<string, boolean>; bestiary: Record<string, number>; highestAscension: number; topScore: number; achievements: AchievementFlags }>({
    armory: {}, bestiary: {}, highestAscension: 0, topScore: 0, achievements: {},
  });
  const runIdRef = useRef<string | null>(null);
  const [seedInput, setSeedInput] = useState('');
  const [showCodex, setShowCodex] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showModifierChoice, setShowModifierChoice] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const selectedCharRef = useRef(selectedChar);
  selectedCharRef.current = selectedChar;

  const inGame = screen === 'playing' || screen === 'paused' || screen === 'levelup' || screen === 'build' || screen === 'map';
  const hasFaction = save.faction !== null;
  const historyUnlocked = hasCompleteChronicle(save.monuments, save.abyss);
  const factionChars = useMemo(
    () => (hasFaction ? getCharactersByFaction(save.faction!) : CHARACTERS),
    [hasFaction, save.faction],
  );
  const availableChars = useMemo(() => getPlayableCharacters(save.faction, save.abyss), [save.faction, save.abyss]);
  const selected = useMemo(() => getCharacter(selectedChar), [selectedChar]);

  useEffect(() => {
    if (hasFaction && availableChars.length > 0) {
      if (!availableChars.find((c) => c.id === selectedChar)) {
        setSelectedChar(availableChars[0].id);
      }
    }
  }, [hasFaction, availableChars, selectedChar]);

  useEffect(() => { audio.setVolume(save.sfxVolume); }, [save.sfxVolume]);
  useEffect(() => { music.setVolume(save.volume); }, [save.volume]);
  useEffect(() => { music.setMenuTrack(save.menuMusicId); }, [save.menuMusicId]);

  const activeResonance = ANCESTRAL_RESONANCES.find(entry => entry.id === stats.build?.ancestralResonanceId);
  const ancestralActive = activeResonance !== undefined;
  const furySeconds = Math.ceil(stats.build?.ancestralFuryRemaining ?? 0);
  const arcaneEchoes = stats.build?.ancestralArcaneEchoes ?? 0;
  const rampartSeconds = Math.ceil(stats.build?.ancestralRampartRemaining ?? 0);
  useEffect(() => {
    const runScreens: GameScreen[] = ['playing', 'paused', 'build', 'map', 'levelup', 'itempickup', 'pickupchoice', 'event'];
    if (runScreens.includes(screen)) {
      music.playContext(stats.worldEvent?.id === 'world_changed' ? 'changed' : stats.boss || ancestralActive ? 'boss' : 'run');
      return;
    }
    music.playContext('menu');
  }, [screen, stats.boss, stats.worldEvent?.id, ancestralActive]);

  useEffect(() => {
    const unlockMusic = () => {
      music.resume();
      window.removeEventListener('pointerdown', unlockMusic);
      window.removeEventListener('keydown', unlockMusic);
    };
    window.addEventListener('pointerdown', unlockMusic);
    window.addEventListener('keydown', unlockMusic);
    return () => {
      window.removeEventListener('pointerdown', unlockMusic);
      window.removeEventListener('keydown', unlockMusic);
    };
  }, []);

  useEffect(() => { engineRef.current?.setBindings(save.bindings); }, [save.bindings]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas);
    engine.setBindings(loadSave().bindings);
    engineRef.current = engine;
    if (new URLSearchParams(location.search).has('spritedebug')) (window as unknown as { __engine: GameEngine }).__engine = engine;

    // Las bajas se acumulan y se guardan por lotes: antes cada baja escribía en localStorage y re-renderizaba toda la app.
    let killBuffer: Record<string, number> = {};
    let killTimer: number | null = null;
    const flushKills = () => {
      if (killTimer !== null) { window.clearTimeout(killTimer); killTimer = null; }
      const counts = killBuffer;
      if (Object.keys(counts).length === 0) return;
      killBuffer = {};
      setSave((prev) => recordKills(prev, counts));
    };
    window.addEventListener('pagehide', flushKills);

    const offStats = engine.onStats((s) => setStats(s));
    const offLevel = engine.onLevelUp((choices) => {
      setSkillChoices(choices);
      const { mapNumber, biomeName } = engine.getStats();
      if (mapNumber !== mapShown.current) {
        mapShown.current = mapNumber;
        setArrival({ name: biomeName, skills: true });
        return;
      }
      setScreen('levelup');
    });
    const offEnd = engine.onEnd((result, s, snapshot) => {
      flushKills();
      setEndResult(result); setStats(s);
      setScreen(result === 'victory' ? 'victory' : 'gameover');
      const date = runIdRef.current ?? new Date().toISOString();
      runIdRef.current = date;
      const entry = { score: s.score, wave: s.wave, kills: s.kills, characterId: selectedCharRef.current, date };
      setSave(prev => recordRunResult(prev, entry, snapshot));
    });
    const offWeapon = engine.onWeaponDiscover((id) => { setSave((prev) => discoverWeapon(prev, id)); });
    const offRelic = engine.onRelicDiscover((id) => { setSave((prev) => discoverRelic(prev, id)); });
    const offPet = engine.onPetRescue(id => {
      setSave(prev => rescuePet(prev, id));
      setRescuedPet(getPet(id) ?? null);
    });
    const offMonument = engine.onMonumentRead((monument, comment) => {
      setSave(previous => recordMonument(previous, monument.id));
      setInscription({ monument, comment, previousAchievements: economySave.current.progress.achievements });
      setScreen('monument');
    });
    const offGardenNote = engine.onGardenMessage(message => {
      setGardenMessage(message);
      setScreen('garden-note');
    });
    const offAbyss = engine.onAbyss(phase => {
      if (phase === 'available') {
        setSave(recordAbyssPassage);
      } else if (phase === 'entered') {
        if (selectedCharRef.current === KRONOS_ID) setSave(recordAbyssHomecoming);
        setScreen('playing');
        setArrival({ name: 'El verdadero Abismo', skills: false });
      } else if (phase === 'audience') {
        const { gold, progress, monuments } = economySave.current;
        const script = getAbyssAudience({
          ...engine.abyssAudienceContext(),
          gold,
          unsuccessfulRuns: progress.runs - progress.wins,
          allMonumentsRead: MONUMENTS.every(monument => monuments[monument.id] === true),
        });
        setAudience({ script, line: 0 });
        setScreen('audience');
      } else {
        setBusService(null);
        setScreen('menu');
      }
    });
    const offKill = engine.onKillRecord((id, characterId) => {
      killBuffer[id] = (killBuffer[id] ?? 0) + 1;
      if (characterId) {
        const key = rivalRecordKey(characterId);
        killBuffer[key] = (killBuffer[key] ?? 0) + 1;
      }
      if (killTimer === null) killTimer = window.setTimeout(flushKills, 1500);
    });
    const offItem = engine.onItemPickup((item, equipped, resolve) => {
      engineRef.current?.pause();
      setItemPickup({ item, equipped, resolve });
      setScreen('itempickup');
    });
    const offChoice = engine.onPickupChoice((items, resolve) => {
      engineRef.current?.pause();
      setPickupChoice({ items, resolve });
      setScreen('pickupchoice');
    });
    const offEvent = engine.onEventInteract((instance, resolve) => {
      engineRef.current?.pause();
      setEventData({ instance, resolve });
      setScreen('event');
    });

    return () => {
      flushKills();
      window.removeEventListener('pagehide', flushKills);
      offStats(); offLevel(); offEnd(); offWeapon(); offRelic(); offPet(); offMonument(); offGardenNote(); offAbyss(); offKill(); offItem(); offChoice(); offEvent();
      engine.destroy(); engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (rebinding) { e.preventDefault(); e.stopPropagation();
        if (e.code === 'Escape') { setRebinding(null); return; }
        setSave((prev) => setBinding(prev, rebinding, e.code)); setRebinding(null); audio.play('button'); return;
      }
      if (e.code === 'Enter' && screen === 'menu' && !e.repeat && !(e.target instanceof HTMLButtonElement)) {
        setScreen(save.faction ? 'chars' : 'faction'); audio.play('button');
      }
      if (arrival) return;
      const pauseCode = save.bindings.pause;
      const mapCode = save.bindings.openMap;
      const buildCode = save.bindings.openBuild;

      if (e.code === 'Escape' && showQuitConfirm) { e.preventDefault(); setShowQuitConfirm(false); return; }
      if (e.code === 'Escape' && screen === 'options') { setScreen(optionsOrigin); return; }
      if (e.code === 'Escape' && screen === 'pickupchoice' && pickupChoice) {
        e.preventDefault();
        const res = pickupChoice.resolve;
        setPickupChoice(null);
        setScreen('playing');
        res(null);
        return;
      }
      if ((e.code === pauseCode || e.code === 'Escape') && !showQuitConfirm && (screen === 'playing' || screen === 'paused' || screen === 'build' || screen === 'map')) {
        e.preventDefault();
        if (screen === 'playing') { engineRef.current?.pause(); setPauseSection('overview'); setScreen('paused'); }
        else if (screen === 'map' && mapOrigin === 'paused') setScreen('paused');
        else { engineRef.current?.resume(); setScreen('playing'); }
        return;
      }
      if (e.code === mapCode && (screen === 'playing' || screen === 'map')) {
        e.preventDefault();
        if (screen === 'playing') { engineRef.current?.pause(); setMapOrigin('playing'); setScreen('map'); }
        else if (mapOrigin === 'paused') setScreen('paused');
        else { engineRef.current?.resume(); setScreen('playing'); }
      }
      if (e.code === buildCode && (screen === 'playing' || screen === 'build')) {
        e.preventDefault();
        if (screen === 'playing') {
          engineRef.current?.pause();
          setPauseSection('weapons');
          setScreen('build');
        } else {
          engineRef.current?.resume();
          setScreen('playing');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, save.bindings, save.faction, save.tutorialSeen, rebinding, showQuitConfirm, pickupChoice, optionsOrigin, arrival, mapOrigin]);

  useEffect(() => {
    if (!arrival) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = arrival.worldEvent ? 3000 : reducedMotion ? 600 : 1700;
    const timeout = window.setTimeout(() => {
      setArrival(null);
      if (arrival.skills) setScreen('levelup');
      else engineRef.current?.resume();
    }, duration);
    return () => window.clearTimeout(timeout);
  }, [arrival]);

  useEffect(() => {
    if (!rescuedPet) return;
    const timeout = window.setTimeout(() => setRescuedPet(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [rescuedPet]);

  const startGame = useCallback(() => {
    audio.play('button'); audio.resume();
    music.resume();
    runStartRef.current = {
      armory: { ...save.armory },
      bestiary: { ...save.bestiary },
      highestAscension: save.highestAscension,
      topScore: (selectedChar === KRONOS_ID ? save.abyssScores : save.highScores)[0]?.score ?? 0,
      achievements: save.progress.achievements,
    };
    const runDate = new Date().toISOString();
    runIdRef.current = runDate;
    const engine = engineRef.current;
    if (engine) {
      const ownedPets = Object.keys(save.pets).filter(id => save.pets[id]);
      const readMonuments = Object.keys(save.monuments).filter(id => save.monuments[id]);
      engine.start(selectedChar, save.upgrades, save.bindings, save.equippedPet, seedInput.trim() || undefined,
        save.activeAscension, save.assistMode, ownedPets, readMonuments, save.abyss);
      const { mapNumber, biomeName, worldEvent } = engine.getStats();
      if (worldEvent) setSave(prev => recordWorldEvent(prev, worldEvent.id, runDate));
      mapShown.current = mapNumber;
      engine.pause();
      setArrival({ name: biomeName, skills: false, worldEvent });
    }
    setSeedInput('');
    setRescuedPet(null);
    setEndResult(null); setSkillChoices([]); setScreen('playing');
  }, [selectedChar, save.upgrades, save.bindings, save.equippedPet, save.activeAscension, save.assistMode, save.armory, save.bestiary, save.highestAscension, save.highScores, save.abyssScores, save.progress.achievements, save.pets, save.monuments, save.abyss, seedInput]);

  const playFromMenu = () => {
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
      !document.fullscreenElement && document.fullscreenEnabled) {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
    audio.play('button');
    setScreen(hasFaction ? 'chars' : 'faction');
  };

  const onDrawPet = (count: PetDrawCount) => {
    const result = drawPets(economySave.current, count);
    if (!result) return null;
    economySave.current = result.next;
    setSave(result.next);
    return result.results;
  };
  const onEquipPet = (petId: string | null) => {
    audio.play('button');
    setSave((prev) => equipPet(prev, petId));
  };

  const backToMenu = useCallback(() => { audio.play('button'); engineRef.current?.pause(); setScreen('menu'); }, []);
  const returnToBus = () => { audio.play('button'); setBusService(null); setScreen('bus'); };
  const revisitAbyss = () => {
    const engine = engineRef.current;
    if (!engine || save.abyss === 'unseen') return;
    setBusService(null);
    engine.start(selectedChar, save.upgrades, save.bindings, null, undefined, 0, false, [], [], save.abyss);
    engine.resumeAbyssVisit(save.abyss);
  };
  const advanceAudience = () => {
    const engine = engineRef.current;
    if (!audience) return;
    const { script, line } = audience;
    if (line === script.lines.length - 1) {
      if (engine?.completeAbyssAudience()) {
        if (script.kind === 'revelation') setSave(recordAbyssAudience);
        setAudience(null);
        setScreen('playing');
      }
      return;
    }
    if (line + 1 === script.revealAt) engine?.revealAbyssSpeaker();
    setAudience({ script, line: line + 1 });
  };
  const openBusService = (service: BusService) => {
    if (service === 'hispania-history' && !historyUnlocked) return;
    audio.play('button');
    setBusService(service);
    setScreen(service);
  };
  const chooseSkill = (id: string) => {
    audio.play('levelup');
    engineRef.current?.applySkill(id);
    if (engineRef.current?.hasPendingSkillChoice()) return;
    setSkillChoices([]);
    setScreen('playing');
  };

  const onBuy = (kind: UpgradeKind) => {
    const next = buyUpgrade(economySave.current, kind);
    if (!next) return;
    economySave.current = next;
    setSave(next);
    audio.play('pickup');
  };
  const onCasinoWallet = (delta: number, minimum = 0) => {
    if (economySave.current.gold < minimum) return false;
    const next = changeWallet(economySave.current, delta);
    if (!next) return false;
    economySave.current = next;
    setSave(next);
    return true;
  };
  const onVolume = (v: number) => { music.setVolume(v); setSave((prev) => setVolume(prev, v)); };
  const onSfxVolume = (v: number) => { audio.setVolume(v); setSave((prev) => setSfxVolume(prev, v)); };

  const pickFaction = (f: Faction) => {
    audio.play('button');
    const next = setFaction(save, f);
    setSave(next);
    const chars = getCharactersByFaction(f);
    if (chars.length > 0) setSelectedChar(chars[0].id);
    setScreen('chars');
  };

  const doSwitchFaction = () => {
    if (!save.faction) return;
    const newFaction: Faction = save.faction === 'bando_moros' ? 'bando_gitanos' : 'bando_moros';
    const next = switchFaction(save, newFaction);
    setSave(next);
    const chars = getCharactersByFaction(newFaction);
    if (chars.length > 0) setSelectedChar(chars[0].id);
    setFactionConfirm(false);
    audio.play('button');
  };

  const onTouchActionPointerDown = (action: 'dash' | 'ultimate') => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    engineRef.current?.pressTouchAction(action);
  };
  const onTouchActionClick = (action: 'dash' | 'ultimate') => (e: React.MouseEvent<HTMLButtonElement>) => {
    // The pointer path fires on touch/pen. Keep keyboard activation accessible.
    if (e.detail === 0) engineRef.current?.pressTouchAction(action);
  };

  const nearbyPrompt = stats.portalPrompt
    ? { name: stats.portalPrompt.kind, color: '#ffe14a' }
    : stats.eventPrompt ?? stats.chestPrompt ?? (stats.stackedPickupCount >= 2
      ? { name: `Elegir objeto (${stats.stackedPickupCount})`, color: '#ffe14a' }
      : stats.weaponPrompt ?? stats.itemPrompt);
  const ultimateCooldown = stats.ultimateCooldown ?? 0;
  const ultimateEnergyCost = stats.ultimateEnergyCost ?? (selectedChar === 'patriarca' ? 0 : DEFAULT_ULTIMATE_ENERGY_COST);
  const ultimateNeedsEnergy = (stats.energy ?? 0) < ultimateEnergyCost;
  const ultimateReady = ultimateCooldown <= 0 && !ultimateNeedsEnergy;
  const ultimateTouchLabel = ultimateCooldown > 0
    ? `${Math.ceil(ultimateCooldown)} s`
    : ultimateNeedsEnergy ? `EN ${Math.floor(stats.energy ?? 0)}/${ultimateEnergyCost}` : 'Ultimate';
  const dashReady = stats.dashPct >= 1;
  const isKronos = selectedChar === KRONOS_ID && save.abyss === 'revealed';
  const eventPortrait = eventData ? eventNpcPortrait(eventData.instance.presentation ?? eventData.instance.id) : undefined;

  return (
    <div id="game-root" data-abyss-run={inGame && isKronos ? true : undefined}>
      <canvas ref={canvasRef} className="game-canvas" />
      {arrival && <div className="map-arrival" role="status" data-world-event={!!arrival.worldEvent}>
        <div>
          <div>{arrival.name}</div>
          {arrival.worldEvent && (
            <div className="map-arrival-event">
              <strong style={{ color: arrival.worldEvent.color }}>{arrival.worldEvent.name}</strong>
              <p>{arrival.worldEvent.description}</p>
            </div>
          )}
        </div>
      </div>}
      {inGame && rescuedPet && <div className="pet-rescue-notice" role="status">
        <PetPortrait pet={rescuedPet} />
        <div><strong>Has conseguido {rescuedPet.name}</strong><span>Disponible en Mascotas del autobús</span></div>
      </div>}

      {inGame && !stats.inAbyss && (
        <div className="hud">
          {activeResonance && <div className="ancestral-hud" role="status" style={{ color: activeResonance.color, borderColor: activeResonance.color }}>
            {activeResonance.name}{furySeconds > 0 && (' · Furia ' + furySeconds + ' s')}
            {arcaneEchoes > 0 && (' · Ecos ' + arcaneEchoes)}
            {rampartSeconds > 0 && (' · Baluarte ' + rampartSeconds + ' s')}
          </div>}
          <div className="hud-top">
            <div className="hud-panel">
              <div className="stat-row"><span className="stat-label">Mundo</span><span className="stat-value" style={{ fontSize: '0.8rem' }}>{stats.biomeIcon} {stats.biomeName}</span></div>
              {stats.worldEvent && <div className="stat-row"><span className="stat-label">Suceso</span><span className="stat-value" style={{ color: stats.worldEvent.color, fontSize: '.8rem' }}>{stats.worldEvent.name}</span></div>}
              <div className="stat-row"><span className="stat-label">Mapa</span><span className="stat-value score" style={{ fontSize: '0.9rem' }}>{stats.mapNumber}/{stats.totalMaps}{(stats.cycle ?? 1) > 1 ? ` · CICLO ${stats.cycle}` : ''}</span></div>
              <div className="stat-row"><span className="stat-label">Puntos</span><span className="stat-value score">{stats.score.toLocaleString()}</span></div>
              <div className="stat-row"><span className="stat-label">Monedas</span><span className="stat-value" style={{ color: '#ffe14a', fontSize: '0.9rem' }}><CoinMark /> {stats.goldEarned.toLocaleString()}</span></div>
              <div className="stat-row"><span className="stat-label">Sala</span><span className="stat-value" style={{ fontSize: '0.9rem' }}>{stats.currentRoomLabel || '—'}</span></div>
              <div className="stat-row"><span className="stat-label">Oleada</span><span className="stat-value" style={{ fontSize: '0.9rem' }}>{stats.wave > 0 ? stats.wave : '—'}</span></div>
            </div>
            <div className="hud-panel">
              <div className="stat-row"><span className="stat-label">Combo</span><span className="stat-value">x{stats.multiplier.toFixed(2)}</span></div>
              <div className="stat-row"><span className="stat-label">Nivel</span><span className="stat-value">{stats.level}</span></div>
              <div className="stat-row"><span className="stat-label">Arma</span><span className="stat-value" style={{ color: stats.weaponColor, fontSize: '0.85rem' }}>{stats.weaponName}</span></div>
            </div>
            {stats.minimap && screen !== 'map' && (
              <div className="hud-panel minimap-panel">
                <div className="stat-label" style={{ marginBottom: 4 }}>MAPA · {codeLabel(save.bindings.openMap)}</div>
                <MinimapView data={stats.minimap} />
                <div className="health-text" style={{ marginTop: 4 }}>{stats.roomsCleared}/{stats.roomsTotal} salas</div>
              </div>
            )}
          </div>
          {stats.boss && (
            <div className="boss-bar">
              <div className="name">
                {stats.boss.name}
                {stats.bossSequence && <span> · {stats.bossSequence.current}/{stats.bossSequence.total}</span>}
                {stats.boss.phase && (
                  <span style={{ marginLeft: 8, fontSize: '0.8em', color: '#ffe14a' }}>
                    — {stats.boss.phase}
                  </span>
                )}
              </div>
              <div className="bar">
                <div className="fill" style={{ width: `${(stats.boss.hp / stats.boss.maxHp) * 100}%` }} />
              </div>
            </div>
          )}
          {!stats.boss && stats.bossSequence?.nextIn !== undefined && (
            <div className="boss-bar">
              <div className="name">Segundo jefe en {stats.bossSequence.nextIn} s</div>
            </div>
          )}
          {stats.activeChallenge && (
            <div className="boss-bar" style={{ borderColor: stats.activeChallenge.failed ? 'rgba(255,42,75,0.6)' : 'rgba(255,204,0,0.5)' }}>
              <div className="name" style={{ color: stats.activeChallenge.failed ? 'var(--hazard-red)' : 'var(--street-yellow)' }}>
                {stats.activeChallenge.desc}
                {stats.activeChallenge.time !== undefined && !stats.activeChallenge.failed && (
                  <span style={{ marginLeft: 8 }}>⏱ {stats.activeChallenge.time}s</span>
                )}
                {stats.activeChallenge.failed && <span style={{ marginLeft: 8 }}>· FALLIDO</span>}
              </div>
            </div>
          )}
          <div className="hud-bottom">
            {nearbyPrompt && (
              <div className="weapon-prompt" style={{ borderColor: nearbyPrompt.color }}>
                <span className="keyboard-hint">[{codeLabel(save.bindings.interact)}] </span>{nearbyPrompt.name}
              </div>
            )}
            <div className="hud-bottom-row">
              <div className="health-bar-container">
                <div className="health-bar-bg"><div className="health-bar-fill" style={{ width: `${Math.max(0, (stats.hp / stats.maxHp) * 100)}%` }} /></div>
                <div className="xp-bar-bg"><div className="xp-bar-fill" style={{ width: `${Math.max(0, (stats.xp / stats.xpToNext) * 100)}%` }} /></div>
                <div className="health-text">HP {Math.ceil(stats.hp)}/{stats.maxHp}{stats.shield > 0 ? ` · ESCUDO ${stats.shield}` : ''}</div>
              </div>
              <div className="abilities">
                <div className="ability" title={`Energía ${Math.floor(stats.energy ?? 0)}/${stats.maxEnergy ?? 0}`}><span className="ability-glyph">ULT</span><span className="ability-key">{codeLabel(save.bindings.ultimate)}</span></div>
                <span className="ability-energy">EN {Math.floor(stats.energy ?? 0)}/{stats.maxEnergy ?? 0}{stats.ultimateShield ? ` · ESC ${stats.ultimateShield}` : ''}</span>
                <div className="ability ability-dash" aria-label="Dash"><span className="ability-glyph">D</span><div className="ability-cooldown-overlay" style={{ height: `${Math.max(0, (1 - stats.dashPct) * 100)}%` }} /><span className="ability-key">{codeLabel(save.bindings.dash).slice(0, 3)}</span></div>
                <div className="ability" style={{ borderColor: stats.weaponColor }} aria-label="Ataque"><span className="ability-glyph">A</span><span className="ability-key">{codeLabel(save.bindings.attack).slice(0, 3)}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {screen === 'playing' && !stats.inAbyss && stats.build && <RunLoadout build={stats.build} />}
      {screen === 'playing' && (
        <div className="touch-controls">
          <div className="touch-toolbar">
            {!stats.inAbyss && stats.build?.reserveWeaponName && <button type="button" className="touch-btn" onClick={() => engineRef.current?.pressTouchAction('swapWeapon')}>Cambiar arma</button>}
            {!stats.inAbyss && <button type="button" className="touch-btn" onClick={() => { engineRef.current?.pause(); setMapOrigin('playing'); setScreen('map'); }}>Mapa</button>}
            <button type="button" className="touch-btn" onClick={() => { engineRef.current?.pause(); setPauseSection('overview'); setScreen('paused'); }}>Pausa</button>
          </div>
          <TouchJoystick onMove={(x, y) => engineRef.current?.setTouchMove(x, y, x !== 0 || y !== 0)} />
          <div className="touch-buttons">
            <button type="button" className="touch-btn" disabled={!nearbyPrompt} onClick={() => engineRef.current?.pressTouchAction('interact')}>Acción</button>
            {!stats.inAbyss && <button type="button" className="touch-btn touch-ultimate" aria-label="Ultimate"
              disabled={!ultimateReady}
              onPointerDown={onTouchActionPointerDown('ultimate')} onClick={onTouchActionClick('ultimate')}>
              {ultimateTouchLabel}
            </button>}
            <button type="button" className="touch-btn dash" aria-label="Dash"
              disabled={!dashReady}
              onPointerDown={onTouchActionPointerDown('dash')} onClick={onTouchActionClick('dash')}>
              {dashReady ? 'Dash' : `Dash ${Math.round(stats.dashPct * 100)}%`}
            </button>
            {!stats.inAbyss && <button type="button" className="touch-btn touch-fire"
              onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); engineRef.current?.setTouchShoot(true); }}
              onPointerUp={() => engineRef.current?.setTouchShoot(false)}
              onPointerCancel={() => engineRef.current?.setTouchShoot(false)}
              onLostPointerCapture={() => engineRef.current?.setTouchShoot(false)}>Disparar</button>}
          </div>
        </div>
      )}

      {(screen === 'bus' || screen === 'ascension' || screen === 'credits' || (busService !== null && screen === busService)) && (
        <BusLobby active={screen === 'bus'} character={selected} roster={factionChars} historyUnlocked={historyUnlocked}
          bindings={save.bindings} onService={openBusService} onDepart={startGame}
          onDifficulty={() => setScreen('ascension')} onCredits={() => setScreen('credits')} onMenu={backToMenu} />
      )}

      <div className="overlay">
        {screen === 'faction' && (
          <div className="screen">
            <div className="screen-content">
              <h1 className="game-title">MOROS VS GITANOS</h1>
              <p className="game-subtitle">2 0 3 0</p>
              <h2 className="section-title" style={{ color: '#ffe14a' }}>ELIGE TU BANDO</h2>
              <p style={{ color: '#94a3b8', marginBottom: 20 }}>Esta decisión es permanente. Solo podrás jugar personajes del bando elegido.</p>
              <div className="faction-choices">
                <button type="button" className="menu-btn faction-choice faction-moros" onClick={() => pickFaction('bando_moros')}>
                  <span className="faction-sigil" aria-hidden="true">M</span><strong>MOROS</strong><small>GUARDIA · RESISTENCIA</small>
                </button>
                <button type="button" className="menu-btn faction-choice faction-gitanos" onClick={() => pickFaction('bando_gitanos')}>
                  <span className="faction-sigil" aria-hidden="true">G</span><strong>GITANOS</strong><small>RITMO · AUDACIA</small>
                </button>
              </div>
              <div className="screen-actions"><button type="button" className="menu-btn" onClick={backToMenu}>Volver</button></div>
            </div>
          </div>
        )}

        {(showTutorial || (!save.tutorialSeen && screen === 'chars' && hasFaction)) && (
          <div className="screen" style={{ zIndex: 20 }}>
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#ffe14a' }}>CÓMO JUGAR</h2>
              <div className="keyboard-settings" style={{ textAlign: 'left', fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.8, marginBottom: 16 }}>
                <p style={{ marginBottom: 8 }}><strong style={{ color: '#e2e8f0' }}>Objetivo:</strong> Sobrevive a 10 mapas de salas procedurales, derrota al jefe de cada mapa y desciende al siguiente.</p>
                <p style={{ marginBottom: 8 }}><strong style={{ color: '#e2e8f0' }}>Controles:</strong> {BINDING_ROWS.filter((r) => ['moveUp','moveDown','moveLeft','moveRight','attack','dash','interact','swapWeapon'].includes(r.action)).map((r) => `${r.label}: ${codeLabel(save.bindings[r.action])}`).join(' · ')}</p>
                <p style={{ marginBottom: 8 }}><strong style={{ color: '#e2e8f0' }}>Cofres y eventos:</strong> Las salas pueden contener cofres con armas y equipo, eventos interactivos con decisiones de riesgo/recompensa, o combates con oleadas de enemigos.</p>
                <p style={{ marginBottom: 8 }}><strong style={{ color: '#e2e8f0' }}>Build:</strong> Al subir de nivel eliges mejoras. Equipa armaduras de set para desbloquear sinergias. Consulta tu build con la tecla B.</p>
                <p><strong style={{ color: '#e2e8f0' }}>Modo sin fin:</strong> Tras la victoria puedes continuar con dificultad creciente. Tu puntuación y build se conservan.</p>
              </div>
              <p className="touch-instructions">Derrota al jefe de cada mapa. Usa el mando para moverte, Disparar para atacar y Acción junto a cofres y portales. En Pausa encontrarás tu equipo y los ajustes.</p>
              <button type="button" className="menu-btn primary full-width" onClick={() => {
                audio.play('button');
                setShowTutorial(false);
                if (!save.tutorialSeen) {
                  setSave((prev) => {
                    const next = { ...prev, tutorialSeen: true };
                    writeSave(next);
                    return next;
                  });
                }
              }}>Entendido</button>
            </div>
          </div>
        )}

        {screen === 'menu' && (
          <div className="screen bus-start">
            <div className="screen-content bus-start-content">
                <h1 className="game-title">MOROS VS GITANOS</h1>
                <h2 className="game-subtitle">2 0 3 0</h2>
                <div className="menu-grid">
                <button type="button" className="menu-btn primary" onClick={playFromMenu}>Jugar</button>
                <button type="button" className="menu-btn" onClick={() => { audio.play('button'); setOptionsOrigin('menu'); setScreen('options'); }}>Ajustes</button>
              </div>
            </div>
          </div>
        )}

        {screen === 'chronicles' && <Chronicles read={save.monuments} abyss={save.abyss} onVisit={revisitAbyss}
          onClose={returnToBus} />}
        {screen === 'hispania-history' && <HispaniaHistory read={save.monuments} abyss={save.abyss} onClose={returnToBus} />}

        {screen === 'audience' && audience && <AbyssAudience script={audience.script} line={audience.line}
          interactKey={save.bindings.interact} onAdvance={advanceAudience} />}
        {screen === 'garden-note' && gardenMessage && <GardenNote message={gardenMessage} onClose={() => {
          setGardenMessage(null);
          engineRef.current?.resume();
          setScreen('playing');
        }} />}

        {screen === 'monument' && inscription && <InscriptionDialog monument={inscription.monument}
          comment={save.abyss === 'revealed' ? inscription.comment : undefined}
          unlocked={ACHIEVEMENTS.filter(({ id }) => save.progress.achievements[id] && !inscription.previousAchievements[id]).map(entry => entry.name)}
          onClose={() => {
          setInscription(null);
          engineRef.current?.resume();
          setScreen('playing');
        }} />}

        {screen === 'chars' && (
          <div className="screen">
            <div className="screen-content run-setup character-roster">
              <h2 className="section-title">Elige personaje</h2>
              <div className="char-grid roster-grid">
                {availableChars.map((character) => (
                  <button type="button" key={character.id} className="char-card"
                    onClick={() => { setSelectedChar(character.id); setShowCharacterSheet(true); audio.play('button'); }}>
                    <CharacterPortrait id={character.id} variant="idle" />
                    <span className="name">{character.name}</span>
                  </button>
                ))}
              </div>
              <div className="screen-actions">
                <button type="button" className="menu-btn" onClick={backToMenu}>Volver</button>
              </div>
              {showCharacterSheet && (
                <dialog className="character-sheet" aria-labelledby="character-sheet-title"
                  ref={(dialog) => { if (dialog && !dialog.open) dialog.showModal(); }}
                  onCancel={() => setShowCharacterSheet(false)}>
                  <div className="character-sheet-body">
                    <div className="character-sheet-art">
                      <CharacterPortrait id={selected.id} variant="idle" />
                      <span>{factionName(selected.faction)}</span>
                    </div>
                    <div className="character-sheet-info">
                      <h2 id="character-sheet-title">{selected.name}</h2>
                      <dl className="character-stats">
                        <div><dt>Vida</dt><dd>{selected.stats.hp}</dd></div>
                        <div><dt>Energía</dt><dd>{selected.energy}</dd></div>
                        <div><dt>Velocidad</dt><dd>{selected.speedPct}%</dd></div>
                        <div><dt>Armadura</dt><dd>{selected.stats.armor}</dd></div>
                        <div><dt>Crítico</dt><dd>{Math.round(selected.stats.critChance * 100)}%</dd></div>
                      </dl>
                      <p className="character-weapon">Arma inicial · {getBaseWeapon(selected.startingWeapon).name}</p>
                      {selected.id === KRONOS_ID && <p>Estadísticas y habilidades en pruebas de balance.</p>}
                      <div className="character-power">
                        <h3>Pasiva · {selected.passiveName}</h3>
                        <p>{selected.passive.map(formatPassiveMod).join(' · ')}</p>
                      </div>
                      <div className="character-power">
                        <h3>Ultimate · {selected.ultimateName}</h3>
                        <p>{selected.ultimateDescription}</p>
                        <small>{selected.id === 'patriarca' ? 'Sin coste' : '25 de energía'} · 60 s de recarga</small>
                      </div>
                    </div>
                  </div>
                  <div className="screen-actions">
                    <button type="button" className="menu-btn" onClick={() => setShowCharacterSheet(false)}>Cambiar</button>
                    <button type="button" className="menu-btn primary" onClick={() => {
                      audio.play('button'); setShowCharacterSheet(false); setScreen('bus');
                    }}>Seleccionar</button>
                  </div>
                </dialog>
              )}
            </div>
          </div>
        )}

        {screen === 'ascension' && (() => {
          const difficulty = ASCENSION_LEVELS.find(level => level.level === save.activeAscension) ?? ASCENSION_LEVELS[0];
          return (
            <div className="screen">
              <div className="screen-content run-setup difficulty-screen">
                <h2 className="section-title">Elige dificultad</h2>
                <div className="difficulty-character">
                  <CharacterPortrait id={selected.id} variant="idle" /> <strong>{selected.name}</strong>
                </div>
                <label className="difficulty-field">
                  Nivel de ascensión
                  <select className="menu-btn" value={difficulty.level} onChange={(event) => {
                    const activeAscension = Number(event.target.value);
                    setSave(prev => {
                      const next = { ...prev, activeAscension };
                      writeSave(next);
                      return next;
                    });
                  }}>
                    {ASCENSION_LEVELS.map(level => (
                      <option key={level.level} value={level.level} disabled={level.level > save.highestAscension + 1}>
                        {level.level} · {level.name}{level.level > save.highestAscension + 1 ? ' (bloqueado)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="difficulty-description">{difficulty.description}</p>
                {difficulty.modifiers.length > 0 && (
                  <ul className="difficulty-modifiers">{difficulty.modifiers.map(modifier => <li key={modifier.id}>{modifier.label}</li>)}</ul>
                )}
                <details className="difficulty-seed">
                  <summary>Semilla de partida</summary>
                  <input type="text" aria-label="Semilla de partida" placeholder="Semilla (opcional)"
                    value={seedInput} onChange={(event) => setSeedInput(event.target.value)} />
                </details>
                <div className="screen-actions">
                  <button type="button" className="menu-btn primary" onClick={returnToBus}>Volver al autobús</button>
                </div>
              </div>
            </div>
          );
        })()}

        {screen === 'museum' && <BusMuseum save={save} onClose={returnToBus} onArmory={() => {
          audio.play('button');
          setScreen('armory');
        }} />}

        {screen === 'armory' && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#ffe14a' }}>ARMERÍA DE ARMAS</h2>
              <div className="list-scroll armory-grid">
                {(save.abyss === 'revealed' ? [...WEAPON_BASES, ABYSS_WEAPON] : WEAPON_BASES).map((w) => {
                  const discovered = !!save.armory[w.id];
                  const legacy = discovered ? getWeaponLegacyKind(w.id) : undefined;
                  return (
                    <div key={w.id} className={`item-card ${discovered ? '' : 'dim'}`} style={{ borderColor: discovered ? w.color : 'rgba(255,255,255,0.1)' }}>
                      {discovered && (
                        <img className="armory-weapon-sprite" src={`${import.meta.env.BASE_URL}assets/sprites/weapons/${w.id}.png`}
                          alt="" loading="lazy" draggable={false} />
                      )}
                      <div style={{ fontWeight: 800, color: discovered ? (w.mythic ? WEAPON_RARITY_COLORS.mythic : w.color) : '#888' }}>{discovered ? w.name : '???????'}</div>
                      {legacy && <span className={legacy + '-badge'}><LegacyMark kind={legacy} /> {WEAPON_LEGACIES[legacy].name}</span>}
                      <div style={{ fontSize: '0.75rem', color: '#8891b8', marginTop: 4 }}>
                        {discovered ? (<><div>Daño base: <strong>{w.damage}</strong> · Cadencia: {w.fireRate}/s</div><div>Proy: {w.count} · Perf: {w.pierce} · Tags: {w.tags.join(', ')}</div>{!w.mythic && <div style={{ marginTop: 2, opacity: 0.7 }}>La calidad se determina al generar el arma.</div>}</>) : (<div>Arma desconocida</div>)}
                        {discovered && w.mythic && (
                          <>
                            <p><strong>Mítica · {w.mythic.name}</strong> · {w.mythic.description}</p>
                            <p className="armory-weapon-lore">{w.mythic.lore}</p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="screen-actions">
                <button type="button" className="menu-btn" onClick={() => setShowCodex(true)}>Códice de sinergias</button>
                {busService === 'museum' ? (
                  <button type="button" className="menu-btn" onClick={() => openBusService('museum')}>Volver al museo</button>
                ) : <button type="button" className="menu-btn" onClick={returnToBus}>Volver al autobús</button>}
              </div>
            </div>
          </div>
        )}

        {screen === 'credits' && (
          <div className="screen">
            <div className="screen-content credits-screen">
              <h2 className="section-title">Créditos</h2>
              <dl>
                <div><dt>Creación y dirección</dt><dd>Kronos</dd></div>
                <div><dt>Diseño y desarrollo</dt><dd>Kronos</dd></div>
                <div><dt>Arte y ambientación</dt><dd>Kronos</dd></div>
                <div><dt>Agradecimientos</dt><dd>Lady69Dark y Wifi</dd></div>
              </dl>
              <button type="button" className="menu-btn" onClick={returnToBus}>Volver al autobús</button>
            </div>
          </div>
        )}
        {screen === 'bestiary' && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title">Bestiario de rivales</h2>
              <nav className="section-nav bestiary-tabs" aria-label="Secciones del bestiario">
                {([['bando_moros', 'Moros'], ['bando_gitanos', 'Gitanos'], ['profiles', 'Perfiles de combate']] as const).map(([id, label]) => (
                  <button type="button" className={bestiarySection === id ? 'menu-btn primary' : 'menu-btn'} key={id} aria-pressed={bestiarySection === id} onClick={() => setBestiarySection(id)}>{label}</button>
                ))}
              </nav>
              <div className="list-scroll bestiary-roster">
                {bestiarySection !== 'profiles' && getCharactersByFaction(bestiarySection).map((rival) => {
                      const kills = save.bestiary[rivalRecordKey(rival.id)] ?? 0;
                      return (
                        <article key={rival.id} className="item-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <strong className="bestiary-name"><CharacterPortrait id={rival.id} variant="idle" /> {rival.name}</strong>
                            <span style={{ color: kills > 0 ? '#39ff88' : 'var(--px-dim)', fontSize: '0.75rem' }}>
                              {kills > 0 ? `BAJAS: ${kills}` : 'SIN BAJAS'}
                            </span>
                          </div>
                          <p style={{ marginTop: 6, fontSize: '0.8rem', color: 'var(--px-dim)' }}>
                            {getBaseWeapon(rival.startingWeapon).name}
                          </p>
                        </article>
                      );
                })}
                {bestiarySection === 'profiles' && (
                <section className="bestiary-profiles">
                  {Object.entries(BESTIARY_LORE).filter(([id]) => (save.bestiary[id] ?? 0) > 0).map(([id, info]) => (
                    <div key={id} className="item-card">
                      <strong>{info.name}</strong> · {save.bestiary[id]} bajas
                      <p style={{ color: 'var(--px-dim)', fontSize: '0.8rem' }}>{info.desc}</p>
                    </div>
                  ))}
                  {!Object.keys(BESTIARY_LORE).some(id => (save.bestiary[id] ?? 0) > 0) && <p>Aún no has registrado bajas.</p>}
                </section>
                )}
              </div>
              <button type="button" className="menu-btn full-width" onClick={returnToBus}>Volver al autobús</button>
            </div>
          </div>
        )}

        {screen === 'shop' && (
          <div className="screen">
            <div className="screen-content economy-screen">
              <header className="economy-header">
                <h2 className="section-title">Tienda de mejoras</h2>
                <span className="economy-balance"><CoinMark /> {save.gold.toLocaleString()} monedas</span>
              </header>
              {(Object.keys(UPGRADES) as UpgradeKind[]).map(kind => {
                const upgrade = UPGRADES[kind];
                const level = save.upgrades[upgrade.field] ?? 0;
                const maxed = level >= upgrade.cap;
                const cost = upgradeCost(kind, level);
                return <div className="shop-row" key={kind}>
                  <div><strong>{upgrade.name}</strong><div>{upgrade.effect}</div>
                    <small>{level > upgrade.cap ? `Nivel ${level} · mejora conservada` : `Nivel ${level} de ${upgrade.cap}`}</small></div>
                  <button className="menu-btn primary" type="button" disabled={maxed || save.gold < cost} onClick={() => onBuy(kind)}>
                    {maxed ? 'Límite alcanzado' : <><CoinMark /> {cost.toLocaleString()}</>}
                  </button>
                </div>;
              })}
              <button type="button" className="menu-btn full-width" onClick={returnToBus}>Volver al autobús</button>
            </div>
          </div>
        )}

        {screen === 'casino' && <BusCasino gold={save.gold} onWallet={onCasinoWallet} onClose={returnToBus} />}

        {screen === 'gacha' && <BusGacha gold={save.gold} ownedPets={save.pets} onDraw={onDrawPet} onClose={returnToBus} />}

        {screen === 'pets' && (() => {
          const eqPet = save.equippedPet ? getPet(save.equippedPet) : undefined;
          const owned = PET_DEFS.filter((p) => save.pets[p.id]);
          return (
            <div className="screen">
              <div className="screen-content economy-screen">
                <header className="economy-header">
                  <h2 className="section-title">Mascotas</h2>
                  <span className="economy-balance"><CoinMark /> {save.gold.toLocaleString()} monedas</span>
                </header>

                <div className="detail-box" style={{ borderColor: eqPet ? `${eqPet.color}55` : undefined }}>
                  <div style={{ fontSize: '0.7rem', color: '#8891b8', marginBottom: 4 }}>EQUIPADA</div>
                  {eqPet ? (
                    <>
                      <div style={{ fontWeight: 800, color: PET_RARITY_COLORS[eqPet.rarity] }}><PetPortrait pet={eqPet} /> {eqPet.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: 4 }}>{eqPet.description}</div>
                      <div style={{ fontSize: '0.78rem', color: eqPet.color, marginTop: 4 }}>Habilidad: {eqPet.ability}</div>
                      <button type="button" className="menu-btn" style={{ marginTop: 8 }} onClick={() => onEquipPet(null)}>Desequipar</button>
                    </>
                  ) : (
                    <div style={{ color: '#666' }}>Ninguna mascota equipada.</div>
                  )}
                </div>

                <h3 style={{ color: '#39ff88', letterSpacing: '0.12em', margin: '4px 0 8px' }}>
                  DESBLOQUEADAS ({owned.length}/{PET_DEFS.length})
                </h3>
                <div className="list-scroll" style={{ maxHeight: 320 }}>
                  {owned.length === 0 && (
                    <p style={{ opacity: 0.7, fontSize: '0.85rem' }}>Aún no tienes mascotas.</p>
                  )}
                  {owned.map((pet) => {
                    const isEq = save.equippedPet === pet.id;
                    return (
                      <div key={pet.id} className="item-card" style={{ borderColor: `${PET_RARITY_COLORS[pet.rarity]}55` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontWeight: 800, color: PET_RARITY_COLORS[pet.rarity] }}><PetPortrait pet={pet} /> {pet.name}</span>
                          <button type="button" className={`menu-btn binding-btn ${isEq ? 'primary' : ''}`} onClick={() => onEquipPet(isEq ? null : pet.id)}>{isEq ? 'Equipada' : 'Equipar'}</button>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>{pet.description}</div>
                        <div style={{ fontSize: '0.72rem', color: pet.color, marginTop: 3 }}>Habilidad · {pet.ability}</div>
                        <div style={{ fontSize: '0.7rem', color: '#8891b8', marginTop: 3 }}>
                          Rareza {pet.rarity.toUpperCase()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button type="button" className="menu-btn full-width" onClick={returnToBus}>Volver al autobús</button>
              </div>
            </div>
          );
        })()}

        {screen === 'controls' && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#00f0ff' }}>CONTROLES Y TECLAS</h2>
              <div className="controls-info">
                <div className="keyboard-settings">
                <h3>Teclado actual</h3>
                {BINDING_ROWS.map((row) => (<p key={row.action}><strong>{codeLabel(save.bindings[row.action])}:</strong> {row.label}</p>))}
                <p style={{ marginTop: 8, opacity: 0.75 }}>Cambia las teclas en Opciones.</p>
                </div>
                <h3>Controles táctiles</h3>
                <p><strong>Joystick:</strong> movimiento</p>
                <p><strong>Disparar:</strong> mantén pulsado para apuntar al rival más cercano</p>
                <p><strong>Acción:</strong> interactúa con el objeto cercano</p>
                <p><strong>Esquiva y Ultimate:</strong> toca para activar</p>
              </div>
              <button type="button" className="menu-btn full-width" onClick={() => setScreen('options')}>Volver a ajustes</button>
            </div>
          </div>
        )}

        {screen === 'scores' && <BusRecords save={save} onClose={returnToBus} />}

        {screen === 'options' && (
          <div className="screen">
            <div className="screen-content options-screen-content">
              <h2 className="section-title">Ajustes</h2>
              <nav className="section-nav" aria-label="Secciones de ajustes">
                {([['audio', 'Audio'], ['controls', 'Controles'], ['accessibility', 'Accesibilidad'], ['faction', 'Bando'], ['save', 'Partida guardada']] as const).map(([id, label]) => (
                  <button type="button" key={id} aria-pressed={optionSection === id} onClick={() => { setOptionSection(id); setRebinding(null); }}>{label}</button>
                ))}
              </nav>
              <div className="options-layout">
                <div className="options-column" hidden={optionSection !== 'controls'}>
                  <h3 className="options-heading">Controles</h3>
                  <p className="touch-instructions">Usa el mando izquierdo para moverte. Mantén Disparar para apuntar al rival más cercano y toca Acción para abrir cofres o recoger objetos.</p>
                  <div className="keyboard-settings">
                  {rebinding && (<p style={{ color: '#00f0ff', marginBottom: 10 }}>Pulsa una tecla para «{BINDING_ROWS.find((r) => r.action === rebinding)?.label}» (ESC cancela)</p>)}
                  <div className="bindings-list">
                    {BINDING_ROWS.map((row) => (
                      <div key={row.action} className="binding-row"><span>{row.label}</span><button type="button" className={`menu-btn binding-btn ${rebinding === row.action ? 'primary' : ''}`} onClick={() => { audio.play('button'); setRebinding(row.action); }}>{codeLabel(save.bindings[row.action])}</button></div>
                    ))}
                  </div>
                  <button type="button" className="menu-btn" style={{ marginBottom: 10, width: '100%' }} onClick={() => { audio.play('button'); setSave((prev) => resetBindings(prev)); setRebinding(null); }}>Restablecer controles</button>
                  </div>
                </div>

                <div className="options-column" hidden={optionSection !== 'audio'}>
                  <h3 style={{ color: '#ffe14a', letterSpacing: '0.12em', margin: '0 0 10px', fontSize: '1rem' }}>AUDIO</h3>
                  <div className="volume-row">
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: 8 }}>Música:</span>
                    <input aria-label="Volumen de música" type="range" min={0} max={1} step={0.05} value={save.volume} onChange={(e) => onVolume(Number(e.target.value))} /><span>{Math.round(save.volume * 100)}%</span>
                  </div>
                  <div className="volume-row" style={{ marginTop: 0 }}>
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: 8 }}>Efectos:</span>
                    <input aria-label="Volumen de efectos" type="range" min={0} max={1} step={0.05} value={save.sfxVolume} onChange={(e) => onSfxVolume(Number(e.target.value))} /><span>{Math.round(save.sfxVolume * 100)}%</span>
                  </div>
                  <div className="volume-row" style={{ marginTop: 0 }}>
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: 8 }}>Música de menú:</span>
                    <select
                      className="menu-btn"
                      style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                      value={save.menuMusicId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        music.setMenuTrack(nextId);
                        setSave((prev) => {
                          const next = { ...prev, menuMusicId: nextId };
                          writeSave(next);
                          return next;
                        });
                      }}
                    >
                      {MENU_TRACKS.map((t) => (<option key={t.id} value={t.id} style={{ background: '#0a0c10' }}>{t.label}</option>))}
                    </select>
                  </div>

                </div>
                <div className="options-column" hidden={optionSection !== 'faction'}>
                  <h3 className="options-heading">Bando</h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 8 }}>
                    Bando actual: <strong style={{ color: save.faction ? factionColor(save.faction) : '#888' }}>{save.faction ? factionLabel(save.faction) : 'Ninguno'}</strong>
                  </p>
                  {!factionConfirm ? (
                    <button type="button" className="menu-btn" style={{ marginBottom: 10, width: '100%', borderColor: '#ff2a4b', color: '#ff2a4b' }} onClick={() => { audio.play('button'); setFactionConfirm(true); }}>
                      Cambiar bando (reinicia progreso)
                    </button>
                  ) : (
                    <div style={{ marginBottom: 10, padding: '10px 12px', background: 'rgba(255,42,75,0.15)', border: '1px solid rgba(255,42,75,0.5)', borderRadius: 4 }}>
                      <p style={{ color: '#ff2a4b', fontSize: '0.85rem', marginBottom: 8 }}>AVISO · Esto borrará TODO tu progreso (oro, mejoras, puntuaciones). ¿Confirmas?</p>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button type="button" className="menu-btn" onClick={doSwitchFaction} style={{ borderColor: '#ff2a4b', color: '#ff2a4b' }}>Sí, reiniciar</button>
                        <button type="button" className="menu-btn" onClick={() => { audio.play('button'); setFactionConfirm(false); }}>Cancelar</button>
                      </div>
                    </div>
                  )}

                </div>
                <div className="options-column" hidden={optionSection !== 'save'}>
                  <h3 className="options-heading">Partida guardada</h3>
                  <button type="button" className="menu-btn" style={{ marginBottom: 10, width: '100%' }} onClick={() => {
                    audio.play('button');
                    const json = exportSaveToJson(save);
                    const blob = new Blob([json], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `moros-vs-gitanos-2030-save-${Date.now()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}>Exportar partida</button>
                  <input type="file" accept="application/json" id="import-save-input" style={{ display: 'none' }} onChange={(e) => {
                    const file = e.target.files?.[0]; if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const imported = importSaveFromJson(String(reader.result));
                      if (!imported) { setImportError('El archivo no es una partida válida.'); return; }
                      writeSave(imported); setSave(imported); setImportError(null);
                    };
                    reader.readAsText(file); e.target.value = '';
                  }} />
                  <button type="button" className="menu-btn" style={{ marginBottom: 6, width: '100%' }} onClick={() => { audio.play('button'); document.getElementById('import-save-input')?.click(); }}>Importar partida</button>
                  {importError && (<p style={{ color: '#ff2a4b', fontSize: '0.8rem', marginBottom: 10 }}>{importError}</p>)}

                  <button type="button" className="menu-btn" style={{ marginBottom: 10, width: '100%' }} onClick={() => {
                    audio.play('button');
                    const fresh: SaveData = { faction: null, gold: 0, armory: { pulse_pistol: true }, bestiary: {}, relics: {}, worldEvents: {}, monuments: {}, abyss: 'unseen', upgrades: { permHpLevel: 0, permDamageLevel: 0 }, highScores: [], abyssScores: [], progress: newRunProgress(), volume: save.volume, sfxVolume: save.sfxVolume, bindings: { ...DEFAULT_BINDINGS }, pets: {}, equippedPet: null, highestAscension: 0, activeAscension: 0, tutorialSeen: false, assistMode: false, menuMusicId: 'menu1' };
                    writeSave(fresh); setSave(fresh); setRebinding(null); setScreen('menu');
                  }}>Borrar progreso</button>

                </div>
                <div className="options-column" hidden={optionSection !== 'accessibility'}>
                  <h3 className="options-heading">Accesibilidad</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, padding: '10px 12px', background: 'rgba(57,255,136,0.08)', border: '1px solid rgba(57,255,136,0.25)', borderRadius: 4 }}>
                    <input type="checkbox" checked={save.assistMode} onChange={(e) => {
                      const next = { ...save, assistMode: e.target.checked };
                      writeSave(next); setSave(next);
                    }} style={{ accentColor: '#39ff88', width: 18, height: 18 }} />
                    <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Modo asistido (-25% daño recibido) — pensado para quienes quieren disfrutar el contenido con menos presión de combate.</span>
                  </div>

                  <button type="button" className="menu-btn" style={{ marginBottom: 10, width: '100%' }} onClick={() => { audio.play('button'); setShowTutorial(true); }}>Ver tutorial</button>
                  <button type="button" className="menu-btn full-width" onClick={() => setScreen('controls')}>Ver controles</button>
                </div>
              </div>

              <button type="button" className="menu-btn full-width" style={{ marginTop: 8 }} onClick={() => { audio.play('button'); setRebinding(null); setScreen(optionsOrigin); }}>Volver</button>
            </div>
          </div>
        )}

        {showCodex && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#b04dff' }}>CÓDICE DE SINERGIAS</h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 12 }}>
                Sets de equipo y sus bonificaciones por piezas equipadas.
              </p>
              <div className="list-scroll" style={{ maxHeight: 420 }}>
                {SET_DEFS.map((set) => (
                  <div key={set.setId} style={{ marginBottom: 14, padding: '10px 12px', border: `1px solid ${set.color}55`, borderRadius: 4 }}>
                    <div style={{ color: set.color, fontWeight: 'bold', marginBottom: 4 }}>{set.name}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: 6 }}>{set.identity} — {set.playstyle}</div>
                    {set.bonuses.map((b) => (
                      <div key={b.pieces} style={{ fontSize: '0.78rem', color: '#e2e8f0', marginBottom: 2 }}>
                        ({b.pieces}) {b.description}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <button type="button" className="menu-btn full-width" style={{ marginTop: 12 }} onClick={() => { audio.play('button'); setShowCodex(false); }}>Volver</button>
            </div>
          </div>
        )}

        {(screen === 'paused' || screen === 'build') && (
          <div className="screen run-pause">
            <div className="screen-content run-pause-layout">
              <header className="run-pause-top">
                <h2>Pausa</h2>
                <button type="button" className="menu-btn primary" onClick={() => { audio.play('button'); engineRef.current?.resume(); setScreen('playing'); }}>Continuar</button>
              </header>

              <div className="run-pause-workspace">
                <nav className="run-pause-nav" aria-label="Secciones de pausa">
                  {PAUSE_SECTIONS.map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={pauseSection === id}
                      onClick={() => { audio.play('button'); setPauseSection(id); }}>{label}</button>
                  ))}
                </nav>
                <section className="run-pause-section" aria-label={PAUSE_SECTIONS.find(([id]) => id === pauseSection)?.[1]}>
                  {pauseSection === 'overview' ? (
                    <div className="run-overview">
                      <h3>{stats.biomeName}</h3>
                      <p>Mapa {stats.mapNumber}/{stats.totalMaps} · {stats.currentRoomLabel}</p>
                      {stats.worldEvent && <p><strong style={{ color: stats.worldEvent.color }}>{stats.worldEvent.name}</strong> · {stats.worldEvent.description}</p>}
                      <dl>
                        <div><dt>Vida</dt><dd>{Math.ceil(stats.hp)}/{stats.maxHp}</dd></div>
                        <div><dt>Energía</dt><dd>{Math.floor(stats.energy ?? 0)}/{stats.maxEnergy ?? 0}</dd></div>
                        <div><dt>Monedas</dt><dd>{stats.goldEarned.toLocaleString()}</dd></div>
                      </dl>
                      <p className="run-pause-seed">Semilla {engineRef.current?.getRunSeed()}
                        <button type="button" onClick={() => navigator.clipboard.writeText(String(engineRef.current?.getRunSeed()))}>Copiar</button>
                      </p>
                    </div>
                  ) : stats.build && <BuildPanel build={stats.build} section={pauseSection}
                    onSelectResonance={id => engineRef.current?.selectAncestralResonance(id)} />}
                </section>
              </div>

              <footer className="run-pause-actions">
                <button type="button" className="menu-btn" onClick={() => { audio.play('button'); setMapOrigin(screen === 'paused' ? 'paused' : 'playing'); setScreen('map'); }}>Mapa</button>
                <button type="button" className="menu-btn" onClick={() => { audio.play('button'); setOptionsOrigin('paused'); setScreen('options'); }}>Opciones</button>
                <button type="button" className="menu-btn" onClick={() => { audio.play('button'); setShowQuitConfirm(true); }}>Menú principal</button>
              </footer>
              {showQuitConfirm && (
                <div className="screen" style={{ zIndex: 20 }}>
                  <div className="screen-content">
                    <h2 className="section-title" style={{ color: '#ff2a4b' }}>¿SALIR AL MENÚ?</h2>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 16 }}>
                      Se guardará el oro y el progreso ganados hasta ahora en esta partida.
                    </p>
                    <div className="menu-grid">
                      <button
                        type="button"
                        className="menu-btn primary full-width"
                        style={{ borderColor: '#ff2a4b' }}
                        onClick={() => {
                          audio.play('button');
                          engineRef.current?.abandonRun();
                          setShowQuitConfirm(false);
                          setScreen('menu');
                        }}
                      >
                        Sí, salir
                      </button>
                      <button
                        type="button"
                        className="menu-btn full-width"
                        onClick={() => { audio.play('button'); setShowQuitConfirm(false); }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'event' && eventData && (
          <div className="screen">
            <div className="screen-content">
              {eventPortrait && <img className="event-npc-portrait" src={eventPortrait} alt="" />}
              <h2 className="section-title" style={{ color: eventData.instance.color }}>
                {eventData.instance.icon} {eventData.instance.name}
              </h2>
              <div style={{ marginBottom: 16, color: '#94a3b8', fontSize: '0.85rem' }}>
                {eventData.instance.description}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {eventData.instance.options?.map((opt, i) => {
                  const canAffordGold = !opt.costGold || stats.goldEarned >= opt.costGold;
                  const canAffordHp = !opt.costHpPct || stats.hp > stats.maxHp * opt.costHpPct;
                  const canAfford = canAffordGold && canAffordHp;

                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!canAfford}
                      className="menu-btn"
                      style={{ textAlign: 'left', opacity: canAfford ? 1 : 0.5 }}
                      onClick={() => {
                        eventData.resolve(i);
                        setEventData(null);
                        engineRef.current?.resume();
                        setScreen('playing');
                      }}
                    >
                      <div style={{ fontWeight: 800, color: opt.color, marginBottom: 4 }}>{opt.label}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{opt.description}</div>
                      {(opt.costGold || opt.costHpPct) && (
                        <div style={{ fontSize: '0.7rem', marginTop: 6, color: '#ff2a4b' }}>
                          Coste: {opt.costGold ? <><CoinMark /> {opt.costGold}</> : null} {opt.costHpPct ? `Pierdes ${Math.round(opt.costHpPct * 100)}% de Vida Max` : ''}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <button type="button" className="menu-btn full-width" onClick={() => {
                eventData.resolve(null);
                setEventData(null);
                engineRef.current?.resume();
                setScreen('playing');
              }}>
                Ignorar
              </button>
            </div>
          </div>
        )}

        {screen === 'pickupchoice' && pickupChoice && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#ffe14a' }}>
                OBJETOS EN EL SUELO ({pickupChoice.items.length})
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 14 }}>
                Hay varios objetos juntos. Elige cuál deseas inspeccionar o recoger:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {pickupChoice.items.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    className="menu-btn"
                    style={{ textAlign: 'left', borderColor: `${it.color}66` }}
                    onClick={() => {
                      const res = pickupChoice.resolve;
                      setPickupChoice(null);
                      // Se vuelve al juego ANTES de resolver: si el objeto es equipo, el motor abre su propio modal justo después.
                      setScreen('playing');
                      res(it.id);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, color: it.color, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {it.kind === 'weapon' ? (
                          <span className="ui-mark" aria-hidden="true">ARM</span>
                        ) : (
                          <EquipIcon setId={it.setId} slot={it.slot!} frame={EQ_COLORS[it.rarity as keyof typeof EQ_COLORS]} />
                        )}
                        {it.name}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: it.color }}>{it.rarity.toUpperCase()}</span>
                    </div>
                    {it.description && (
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>
                        {it.description}
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="menu-btn full-width"
                onClick={() => {
                  const res = pickupChoice.resolve;
                  setPickupChoice(null);
                  setScreen('playing');
                  res(null);
                }}
              >
                Cancelar (Esc)
              </button>
            </div>
          </div>
        )}

        {screen === 'itempickup' && itemPickup && (() => {
          const curEq = itemPickup.equipped.find((e) => e.slot === itemPickup.item.slot);
          return (
            <div className="screen">
              <div className="screen-content">
                <h2 className="section-title" style={{ color: itemPickup.item.color }}>
                  <EquipIcon setId={itemPickup.item.setId} slot={itemPickup.item.slot} frame={EQ_COLORS[itemPickup.item.rarity as keyof typeof EQ_COLORS]} fallback={itemPickup.item.icon} /> OBJETO ENCONTRADO · {EQUIP_SLOT_LABELS[itemPickup.item.slot].toUpperCase()}
                </h2>

                <div className="equipment-comparison">
                  <div style={{ padding: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 4, textAlign: 'left' }}>
                    <div style={{ fontSize: '0.7rem', color: '#8891b8', marginBottom: 6 }}>EQUIPADO</div>
                    {curEq ? (
                      <>
                        <div style={{ fontWeight: 800, color: curEq.color, marginBottom: 4 }}><EquipIcon setId={curEq.setId} slot={curEq.slot} frame={EQ_COLORS[curEq.rarity as keyof typeof EQ_COLORS]} fallback={curEq.icon} /> {curEq.name}</div>
                        <div style={{ fontSize: '0.7rem', color: EQ_COLORS[curEq.rarity as keyof typeof EQ_COLORS] ?? '#888', marginBottom: 4 }}>{curEq.rarity.toUpperCase()}</div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{curEq.description}</div>
                        <div style={{ fontSize: '0.7rem', color: '#8891b8', marginTop: 6 }}>
                          {curEq.mods.map((m, j) => <span key={j} style={{ marginRight: 8 }}>{m.label}</span>)}
                        </div>
                      </>
                    ) : (
                      <div style={{ color: '#555', fontSize: '0.8rem' }}>(Vacío)</div>
                    )}
                  </div>
                  <div style={{ padding: 10, background: 'rgba(0,0,0,0.3)', border: `2px solid ${itemPickup.item.color}66`, borderRadius: 4, textAlign: 'left' }}>
                    <div style={{ fontSize: '0.7rem', color: '#39ff88', marginBottom: 6 }}>ENCONTRADO</div>
                    <div style={{ fontWeight: 800, color: itemPickup.item.color, marginBottom: 4 }}><EquipIcon setId={itemPickup.item.setId} slot={itemPickup.item.slot} frame={EQ_COLORS[itemPickup.item.rarity as keyof typeof EQ_COLORS]} fallback={itemPickup.item.icon} /> {itemPickup.item.name}</div>
                    <div style={{ fontSize: '0.7rem', color: EQ_COLORS[itemPickup.item.rarity as keyof typeof EQ_COLORS] ?? '#888', marginBottom: 4 }}>{itemPickup.item.rarity.toUpperCase()}</div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{itemPickup.item.description}</div>
                    <div style={{ fontSize: '0.7rem', color: '#8891b8', marginTop: 6 }}>
                      {itemPickup.item.mods.map((m, j) => <span key={j} style={{ marginRight: 8 }}>{m.label}</span>)}
                    </div>
                  </div>
                </div>

                <div className="menu-grid">
                  <button type="button" className="menu-btn primary" onClick={() => {
                    itemPickup.resolve(itemPickup.item.slot);
                    setItemPickup(null);
                    engineRef.current?.resume();
                    setScreen('playing');
                  }}>
                    Equipar
                  </button>
                  <button type="button" className="menu-btn" onClick={() => {
                    itemPickup.resolve(null);
                    setItemPickup(null);
                    engineRef.current?.resume();
                    setScreen('playing');
                  }}>
                    Mantener {curEq ? 'actual' : 'vacío'}
                  </button>
                </div>
                {itemPickup.item.setId && (
                  <div style={{ marginTop: 12, fontSize: '0.75rem', color: '#b04dff' }}>
                    Pertenece al conjunto: <strong>{itemPickup.item.setId.replace('set_','')}</strong>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {screen === 'map' && (
          <div className="screen">
            <div className="screen-content" style={{ maxWidth: 820 }}>
              <h2 className="section-title" style={{ color: stats.biomeColor }}>
                {stats.biomeIcon} {stats.biomeName.toUpperCase()} · MAPA {stats.mapNumber}/{stats.totalMaps}
              </h2>
              <p style={{ color: '#94a3b8', marginBottom: 12, fontSize: '0.85rem' }}>Sala actual, descubiertas y pasillos · {codeLabel(save.bindings.openMap)} / ESC para cerrar</p>
              {stats.minimap && (
                <>
                  <MinimapView data={stats.minimap} large />
                  {stats.minimap.rooms.some(room => room.pendingInscription) && (
                    <p className="minimap-inscription-legend">
                      <PendingInscriptionMark size={14} /> Inscripción pendiente
                    </p>
                  )}
                </>
              )}
              <div className="menu-grid" style={{ marginTop: 16 }}>
                <button type="button" className="menu-btn primary full-width" onClick={() => { audio.play('button'); if (mapOrigin === 'playing') engineRef.current?.resume(); setScreen(mapOrigin); }}>Cerrar mapa</button>
              </div>
            </div>
          </div>
        )}

        {screen === 'levelup' && (
          <div className="screen">
            <div className="screen-content">
              <h2 className="section-title" style={{ color: '#b04dff' }}>SUBIDA DE NIVEL</h2>
              <p style={{ color: '#94a3b8', marginBottom: 8 }}>Elige una mejora para tu run</p>
              <div className="skill-grid">
                {skillChoices.map((s) => (<button type="button" key={s.id} className="skill-card" onClick={() => chooseSkill(s.id)}><div className="title"><span className="icon">{s.icon}</span>{s.name}</div><div className="desc">{s.description}</div></button>))}
              </div>
            </div>
          </div>
        )}

        {(screen === 'gameover' || screen === 'victory') && (
          <div className="screen">
            <div className={isKronos ? 'screen-content kronos-results' : 'screen-content'}>
              {isKronos
                ? <KronosFinale won={screen === 'victory'} fell={screen === 'gameover' && stats.hp <= 0} />
                : <h2 className="section-title" style={{ color: endResult === 'victory' ? '#39ff88' : '#ff2a4b' }}>{endResult === 'victory' ? 'VICTORIA 2030' : 'CAÍDA EN LAS CALLES'}</h2>}
              <div className="detail-box">
                <div className="stat-row"><span>Puntos</span><span className="stat-value score">{stats.score.toLocaleString()}</span></div>
                <div className="stat-row"><span>Salas</span><span className="stat-value">{stats.roomsCleared}/{stats.roomsTotal}</span></div>
                <div className="stat-row"><span>Bajas</span><span className="stat-value">{stats.kills}</span></div>
                <div className="stat-row"><span>Monedas ganadas</span><span className="stat-value"><CoinMark /> {stats.goldEarned}</span></div>
                {!!stats.victoryGoldBonus && (
                  <div className="stat-row"><span>Incluye el bono de La Gran Cacería</span><span className="stat-value"><CoinMark /> {stats.victoryGoldBonus}</span></div>
                )}
              </div>

              {(() => {
                const start = runStartRef.current;
                const runUnlocks = {
                  weapons: Object.keys(save.armory).filter(id => save.armory[id] && !start.armory[id]),
                  bestiary: CHARACTERS.filter(({ id }) => {
                    const key = rivalRecordKey(id);
                    return (save.bestiary[key] ?? 0) > 0 && (start.bestiary[key] ?? 0) === 0;
                  }).map(({ id }) => id),
                  ascension: save.highestAscension > start.highestAscension ? save.highestAscension : null,
                  newHighScore: stats.score > start.topScore,
                  achievements: ACHIEVEMENTS.filter(({ id }) => save.progress.achievements[id] && !start.achievements[id]),
                };
                const hasUnlocks =
                  runUnlocks.weapons.length > 0 ||
                  runUnlocks.bestiary.length > 0 ||
                  runUnlocks.ascension !== null ||
                  runUnlocks.achievements.length > 0 ||
                  runUnlocks.newHighScore;
                if (!hasUnlocks) return null;
                return (
                  <div className="detail-box" style={isKronos ? undefined : { borderColor: 'rgba(255,204,0,0.4)' }}>
                    <div style={{ fontWeight: 800, color: isKronos ? '#e5c4ff' : '#ffe14a', letterSpacing: '0.12em', marginBottom: 8 }}>
                      DESBLOQUEOS DE ESTA PARTIDA
                    </div>
                    {runUnlocks.newHighScore && (
                      <div style={{ fontSize: '0.85rem', color: '#39ff88', marginBottom: 6 }}>NUEVO RÉCORD DE PUNTUACIÓN</div>
                    )}
                    {runUnlocks.achievements.length > 0 && (
                      <p><strong>Logros desbloqueados</strong> · {runUnlocks.achievements.map(achievement => achievement.name).join(' · ')}</p>
                    )}
                    {runUnlocks.ascension !== null && (() => {
                      const al = ASCENSION_LEVELS.find((l) => l.level === runUnlocks.ascension);
                      return (
                        <div style={{ fontSize: '0.85rem', color: '#00c8ff', marginBottom: 6 }}>
                          Ascensión desbloqueada: {al ? <>{al.icon} {al.name} (Nivel {al.level})</> : `Nivel ${runUnlocks.ascension}`}
                        </div>
                      );
                    })()}
                    {runUnlocks.weapons.length > 0 && (
                      <div style={{ marginBottom: 6 }}>
                        <div style={{ fontSize: '0.72rem', color: '#8891b8', letterSpacing: '0.1em' }}>ARMAS NUEVAS (ARMERÍA)</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                          {runUnlocks.weapons.map((id) => {
                            const w = id === ABYSS_WEAPON.id ? ABYSS_WEAPON : WEAPON_BASES.find((b) => b.id === id);
                            return (
                              <span key={id} style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 3, border: `1px solid ${w?.color ?? '#888'}55`, color: w?.color ?? '#e2e8f0' }}>
                                {w?.name ?? id}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {runUnlocks.bestiary.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.72rem', color: '#8891b8', letterSpacing: '0.1em' }}>ENEMIGOS DESCUBIERTOS (BESTIARIO)</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                          {runUnlocks.bestiary.map((id) => {
                            const rival = getCharacter(id);
                            return (
                              <span key={id} style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 3, border: '1px solid rgba(255,59,92,0.3)', color: '#ff3b5c' }}>
                                {rival.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {showModifierChoice && (
                <div className="screen" style={{ zIndex: 20 }}>
                  <div className="screen-content">
                    <h2 className="section-title" style={{ color: '#b04dff' }}>ELIGE UN MODIFICADOR</h2>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 12 }}>
                      Se acumula con los que ya tengas activos en esta partida.
                    </p>
                    <div className="menu-grid">
                      {engineRef.current?.getEndlessModifierChoices().map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          className="menu-btn full-width"
                          style={{ textAlign: 'left' }}
                          onClick={() => {
                            audio.play('levelup');
                            engineRef.current?.applyEndlessModifier(mod.id);
                            engineRef.current?.continueEndless();
                            setShowModifierChoice(false);
                            setEndResult(null);
                            setScreen('playing');
                          }}
                        >
                          {mod.icon} <strong>{mod.label}</strong><br />
                          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{mod.description}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        className="menu-btn primary full-width"
                        onClick={() => {
                          audio.play('button');
                          engineRef.current?.continueEndless();
                          setShowModifierChoice(false);
                          setEndResult(null);
                          setScreen('playing');
                        }}
                      >
                        Sin modificador, continuar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="menu-grid">
                {endResult === 'victory' && (
                  <button
                    type="button"
                    className="menu-btn primary full-width"
                    style={{ borderColor: '#b04dff' }}
                    onClick={() => { audio.play('button'); setShowModifierChoice(true); }}
                  >
                    Continuar · Ciclo {(stats.cycle ?? 1) + 1}
                  </button>
                )}
                <button type="button" className="menu-btn primary" onClick={startGame}>Reintentar</button>
                <button type="button" className="menu-btn" onClick={backToMenu}>Menú</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

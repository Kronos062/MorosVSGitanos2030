import type { InputAction, KeyBindings } from './types';
import { CHARACTERS, type Faction } from '../content/characters';
import { WORLD_EVENTS } from '../content/worldEvents';
import { getRelic } from '../content/items';
import { getPet } from '../content/pets';
import { getMonument } from '../content/monuments';
import type { AbyssProgress } from '../content/abyss';
import { getMaxAscensionLevel } from '../content/ascension';
import { KRONOS_ID } from '../content/kronos';
import { ACHIEVEMENTS, checkAchievements, checkNarrativeAchievements, checkSecretDiscoveries, type AchievementFlags } from './achievements';
import { PET_BATCH_SIZE, PET_DUPLICATE_REFUND, PET_ROLL_PRICE, pickGachaPet, UPGRADES, upgradeCost, type PetDraw, type PetDrawCount, type UpgradeKind } from './lobbyEconomy';
import { LEGACY_KINDS, newRunProgress, registerRunSnapshot, type LegacyPlaytime, type RunProgress, type RunSnapshot } from './runProgress';

export interface HighScore {
  score: number;
  wave: number;
  kills: number;
  characterId: string;
  date: string;
}

export interface PermanentUpgrades {
  permHpLevel: number;
  permDamageLevel: number;
  permArmorLevel?: number;
  permDashLevel?: number;
  permCritLevel?: number;
  permEnergyLevel?: number;
}

export interface SaveData {
  faction: Faction | null;
  gold: number;
  armory: Record<string, boolean>;
  bestiary: Record<string, number>;
  relics: Record<string, boolean>;
  worldEvents: Record<string, WorldEventDiscovery>;
  monuments: Record<string, boolean>;
  abyss: AbyssProgress;
  upgrades: PermanentUpgrades;
  highScores: HighScore[];
  abyssScores: HighScore[];
  progress: RunProgress;
  volume: number;
  bindings: KeyBindings;
  /** Permanently unlocked pets (id → true). */
  pets: Record<string, boolean>;
  /** Currently equipped pet id, or null. Persists between runs. */
  equippedPet: string | null;
  /** Highest ascension level unlocked. Normal (0) is always unlocked. */
  highestAscension: number;
  /** Currently selected ascension level for the next run. */
  activeAscension: number;
  /** Whether the first-time tutorial overlay has been dismissed. */
  tutorialSeen: boolean;
  /** Accessibility: reduces incoming damage by 25%. */
  assistMode: boolean;
  /** Chosen menu background music track ID. */
  menuMusicId: string;
  /** Volume for sound effects (separate from music volume). */
  sfxVolume: number;
}

interface WorldEventDiscovery {
  count: number;
  firstSeen: string;
  lastSeen: string;
}

const KEY = 'mvg2030_save_v1';

export const DEFAULT_BINDINGS: KeyBindings = {
  moveUp: 'KeyW',
  moveDown: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  attack: 'Mouse0',
  dash: 'ShiftLeft',
  ultimate: 'KeyQ',
  interact: 'KeyE',
  swapWeapon: 'KeyR',
  pause: 'KeyP',
  openBuild: 'KeyB',
  openMap: 'Tab',
};

const DEFAULT_SAVE: SaveData = {
  faction: null,
  gold: 0,
  armory: { pulse_pistol: true },
  bestiary: {},
  relics: {},
  worldEvents: {},
  monuments: {},
  abyss: 'unseen',
  upgrades: { permHpLevel: 0, permDamageLevel: 0 },
  highScores: [],
  abyssScores: [],
  progress: newRunProgress(),
  volume: 0.7,
  sfxVolume: 0.7,
  bindings: { ...DEFAULT_BINDINGS },
  pets: {},
  equippedPet: null,
  highestAscension: 0,
  activeAscension: 0,
  tutorialSeen: false,
  assistMode: false,
  menuMusicId: 'menu1',
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, def: number, min: number, max: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
const int = (v: unknown, def: number, min: number, max: number): number => Math.round(num(v, def, min, max));

function numberRecord(v: unknown, integer = true): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObj(v)) return out;
  for (const [k, n] of Object.entries(v)) {
    if (typeof n === 'number' && Number.isFinite(n) && n >= 0) out[k] = integer ? Math.floor(n) : n;
  }
  return out;
}

function boolRecord(v: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!isObj(v)) return out;
  for (const [k, b] of Object.entries(v)) if (b === true) out[k] = true;
  return out;
}

function sanitizeHighScores(v: unknown): HighScore[] {
  if (!Array.isArray(v)) return [];
  const out: HighScore[] = [];
  for (const h of v) {
    if (!isObj(h)) continue;
    out.push({
      score: num(h.score, 0, 0, Number.MAX_SAFE_INTEGER),
      wave: int(h.wave, 0, 0, 1_000_000),
      kills: int(h.kills, 0, 0, 1_000_000),
      characterId: typeof h.characterId === 'string' ? h.characterId : '',
      date: typeof h.date === 'string' ? h.date : '',
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 10);
}

function sanitizeRunProgress(input: unknown): RunProgress {
  if (!isObj(input)) return newRunProgress();
  const count = (value: unknown) => int(value, 0, 0, Number.MAX_SAFE_INTEGER);
  const counts = (value: Record<string, unknown>) => ({
    playedMs: count(value.playedMs), kills: count(value.kills), bosses: count(value.bosses), gold: count(value.gold),
  });
  const legacyTimes = (value: unknown): LegacyPlaytime => {
    if (!isObj(value)) return {};
    return Object.fromEntries(LEGACY_KINDS.flatMap(kind => {
      const time = count(value[kind]);
      return time > 0 ? [[kind, time]] : [];
    }));
  };
  const characters = isObj(input.characterRuns) ? input.characterRuns : {};
  const runs = count(input.runs);
  const wins = Math.min(runs, count(input.wins));
  const bestCycle = count(input.bestCycle);
  const flags = isObj(input.achievements) ? input.achievements : {};
  const achievements: AchievementFlags = {};
  for (const { id } of ACHIEVEMENTS) if (flags[id] === true) achievements[id] = true;
  const last = input.latest;
  const snapshot = isObj(last) && isObj(last.snapshot) ? last.snapshot : null;
  return {
    ...counts(input),
    runs,
    wins,
    bestCycle,
    legacyMs: legacyTimes(input.legacyMs),
    characterRuns: Object.fromEntries(CHARACTERS.flatMap(({ id }) => {
      const played = count(characters[id]);
      return played > 0 ? [[id, played]] : [];
    })),
    achievements: checkAchievements(achievements, wins, bestCycle),
    latest: isObj(last) && typeof last.id === 'string' && last.id && snapshot ? {
      id: last.id,
      snapshot: { ...counts(snapshot), cycle: count(snapshot.cycle), won: snapshot.won === true, legacyMs: legacyTimes(snapshot.legacyMs) },
    } : null,
  };
}

function mergeBindingsSafe(raw: unknown): KeyBindings {
  const out: KeyBindings = { ...DEFAULT_BINDINGS };
  if (!isObj(raw)) return out;
  for (const action of Object.keys(DEFAULT_BINDINGS) as InputAction[]) {
    const code = raw[action];
    if (typeof code === 'string' && code.length > 0 && code.length < 32) out[action] = code;
  }
  const used = new Set(Object.keys(out).filter(action => action !== 'swapWeapon').map(action => out[action as InputAction]));
  if (used.has(out.swapWeapon)) {
    out.swapWeapon = ['KeyR', 'KeyX', 'Digit2', 'KeyC', 'KeyV', 'KeyF', 'KeyG', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI']
      .find(code => !used.has(code))!;
  }
  return out;
}

function normalizeSave(input: unknown): SaveData {
  const parsed: Record<string, unknown> = isObj(input) ? input : {};
  const volume = num(parsed.volume, 0.7, 0, 1);
  const up = isObj(parsed.upgrades) ? parsed.upgrades : {};
  const discoveries = isObj(parsed.worldEvents) ? parsed.worldEvents : {};
  const worldEvents = Object.fromEntries(WORLD_EVENTS.flatMap(({ id }) => {
    const record = discoveries[id];
    if (!isObj(record) || typeof record.firstSeen !== 'string' || !Number.isFinite(Date.parse(record.firstSeen))) return [];
    const count = int(record.count, 0, 0, Number.MAX_SAFE_INTEGER);
    if (!count) return [];
    const lastSeen = typeof record.lastSeen === 'string' && Number.isFinite(Date.parse(record.lastSeen)) ? record.lastSeen : record.firstSeen;
    return [[id, { count, firstSeen: record.firstSeen, lastSeen }]];
  }));
  const relics = Object.fromEntries(Object.entries(boolRecord(parsed.relics)).filter(([id]) => getRelic(id)));
  const progress = sanitizeRunProgress(parsed.progress);
  const highest = parsed.highestAscension;
  const highestAscension = typeof highest === 'number' && Number.isInteger(highest) &&
    highest >= 0 && highest <= getMaxAscensionLevel() ? highest : 0;
  const active = parsed.activeAscension;
  const activeAscension = typeof active === 'number' && Number.isInteger(active)
    ? Math.max(0, Math.min(active, highestAscension))
    : 0;
  return {
    faction: parsed.faction === 'bando_moros' || parsed.faction === 'bando_gitanos' ? parsed.faction : null,
    gold: int(parsed.gold, 0, 0, Number.MAX_SAFE_INTEGER),
    armory: { pulse_pistol: true, ...boolRecord(parsed.armory) },
    bestiary: numberRecord(parsed.bestiary),
    relics,
    worldEvents,
    monuments: Object.fromEntries(Object.entries(boolRecord(parsed.monuments)).filter(([id]) => getMonument(id))),
    abyss: parsed.abyss === 'open' || parsed.abyss === 'revealed' ? parsed.abyss : 'unseen',
    upgrades: {
      permHpLevel: int(up.permHpLevel, 0, 0, 1000),
      permDamageLevel: int(up.permDamageLevel, 0, 0, 1000),
      permArmorLevel: int(up.permArmorLevel, 0, 0, UPGRADES.armor.cap),
      permDashLevel: int(up.permDashLevel, 0, 0, UPGRADES.dash.cap),
      permCritLevel: int(up.permCritLevel, 0, 0, UPGRADES.crit.cap),
      permEnergyLevel: int(up.permEnergyLevel, 0, 0, UPGRADES.energy.cap),
    },
    highScores: sanitizeHighScores(parsed.highScores).filter(score => score.characterId !== KRONOS_ID),
    abyssScores: parsed.abyss === 'revealed'
      ? sanitizeHighScores(parsed.abyssScores).filter(score => score.characterId === KRONOS_ID)
      : [],
    progress: { ...progress, achievements: checkSecretDiscoveries(progress.achievements, relics) },
    volume,
    sfxVolume: num(parsed.sfxVolume, volume, 0, 1),
    bindings: mergeBindingsSafe(parsed.bindings),
    pets: boolRecord(parsed.pets),
    equippedPet: typeof parsed.equippedPet === 'string' ? parsed.equippedPet : null,
    highestAscension,
    activeAscension,
    tutorialSeen: parsed.tutorialSeen === true,
    assistMode: parsed.assistMode === true,
    menuMusicId: typeof parsed.menuMusicId === 'string' ? parsed.menuMusicId : 'menu1',
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    return normalizeSave(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

/** Guarda sin lanzar excepciones (cuota llena, modo privado...): el juego sigue funcionando sin persistencia. */
export function writeSave(data: SaveData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.warn('[save] No se pudo guardar la partida:', err);
    return false;
  }
}

export function exportSaveToJson(data: SaveData): string {
  return JSON.stringify(data, null, 2);
}

/** Returns null if the JSON is malformed — caller shows an error. */
export function importSaveFromJson(json: string): SaveData | null {
  try {
    const parsed: unknown = JSON.parse(json);
    // Un JSON válido que no parece una partida (p. ej. {} o 123) no debe borrar el progreso.
    if (!isObj(parsed)) return null;
    const known = ['faction', 'gold', 'armory', 'bestiary', 'upgrades', 'highScores', 'bindings', 'pets', 'volume'];
    if (!known.some((k) => k in parsed)) return null;
    return normalizeSave(parsed);
  } catch {
    return null;
  }
}

export function discoverWeapon(data: SaveData, weaponId: string): SaveData {
  if (data.armory[weaponId]) return data;
  const next = { ...data, armory: { ...data.armory, [weaponId]: true } };
  writeSave(next);
  return next;
}

export function discoverRelic(data: SaveData, relicId: string): SaveData {
  if (!getRelic(relicId) || data.relics[relicId]) return data;
  const relics = { ...data.relics, [relicId]: true };
  const progress = { ...data.progress, achievements: checkSecretDiscoveries(data.progress.achievements, relics) };
  const next = { ...data, relics, progress };
  writeSave(next);
  return next;
}

export function recordMonument(data: SaveData, monumentId: string): SaveData {
  if (!getMonument(monumentId) || data.monuments[monumentId]) return data;
  const monuments = { ...data.monuments, [monumentId]: true };
  const achievements = checkNarrativeAchievements(data.progress.achievements, monuments);
  const next = { ...data, monuments, progress: { ...data.progress, achievements } };
  writeSave(next);
  return next;
}

export function recordAbyssPassage(data: SaveData): SaveData {
  if (data.abyss !== 'unseen') return data;
  const progress = { ...data.progress, achievements: { ...data.progress.achievements, abyss_open: true as const } };
  const next: SaveData = { ...data, abyss: 'open', progress };
  writeSave(next);
  return next;
}

export function recordAbyssAudience(data: SaveData): SaveData {
  if (data.abyss !== 'open') return data;
  const progress = { ...data.progress, achievements: { ...data.progress.achievements, abyss_revealed: true as const } };
  const next: SaveData = { ...data, abyss: 'revealed', progress };
  writeSave(next);
  return next;
}

export function recordAbyssHomecoming(data: SaveData): SaveData {
  if (data.abyss !== 'revealed' || data.progress.achievements.abyss_homecoming) return data;
  const progress = { ...data.progress, achievements: { ...data.progress.achievements, abyss_homecoming: true as const } };
  const next = { ...data, progress };
  writeSave(next);
  return next;
}

export function rescuePet(data: SaveData, petId: string): SaveData {
  if (data.pets[petId] || getPet(petId)?.source !== 'exploration') return data;
  const next = { ...data, pets: { ...data.pets, [petId]: true } };
  writeSave(next);
  return next;
}

export function recordWorldEvent(data: SaveData, id: string, runDate: string): SaveData {
  if (!WORLD_EVENTS.some(event => event.id === id) || !Number.isFinite(Date.parse(runDate))) return data;
  const prior = data.worldEvents[id];
  if (prior?.lastSeen === runDate) return data;
  const record = {
    count: Math.min(Number.MAX_SAFE_INTEGER, (prior?.count ?? 0) + 1),
    firstSeen: prior?.firstSeen ?? runDate,
    lastSeen: runDate,
  };
  const next = { ...data, worldEvents: { ...data.worldEvents, [id]: record } };
  writeSave(next);
  return next;
}

export function recordKill(data: SaveData, enemyId: string): SaveData {
  const next = {
    ...data,
    bestiary: { ...data.bestiary, [enemyId]: (data.bestiary[enemyId] ?? 0) + 1 },
  };
  writeSave(next);
  return next;
}

/** Registra varias bajas de golpe (una sola escritura y un solo render). */
export function recordKills(data: SaveData, counts: Record<string, number>): SaveData {
  const ids = Object.keys(counts);
  if (ids.length === 0) return data;
  const bestiary = { ...data.bestiary };
  for (const id of ids) bestiary[id] = (bestiary[id] ?? 0) + counts[id];
  const next = { ...data, bestiary };
  writeSave(next);
  return next;
}

export function buyUpgrade(data: SaveData, kind: UpgradeKind): SaveData | null {
  const { field, cap } = UPGRADES[kind];
  const level = data.upgrades[field] ?? 0;
  const cost = upgradeCost(kind, level);
  if (level >= cap || data.gold < cost) return null;
  const upgrades = { ...data.upgrades, [field]: level + 1 };
  const next = { ...data, gold: data.gold - cost, upgrades };
  writeSave(next);
  return next;
}

export function setActiveAscension(data: SaveData, level: number): SaveData {
  if (!Number.isInteger(level) || level < 0 || level > data.highestAscension ||
      level > getMaxAscensionLevel() || level === data.activeAscension) return data;
  const next = { ...data, activeAscension: level };
  writeSave(next);
  return next;
}

export function recordRunResult(data: SaveData, entry: HighScore, snapshot: RunSnapshot): SaveData {
  if (snapshot.origin && snapshot.origin !== 'public') return data;
  const abyssRun = entry.characterId === KRONOS_ID;
  if (abyssRun && data.abyss !== 'revealed') return data;
  const { next: runProgress, goldDelta } = registerRunSnapshot(data.progress, entry.date, entry.characterId, snapshot);
  const progress = abyssRun && snapshot.won
    ? { ...runProgress, achievements: { ...runProgress.achievements, abyss_first_win: true as const } }
    : runProgress;
  const highScores = [...(abyssRun ? data.abyssScores : data.highScores)];
  const index = highScores.findIndex(score => score.date === entry.date);
  if (index >= 0) highScores[index] = entry;
  else highScores.push(entry);
  highScores.sort((a, b) => b.score - a.score);
  const highestAscension = !abyssRun && snapshot.won && data.activeAscension === data.highestAscension
    ? Math.min(getMaxAscensionLevel(), data.highestAscension + 1)
    : data.highestAscension;
  const next = {
    ...data, progress, [abyssRun ? 'abyssScores' : 'highScores']: highScores.slice(0, 10),
    gold: Math.min(Number.MAX_SAFE_INTEGER, data.gold + goldDelta),
    highestAscension,
  };
  writeSave(next);
  return next;
}

export function setVolume(data: SaveData, volume: number): SaveData {
  const next = { ...data, volume };
  writeSave(next);
  return next;
}

export function setSfxVolume(data: SaveData, sfxVolume: number): SaveData {
  const next = { ...data, sfxVolume };
  writeSave(next);
  return next;
}

export function setBindings(data: SaveData, bindings: KeyBindings): SaveData {
  const next = { ...data, bindings: { ...bindings } };
  writeSave(next);
  return next;
}

/** Asigna una tecla. Si ya la usaba otra acción, se intercambian para no dejar dos acciones en la misma tecla. */
export function setBinding(data: SaveData, action: InputAction, code: string): SaveData {
  const bindings = { ...data.bindings };
  const previous = bindings[action];
  for (const other of Object.keys(bindings) as InputAction[]) {
    if (other !== action && bindings[other] === code) bindings[other] = previous;
  }
  bindings[action] = code;
  return setBindings(data, bindings);
}

export function resetBindings(data: SaveData): SaveData {
  return setBindings(data, { ...DEFAULT_BINDINGS });
}

export function setFaction(data: SaveData, faction: Faction): SaveData {
  const next = { ...data, faction };
  writeSave(next);
  return next;
}

  /** Resets all progress but keeps bindings/volume, assigns new faction. */
export function switchFaction(data: SaveData, faction: Faction): SaveData {
  const next: SaveData = {
    faction,
    gold: 0,
    armory: { pulse_pistol: true },
    bestiary: {},
    relics: {},
    worldEvents: {},
    monuments: data.monuments,
    abyss: data.abyss,
    upgrades: { permHpLevel: 0, permDamageLevel: 0 },
    highScores: [],
    abyssScores: [],
    progress: {
      ...newRunProgress(),
      achievements: checkNarrativeAchievements({
        ...(data.abyss !== 'unseen' ? { abyss_open: true as const } : {}),
        ...(data.abyss === 'revealed' ? { abyss_revealed: true as const } : {}),
        ...(data.progress.achievements.abyss_first_win ? { abyss_first_win: true as const } : {}),
        ...(data.progress.achievements.abyss_homecoming ? { abyss_homecoming: true as const } : {}),
      }, data.monuments),
    },
    volume: data.volume,
    sfxVolume: data.sfxVolume,
    bindings: { ...data.bindings },
    pets: {},
    equippedPet: null,
    highestAscension: 0,
    activeAscension: 0,
    tutorialSeen: data.tutorialSeen,
    assistMode: data.assistMode,
    menuMusicId: data.menuMusicId,
  };
  writeSave(next);
  return next;
}

export function drawPet(data: SaveData, random = Math.random) {
  const draw = drawPets(data, 1, random);
  return draw ? { next: draw.next, ...draw.results[0] } : null;
}

export function drawPets(data: SaveData, count: PetDrawCount, random = Math.random) {
  const price = PET_ROLL_PRICE * count;
  if ((count !== 1 && count !== PET_BATCH_SIZE) || data.gold < price) return null;

  const results: PetDraw[] = [];
  const pets = { ...data.pets };
  let gold = data.gold - price;
  for (let i = 0; i < count; i++) {
    const pet = pickGachaPet(random);
    if (!pet) return null;
    const refund = pets[pet.id] ? PET_DUPLICATE_REFUND : 0;
    results.push({ pet, refund });
    pets[pet.id] = true;
    gold += refund;
  }

  const next = { ...data, gold, pets };
  writeSave(next);
  return { next, results };
}

export function changeWallet(data: SaveData, delta: number): SaveData | null {
  if (!Number.isSafeInteger(delta) || data.gold + delta < 0) return null;
  const next = { ...data, gold: Math.min(Number.MAX_SAFE_INTEGER, data.gold + delta) };
  writeSave(next);
  return next;
}

/** Equip a pet (must be owned) or unequip with null. Persists automatically. */
export function equipPet(data: SaveData, petId: string | null): SaveData {
  if (petId !== null && !data.pets[petId]) return data;
  const next: SaveData = { ...data, equippedPet: petId };
  writeSave(next);
  return next;
}

export function factionLabel(f: Faction): string {
  return f === 'bando_moros' ? 'Moros' : 'Gitanos';
}

export function codeLabel(code: string): string {
  const map: Record<string, string> = {
    Space: 'ESPACIO',
    ShiftLeft: 'SHIFT IZQ',
    ShiftRight: 'SHIFT DER',
    ControlLeft: 'CTRL IZQ',
    ControlRight: 'CTRL DER',
    AltLeft: 'ALT IZQ',
    AltRight: 'ALT DER',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Escape: 'ESC',
    Enter: 'ENTER',
    Tab: 'TAB',
    Mouse0: 'CLIC',
  };
  if (map[code]) return map[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

import type { Rarity } from './weapons';
import { runRandom } from '../game/random';
import { WEAPON_LEGACIES, type WeaponLegacyKind } from './weaponLegacies';

export type StatId =
  | 'maxHp'
  | 'armor'
  | 'speed'
  | 'critChance'
  | 'damageMult'
  | 'fireRateMult'
  | 'projectileSize'
  | 'pierce'
  | 'count'
  | 'bounce'
  | 'lifesteal'
  | 'dashCooldown'
  | 'shield'
  | 'explosionRadius'
  | 'burnDpsMult'
  | 'critDamageMult'
  | 'energyRegen';

export interface StatMod {
  stat: StatId;
  op: 'add' | 'mult';
  value: number;
}

export interface ItemDef {
  id: string;
  name: string;
  rarity: Rarity;
  icon: string;
  description: string;
  color: string;
  mods: StatMod[];
}

export const TRAVELLER_RELICS: ItemDef[] = [
  {
    id: 'item_forge_tooth', name: 'Colmillo de la Fragua', rarity: 'rare', icon: '', color: '#e98273',
    description: '+12 puntos de probabilidad de crítico y +0,20 al multiplicador crítico. −12 % de daño base.',
    mods: [
      { stat: 'critChance', op: 'add', value: .12 },
      { stat: 'critDamageMult', op: 'add', value: .20 },
      { stat: 'damageMult', op: 'mult', value: -.12 },
    ],
  },
  {
    id: 'item_wayfarer_buckler', name: 'Broquel del Caminante', rarity: 'rare', icon: '', color: '#80ccd0',
    description: '+4 de armadura y capacidad para una carga más de escudo. −8 % de velocidad base.',
    mods: [
      { stat: 'armor', op: 'add', value: 4 },
      { stat: 'shield', op: 'add', value: 1 },
      { stat: 'speed', op: 'mult', value: -.08 },
    ],
  },
  {
    id: 'item_storm_vial', name: 'Ampolleta de Tormenta', rarity: 'rare', icon: '', color: '#c4a0ed',
    description: '+0,40 de energía regenerada por segundo y −0,14 s de recarga del dash. −12 % de cadencia base.',
    mods: [
      { stat: 'energyRegen', op: 'add', value: .40 },
      { stat: 'dashCooldown', op: 'add', value: -.14 },
      { stat: 'fireRateMult', op: 'mult', value: -.12 },
    ],
  },
];

export const ITEMS: ItemDef[] = [
  // ===== COMMON =====
  {
    id: 'item_vital_amplifier', name: 'Amplificador Vital', rarity: 'common',
    icon: '❤️', description: '+25 HP máximos.', color: '#ff2a4b',
    mods: [{ stat: 'maxHp', op: 'add', value: 25 }],
  },
  {
    id: 'item_steel_plates', name: 'Placas de Acero', rarity: 'common',
    icon: '🛡️', description: '+2 Armadura.', color: '#0099ff',
    mods: [{ stat: 'armor', op: 'add', value: 2 }],
  },
  {
    id: 'item_power_cell', name: 'Celda de Potencia', rarity: 'common',
    icon: '🔋', description: '+10% Daño.', color: '#ff8800',
    mods: [{ stat: 'damageMult', op: 'mult', value: 0.1 }],
  },
  {
    id: 'item_sprint_servos', name: 'Servos de Carrera', rarity: 'common',
    icon: '👟', description: '+12% Velocidad.', color: '#39ff88',
    mods: [{ stat: 'speed', op: 'mult', value: 0.12 }],
  },

  // ===== UNCOMMON =====
  {
    id: 'item_hollow_points', name: 'Balas de Punta Hueca', rarity: 'uncommon',
    icon: '🔫', description: '+1 Perforación, +8% Daño.', color: '#ffe14a',
    mods: [{ stat: 'pierce', op: 'add', value: 1 }, { stat: 'damageMult', op: 'mult', value: 0.08 }],
  },
  {
    id: 'item_tactical_mag', name: 'Cargador Táctico', rarity: 'uncommon',
    icon: '📦', description: '+15% Cadencia de disparo.', color: '#00f0ff',
    mods: [{ stat: 'fireRateMult', op: 'mult', value: 0.15 }],
  },
  {
    id: 'item_phase_conduit', name: 'Conducto de Fase', rarity: 'uncommon',
    icon: '🌀', description: '+1 Rebote para proyectiles.', color: '#b04dff',
    mods: [{ stat: 'bounce', op: 'add', value: 1 }],
  },
  {
    id: 'item_energy_shield', name: 'Escudo de Energía', rarity: 'uncommon',
    icon: '🔮', description: '+1 Carga de escudo.', color: '#00f0ff',
    mods: [{ stat: 'shield', op: 'add', value: 1 }],
  },
  {
    id: 'item_quick_blade', name: 'Hoja Refleja', rarity: 'uncommon',
    icon: '🗡️', description: '+10% Crítico.', color: '#ff2bd6',
    mods: [{ stat: 'critChance', op: 'add', value: 0.1 }],
  },
  {
    id: 'item_toxic_filament', name: 'Filamento Tóxico', rarity: 'uncommon',
    icon: '☠️', description: '+5% Robo de vida.', color: '#9dff00',
    mods: [{ stat: 'lifesteal', op: 'add', value: 0.05 }],
  },

  // ===== RARE =====
  ...TRAVELLER_RELICS,
  {
    id: 'item_blood_pact', name: 'Pacto de Sangre', rarity: 'rare',
    icon: '🩸', description: '+30 HP, +8% Robo de vida.', color: '#ff2a4b',
    mods: [{ stat: 'maxHp', op: 'add', value: 30 }, { stat: 'lifesteal', op: 'add', value: 0.08 }],
  },
  {
    id: 'item_overcharge_core', name: 'Núcleo de Sobrecarga', rarity: 'rare',
    icon: '⚡', description: '+20% Daño, -15% Cadencia.', color: '#ffe14a',
    mods: [{ stat: 'damageMult', op: 'mult', value: 0.2 }, { stat: 'fireRateMult', op: 'mult', value: -0.15 }],
  },
  {
    id: 'item_ricochet_chip', name: 'Chip de Rebote', rarity: 'rare',
    icon: '🔄', description: '+2 Rebotes.', color: '#b04dff',
    mods: [{ stat: 'bounce', op: 'add', value: 2 }],
  },
  {
    id: 'item_kinetic_amplifier', name: 'Amplificador Cinético', rarity: 'rare',
    icon: '💥', description: '+2 Perforación, tamaño proyecto +40%.', color: '#ff8800',
    mods: [{ stat: 'pierce', op: 'add', value: 2 }, { stat: 'projectileSize', op: 'mult', value: 0.4 }],
  },
  {
    id: 'item_titanium_mesh', name: 'Malla de Titanio', rarity: 'rare',
    icon: '🦾', description: '+3 Armadura, +15 HP.', color: '#94a3b8',
    mods: [{ stat: 'armor', op: 'add', value: 3 }, { stat: 'maxHp', op: 'add', value: 15 }],
  },
  {
    id: 'item_assassin_mark', name: 'Marca del Asesino', rarity: 'rare',
    icon: '🎯', description: '+18% Crítico, -10 HP.', color: '#ff2bd6',
    mods: [{ stat: 'critChance', op: 'add', value: 0.18 }, { stat: 'maxHp', op: 'add', value: -10 }],
  },

  // ===== EPIC =====
  {
    id: 'item_dragons_eye', name: 'Ojo de Dragón', rarity: 'epic',
    icon: '🐉', description: '+25% Daño, +25% Cadencia, -25 HP.', color: '#ff5500',
    mods: [
      { stat: 'damageMult', op: 'mult', value: 0.25 },
      { stat: 'fireRateMult', op: 'mult', value: 0.25 },
      { stat: 'maxHp', op: 'add', value: -25 },
    ],
  },
  {
    id: 'item_infinity_edge', name: 'Filo Infinito', rarity: 'epic',
    icon: '⚔️', description: '+3 Perforación, +2 Rebotes, +1 Proyectil.', color: '#00f0ff',
    mods: [
      { stat: 'pierce', op: 'add', value: 3 },
      { stat: 'bounce', op: 'add', value: 2 },
      { stat: 'count', op: 'add', value: 1 },
    ],
  },
  {
    id: 'item_void_heart', name: 'Corazón del Vacío', rarity: 'epic',
    icon: '🕳️', description: '+40 HP, +3 Armadura, +12% Robo.', color: '#b04dff',
    mods: [
      { stat: 'maxHp', op: 'add', value: 40 },
      { stat: 'armor', op: 'add', value: 3 },
      { stat: 'lifesteal', op: 'add', value: 0.12 },
    ],
  },
  {
    id: 'item_demolition_pack', name: 'Mochila de Demolición', rarity: 'epic',
    icon: '💣', description: '+40% tamaño proyecto, radio explosión +60, -10% cadencia.', color: '#ff3b5c',
    mods: [
      { stat: 'projectileSize', op: 'mult', value: 0.4 },
      { stat: 'explosionRadius', op: 'add', value: 60 },
      { stat: 'fireRateMult', op: 'mult', value: -0.1 },
    ],
  },
  {
    id: 'item_chrono_accel', name: 'Acelerador Crónico', rarity: 'epic',
    icon: '⏱️', description: '+35% Velocidad, dash cooldown -0.4s.', color: '#39ff88',
    mods: [
      { stat: 'speed', op: 'mult', value: 0.35 },
      { stat: 'dashCooldown', op: 'add', value: -0.4 },
    ],
  },

  // ===== LEGENDARY =====
  {
    id: 'item_godseed', name: 'Semilla Divina', rarity: 'legendary',
    icon: '🌟', description: '+40% Daño, +30% Cadencia, +50 HP, -2 Armadura.', color: '#ffe14a',
    mods: [
      { stat: 'damageMult', op: 'mult', value: 0.4 },
      { stat: 'fireRateMult', op: 'mult', value: 0.3 },
      { stat: 'maxHp', op: 'add', value: 50 },
      { stat: 'armor', op: 'add', value: -2 },
    ],
  },
  {
    id: 'item_apocalypse_ring', name: 'Anillo del Apocalipsis', rarity: 'legendary',
    icon: '💍', description: 'Todos los proyectiles explotan (r120), -20% cadencia.', color: '#ff2a4b',
    mods: [
      { stat: 'explosionRadius', op: 'add', value: 120 },
      { stat: 'fireRateMult', op: 'mult', value: -0.2 },
    ],
  },
  {
    id: 'item_eternal_ward', name: 'Guarda Eterna', rarity: 'legendary',
    icon: '🛡️', description: '+6 Armadura, +3 Escudos, +50 HP, -20% Daño.', color: '#0099ff',
    mods: [
      { stat: 'armor', op: 'add', value: 6 },
      { stat: 'shield', op: 'add', value: 3 },
      { stat: 'maxHp', op: 'add', value: 50 },
      { stat: 'damageMult', op: 'mult', value: -0.2 },
    ],
  },
  {
    id: 'item_berserker_soul', name: 'Alma del Berserker', rarity: 'legendary',
    icon: '🔥', description: '+50% Daño, +3 Proyectiles, -60 HP.', color: '#ff5500',
    mods: [
      { stat: 'damageMult', op: 'mult', value: 0.5 },
      { stat: 'count', op: 'add', value: 3 },
      { stat: 'maxHp', op: 'add', value: -60 },
    ],
  },
];

const LEGACY_RELIC_DEFS: Record<WeaponLegacyKind, Omit<ItemDef, 'icon' | 'color' | 'rarity'>> = {
  dragon: {
    id: 'relic_dragon_heart', name: 'Corazón del Dragón',
    description: '+12 % de daño base y +30 % de daño de quemadura.',
    mods: [{ stat: 'damageMult', op: 'mult', value: .12 }, { stat: 'burnDpsMult', op: 'mult', value: .3 }],
  },
  void: {
    id: 'relic_void_shard', name: 'Fragmento del Vacío',
    description: '+1 de perforación y 0,12 s menos de recarga del dash.',
    mods: [{ stat: 'pierce', op: 'add', value: 1 }, { stat: 'dashCooldown', op: 'add', value: -.12 }],
  },
  hunter: {
    id: 'relic_hunter_seal', name: 'Sello del Cazador',
    description: '+8 puntos de probabilidad de crítico y +0,25 al multiplicador de daño crítico.',
    mods: [{ stat: 'critChance', op: 'add', value: .08 }, { stat: 'critDamageMult', op: 'add', value: .25 }],
  },
  berserker: {
    id: 'relic_berserker_fang', name: 'Colmillo del Berserker',
    description: '+16 % de daño base y +10 % de velocidad de movimiento base.',
    mods: [{ stat: 'damageMult', op: 'mult', value: .16 }, { stat: 'speed', op: 'mult', value: .1 }],
  },
  arcane: {
    id: 'relic_arcane_prism', name: 'Prisma Arcano',
    description: '+0,25 de energía regenerada por segundo y +10 % de cadencia base.',
    mods: [{ stat: 'energyRegen', op: 'add', value: .25 }, { stat: 'fireRateMult', op: 'mult', value: .1 }],
  },
  colossus: {
    id: 'relic_colossus_core', name: 'Núcleo del Coloso',
    description: '+15 de vida máxima base, +2 de armadura base y capacidad para una carga más de escudo.',
    mods: [{ stat: 'maxHp', op: 'add', value: 15 }, { stat: 'armor', op: 'add', value: 2 }, { stat: 'shield', op: 'add', value: 1 }],
  },
};

export const LEGACY_RELICS = (Object.keys(LEGACY_RELIC_DEFS) as WeaponLegacyKind[]).map(kind => ({
  ...LEGACY_RELIC_DEFS[kind], legacy: kind, color: WEAPON_LEGACIES[kind].color, rarity: 'epic' as const, icon: '',
}));
const legacyRelicsById = new Map<string, (typeof LEGACY_RELICS)[number]>(LEGACY_RELICS.map(item => [item.id, item]));
export const VOID_RELIC: ItemDef = {
  id: 'relic_void_heart', name: 'Corazón de la Fisura', rarity: 'epic',
  icon: '', color: '#c594fc', description: '+1 rebote de proyectiles y +0,10 de energía por segundo.',
  mods: [{ stat: 'bounce', op: 'add', value: 1 }, { stat: 'energyRegen', op: 'add', value: 0.1 }],
};
export const DIMENSION_RELICS: readonly ItemDef[] = [
  { id: 'relic_dimension_salt', name: 'Sal del Eco', rarity: 'common', icon: '', color: '#9ae1c9',
    description: '+8 de vida máxima.', mods: [{ stat: 'maxHp', op: 'add', value: 8 }] },
  { id: 'relic_dimension_glass', name: 'Sello de Vidrio', rarity: 'uncommon', icon: '', color: '#a3ded4',
    description: '+1 de armadura.', mods: [{ stat: 'armor', op: 'add', value: 1 }] },
  { id: 'relic_dimension_meridian', name: 'Meridiano de Cobre', rarity: 'rare', icon: '', color: '#f4ab79',
    description: '+8 % de daño y +1 de perforación.', mods: [{ stat: 'damageMult', op: 'mult', value: .08 }, { stat: 'pierce', op: 'add', value: 1 }] },
  { id: 'relic_dimension_clock', name: 'Aguja del Reloj Hundido', rarity: 'epic', icon: '', color: '#d4a9fb',
    description: '+10 % de cadencia y +0,08 de energía por segundo.',
    mods: [{ stat: 'fireRateMult', op: 'mult', value: .10 }, { stat: 'energyRegen', op: 'add', value: .08 }] },
  { id: 'relic_dimension_crown', name: 'Corona del Umbral', rarity: 'legendary', icon: '', color: '#f7be7e',
    description: '+12 % de daño y +1 carga de escudo.', mods: [{ stat: 'damageMult', op: 'mult', value: .12 }, { stat: 'shield', op: 'add', value: 1 }] },
];
const itemsById = new Map(ITEMS.map(item => [item.id, item]));
itemsById.set(VOID_RELIC.id, VOID_RELIC);
for (const relic of DIMENSION_RELICS) itemsById.set(relic.id, relic);
export const CHANGED_RELICS: readonly ItemDef[] = [
  { id: 'relic_changed_slag', name: 'Vidrio de Escoria', rarity: 'common', icon: '', color: '#f5bc8a',
    description: '+5 de vida máxima.', mods: [{ stat: 'maxHp', op: 'add', value: 5 }] },
  { id: 'relic_changed_plate', name: 'Placa del Acueducto', rarity: 'uncommon', icon: '', color: '#92b8ce',
    description: '+1 de armadura y +4 de vida.', mods: [{ stat: 'armor', op: 'add', value: 1 }, { stat: 'maxHp', op: 'add', value: 4 }] },
  { id: 'relic_changed_compass', name: 'Brújula de la Deriva', rarity: 'rare', icon: '', color: '#e69590',
    description: '+1 rebote y +8 % de tamaño de proyectil.', mods: [{ stat: 'bounce', op: 'add', value: 1 }, { stat: 'projectileSize', op: 'mult', value: .08 }] },
  { id: 'relic_changed_shutter', name: 'Obturador del Faro', rarity: 'epic', icon: '', color: '#f5a782',
    description: '+10 % de cadencia y +1 de perforación.', mods: [{ stat: 'fireRateMult', op: 'mult', value: .10 }, { stat: 'pierce', op: 'add', value: 1 }] },
  { id: 'relic_changed_halo', name: 'Halo de Cobre', rarity: 'legendary', icon: '', color: '#ffda91',
    description: '+12 % de daño y +1 carga de escudo.', mods: [{ stat: 'damageMult', op: 'mult', value: .12 }, { stat: 'shield', op: 'add', value: 1 }] },
];
export const HOLLOW_SUN_RELIC: ItemDef = {
  id: 'relic_changed_hollow_sun', name: 'Núcleo del Sol Hueco', rarity: 'legendary', icon: '', color: '#fff1aa',
  description: '+20 % de daño y +0,12 de energía por segundo.',
  mods: [{ stat: 'damageMult', op: 'mult', value: .20 }, { stat: 'energyRegen', op: 'add', value: .12 }],
};
for (const relic of [...CHANGED_RELICS, HOLLOW_SUN_RELIC]) itemsById.set(relic.id, relic);
export const ARCHIVE_RELIC: ItemDef = {
  id: 'relic_archive_key', name: 'Llave del Archivo', rarity: 'rare', icon: '', color: '#f5cb91',
  description: '+1 de perforación y +10 % de cadencia.',
  mods: [{ stat: 'pierce', op: 'add', value: 1 }, { stat: 'fireRateMult', op: 'mult', value: .10 }],
};
itemsById.set(ARCHIVE_RELIC.id, ARCHIVE_RELIC);
export const MINUTE_RELIC: ItemDef = {
  id: 'relic_minute_needle', name: 'Aguja del Minuto Perdido', rarity: 'epic', icon: '', color: '#b5e0d1',
  description: 'Reduce 0,15 s la recarga del dash y otorga +8 % de velocidad.',
  mods: [{ stat: 'dashCooldown', op: 'add', value: -.15 }, { stat: 'speed', op: 'mult', value: .08 }],
};
itemsById.set(MINUTE_RELIC.id, MINUTE_RELIC);
export const GARDEN_RELIC: ItemDef = {
  id: 'relic_quiet_garden_seed', name: 'Semilla de Vidrio', rarity: 'epic', icon: '', color: '#b7dec1',
  description: '+1 al escudo máximo y +0,08 de energía por segundo.',
  mods: [{ stat: 'shield', op: 'add', value: 1 }, { stat: 'energyRegen', op: 'add', value: .08 }],
};
itemsById.set(GARDEN_RELIC.id, GARDEN_RELIC);
export const FORGE_RELIC: ItemDef = {
  id: 'relic_forge_clasp', name: 'Broche del Temple', rarity: 'epic', icon: '', color: '#ffc98d',
  description: '+8 % de daño y +6 puntos porcentuales de probabilidad crítica.',
  mods: [{ stat: 'damageMult', op: 'mult', value: .08 }, { stat: 'critChance', op: 'add', value: .06 }],
};
itemsById.set(FORGE_RELIC.id, FORGE_RELIC);

export const ECHO_RELIC: ItemDef = {
  id: 'relic_echo_sigil', name: 'Sigilo del Eco', rarity: 'epic', icon: '', color: '#dac5ff',
  description: '+1 carga máxima de escudo y +10 % de cadencia.',
  mods: [{ stat: 'shield', op: 'add', value: 1 }, { stat: 'fireRateMult', op: 'mult', value: .1 }],
};
itemsById.set(ECHO_RELIC.id, ECHO_RELIC);

export const SUNKEN_RELIC: ItemDef = {
  id: 'relic_low_tide_compass', name: 'Brújula de Bajamar', rarity: 'legendary', icon: '', color: '#74ead2',
  description: '+12 % de velocidad y −0,20 s de recarga del dash.',
  mods: [{ stat: 'speed', op: 'mult', value: .12 }, { stat: 'dashCooldown', op: 'add', value: -.2 }],
};
itemsById.set(SUNKEN_RELIC.id, SUNKEN_RELIC);

export function getLegacyRelic(id: string) {
  return legacyRelicsById.get(id);
}

export function getItem(id: string): ItemDef {
  return getRelic(id) ?? ITEMS[0];
}

export function getRelic(id: string): ItemDef | undefined {
  return getLegacyRelic(id) ?? itemsById.get(id);
}

const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 35,
  rare: 25,
  epic: 12,
  legendary: 4,
};

export function pickRandomItem(highTier: boolean): ItemDef {
  const pool = ITEMS.filter((it) => {
    if (highTier) return it.rarity === 'epic' || it.rarity === 'legendary' || it.rarity === 'rare';
    return true;
  });
  const weighted = pool.flatMap((it) => Array(RARITY_WEIGHTS[it.rarity]).fill(it));
  return weighted[runRandom.int('loot', weighted.length)] ?? ITEMS[0];
}

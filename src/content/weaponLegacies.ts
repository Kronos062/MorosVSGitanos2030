export const DRAGON_NAME = 'Legado del Dragón';
export const DRAGON_COLOR = '#f3a668';
export const DRAGON_WEAPON_IDS = [
  'rattler45', 'street_sawed', 'scatter_pump', 'double_hammer', 'cluster_mortar',
  'flame_thrower', 'plasma_grenade', 'rpg_junk', 'missile_pack', 'rocket_mlr',
] as const;

const dragonWeapons = new Set<string>(DRAGON_WEAPON_IDS);

export function isDragonWeapon(baseId: string) {
  return dragonWeapons.has(baseId);
}

export const DRAGON_BONUSES = [
  { pieces: 2, name: '+15 % de daño' },
  { pieces: 3, name: 'Las armas del Dragón pueden quemar. Los enemigos quemados explotan al morir' },
  { pieces: 4, name: 'La definitiva provoca una explosión y deja un rastro de fuego' },
  { pieces: 5, name: 'Forma Dragón. Cada ataque lanza una llamarada' },
] as const;

export const VOID_NAME = 'Legado del Vacío';
export const VOID_COLOR = '#b49aee';
export const VOID_WEAPON_IDS = [
  'pulse_pistol', 'blaster', 'rail_scout', 'rail_driver', 'bouncer_gun', 'void_sniper',
  'void_cannon', 'dark_matter', 'gravity_well', 'quantum_caster',
] as const;
const voidWeapons = new Set<string>(VOID_WEAPON_IDS);

export function isVoidWeapon(baseId: string) {
  return voidWeapons.has(baseId);
}

export const VOID_BONUSES = [
  { pieces: 2, name: '+20 % de alcance en proyectiles' },
  { pieces: 3, name: '+2 de perforación en proyectiles' },
  { pieces: 4, name: 'La definitiva abre un portal que daña a los enemigos cercanos' },
  { pieces: 5, name: 'Forma del Vacío. El dash emite una onda oscura' },
] as const;

export const HUNTER_COLOR = '#bfd695';
export const HUNTER_CRIT_CHANCE = .10;
export const HUNTER_CRIT_DAMAGE = .5;
export const HUNTER_ULTIMATE_REFUND = 8;

const hunterWeapons = new Set([
  'crimson_sidearm', 'street_judge', 'iron_python', 'six_shooter_v2', 'mk_carbine',
  'honey_badger', 'hunting_rifle', 'antimateriel', 'cutter', 'blade_launcher',
]);

export const BERSERKER_COLOR = '#ef806b';
export const BERSERKER_DAMAGE_MULT = 1.12;
export const BERSERKER_SPEED_MULT = 1.12;
export const BERSERKER_ULTIMATE_DURATION_MULT = 1.5;
export const BERSERKER_FRENZY_DURATION = 3;
export const BERSERKER_FRENZY_DAMAGE_MULT = 1.2;
export const BERSERKER_LOW_HP = .3;
export const BERSERKER_LOW_HP_DAMAGE_MULT = 1.55;

const berserkerWeapons = new Set([
  'bat', 'axe_heavy', 'judgment', 'lmg_pork', 'mg_beltfed',
  'minigun', 'bfg_minigun', 'sawed_spas', 'ak_milspec', 'vector_x',
]);

export const DEFAULT_ULTIMATE_ENERGY_COST = 25;
export const ARCANE_COLOR = '#72dbda';
export const ARCANE_ULTIMATE_ENERGY_COST = 18;
export const ARCANE_ENERGY_REGEN = .75;
export const ARCANE_EFFECT_DURATION_MULT = 1.3;
export const ARCANE_ECHO_CHANCE = .2;
export const ARCANE_ECHO_DAMAGE_MULT = .5;

const arcaneWeapons = new Set([
  'sonic_blaster', 'venom_blaster', 'plasma_rifle', 'proton_beam', 'arc_discharger',
  'tesla_gun', 'nova_cannon', 'frost_cannon', 'chrono_disruptor', 'gatling_laser',
]);

export function isArcaneWeapon(baseId: string) {
  return arcaneWeapons.has(baseId);
}

export const COLOSSUS_COLOR = '#d5b985';
export const COLOSSUS_HP_BONUS = 20;
export const COLOSSUS_ARMOR_BONUS = 4;
export const COLOSSUS_SHIELD_RECHARGE = 14;
export const COLOSSUS_GUARD_RECHARGE = 8;

const colossusWeapons = new Set([
  'riot_shield', 'heal_beacon', 'defibrillator', 'spud_gun', 'ar_pulse',
  'zip9', 'street_buzz', 'uzi_cyber', 'kriss_vector',
]);

export const WEAPON_LEGACIES = {
  dragon: { name: DRAGON_NAME, shortName: 'Dragón', color: DRAGON_COLOR, bonuses: DRAGON_BONUSES },
  void: { name: VOID_NAME, shortName: 'Vacío', color: VOID_COLOR, bonuses: VOID_BONUSES },
  hunter: {
    name: 'Legado del Cazador',
    shortName: 'Cazador',
    color: HUNTER_COLOR,
    bonuses: [
      { pieces: 2, name: '+10 puntos de probabilidad de crítico' },
      { pieces: 3, name: '+0,5 al multiplicador de daño crítico' },
      { pieces: 4, name: 'Derrotar a un élite o minijefe adelanta la definitiva 8 s' },
      { pieces: 5, name: 'Cada impacto crítico lanza un proyectil adicional' },
    ],
  },
  berserker: {
    name: 'Legado del Berserker',
    shortName: 'Berserker',
    color: BERSERKER_COLOR,
    bonuses: [
      { pieces: 2, name: '+12 % de daño base' },
      { pieces: 3, name: '+12 % de velocidad de movimiento base' },
      { pieces: 4, name: 'Definitivas un 50 % más largas, una carga o sala adicional, o 3 s de Furia (+20 % de daño) si son instantáneas' },
      { pieces: 5, name: '+55 % de daño al quedarte con el 30 % de vida o menos' },
    ],
  },
  arcane: {
    name: 'Legado Arcano',
    shortName: 'Arcano',
    color: ARCANE_COLOR,
    bonuses: [
      { pieces: 2, name: 'La definitiva consume 18 de energía (antes 25)' },
      { pieces: 3, name: 'Regeneras 0,75 de energía por segundo (antes 0,25)' },
      { pieces: 4, name: 'Tus estados aplicados y los efectos temporizados de tu definitiva duran un 30 % más' },
      { pieces: 5, name: 'Cada ataque con arma arcana tiene un 20 % de probabilidad de lanzar una salva extra con la mitad del daño' },
    ],
  },
  colossus: {
    name: 'Legado del Coloso',
    shortName: 'Coloso',
    color: COLOSSUS_COLOR,
    bonuses: [
      { pieces: 2, name: '+20 de vida máxima base' },
      { pieces: 3, name: '+4 de armadura base' },
      { pieces: 4, name: 'Escudo automático de un impacto. Se recarga en 14 s' },
      { pieces: 5, name: 'Guardia adicional que bloquea un impacto. Se recarga en 8 s' },
    ],
  },
} as const;

export type WeaponLegacyKind = keyof typeof WEAPON_LEGACIES;

export function getWeaponLegacyKind(baseId: string): WeaponLegacyKind | undefined {
  if (isDragonWeapon(baseId)) return 'dragon';
  if (isVoidWeapon(baseId)) return 'void';
  if (hunterWeapons.has(baseId)) return 'hunter';
  if (berserkerWeapons.has(baseId)) return 'berserker';
  if (isArcaneWeapon(baseId)) return 'arcane';
  if (colossusWeapons.has(baseId)) return 'colossus';
}

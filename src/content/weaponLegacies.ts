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

export function weaponLegacyName(baseId: string) {
  return isDragonWeapon(baseId) ? DRAGON_NAME : isVoidWeapon(baseId) ? VOID_NAME : undefined;
}

export const VOID_BONUSES = [
  { pieces: 2, name: '+20 % de alcance en proyectiles' },
  { pieces: 3, name: '+2 de perforación en proyectiles' },
  { pieces: 4, name: 'La definitiva abre un portal que daña a los enemigos cercanos' },
  { pieces: 5, name: 'Forma del Vacío. El dash emite una onda oscura' },
] as const;

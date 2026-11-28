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

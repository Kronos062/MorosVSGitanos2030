export interface ChestDef {
  id: string;
  name: string;
  color: string;
  glow: string;
  /** Probabilidad de soltar arma al abrir */
  weaponChance: number;
  /** Recompensas básicas adicionales */
  basicLoot: Array<'heal' | 'score' | 'shield'>;
  /** Si true, arma de rareza alta más probable */
  highTier: boolean;
}

export const CHESTS: ChestDef[] = [
  {
    id: 'chest_street',
    name: 'Cofre de Calle',
    color: '#ffe14a',
    glow: '#ff8800',
    weaponChance: 0.4,
    basicLoot: ['heal', 'score'],
    highTier: false,
  },
  {
    id: 'chest_armory',
    name: 'Cofre de Armería',
    color: '#00f0ff',
    glow: '#00c8ff',
    weaponChance: 0.7,
    basicLoot: ['shield'],
    highTier: true,
  },
  {
    id: 'chest_boss',
    name: 'Cofre de Jefe',
    color: '#ff2bd6',
    glow: '#ffe14a',
    weaponChance: 1,
    basicLoot: ['heal', 'score', 'shield'],
    highTier: true,
  },
  {
    id: 'chest_dimension', name: 'Relicario del Umbral',
    color: '#a7e6da', glow: '#6ac6aa', weaponChance: 0.85, basicLoot: ['score'], highTier: false,
  },
  {
    id: 'chest_dimension_boss', name: 'Relicario del Guardián',
    color: '#f0b879', glow: '#bc91d9', weaponChance: 1, basicLoot: ['shield', 'score'], highTier: true,
  },
  {
    id: 'chest_changed', name: 'Arca de la Deriva',
    color: '#f6c486', glow: '#be796a', weaponChance: .82, basicLoot: ['score'], highTier: false,
  },
  {
    id: 'chest_changed_boss', name: 'Arca del Faro',
    color: '#ffe1a3', glow: '#ed976e', weaponChance: 1, basicLoot: ['shield', 'score'], highTier: true,
  },
];

/** Nombres alternativos (los del manifiesto de sprites) → cofre real del juego. */
const CHEST_ALIASES: Record<string, string> = {
  chest_common: 'chest_street',
  chest_rare: 'chest_armory',
  chest_legendary: 'chest_boss',
};

export function getChest(id: string): ChestDef {
  const real = CHEST_ALIASES[id] ?? id;
  return CHESTS.find((c) => c.id === real) ?? CHESTS[0];
}

export function pickChestWeaponId(highTier: boolean): string {
  // Se resuelve en el engine con WEAPONS para no duplicar tablas
  return highTier ? 'high' : 'any';
}

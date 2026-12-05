import { PET_DEFS, PET_RARITY_NAMES, type PetDef, type PetRarity } from '../content/pets';

export const UPGRADES = {
  hp: { field: 'permHpLevel', name: 'Vitalidad', effect: '+10 de vida por nivel', cap: 5, base: 140 },
  damage: { field: 'permDamageLevel', name: 'Potencia', effect: '+5 % de daño por nivel', cap: 5, base: 180 },
  armor: { field: 'permArmorLevel', name: 'Blindaje', effect: '+1 de armadura por nivel', cap: 4, base: 170 },
  dash: { field: 'permDashLevel', name: 'Impulso', effect: '−0,06 s de recarga del dash por nivel', cap: 4, base: 200 },
} as const;

export type UpgradeKind = keyof typeof UPGRADES;

export function upgradeCost(kind: UpgradeKind, level: number) {
  return UPGRADES[kind].base * (level + 1) ** 2;
}

export const PET_ROLL_PRICE = 200;
export const PET_DUPLICATE_REFUND = PET_ROLL_PRICE / 2;
export const PET_BATCH_SIZE = 10;
export type PetDrawCount = 1 | typeof PET_BATCH_SIZE;
export type PetDraw = { pet: PetDef; refund: number };

export const PET_ODDS = [
  ['common', 54.5], ['uncommon', 25], ['rare', 12],
  ['epic', 6], ['legendary', 2], ['secret', 0.5],
] as const satisfies ReadonlyArray<readonly [PetRarity, number]>;

export const PET_GACHA_POOL = PET_ODDS.map(([rarity, odds]) => ({
  rarity, label: PET_RARITY_NAMES[rarity], odds,
  pets: PET_DEFS.filter(pet => pet.rarity === rarity && pet.source !== 'exploration'),
})).filter(group => group.pets.length > 0);
export const PET_GACHA_TOTAL = PET_GACHA_POOL.reduce((sum, group) => sum + group.odds, 0);

export function pickGachaPet(random = Math.random) {
  let roll = random() * PET_GACHA_TOTAL;
  for (const { odds, pets } of PET_GACHA_POOL) {
    roll -= odds;
    if (roll < 0) {
      return pets[Math.floor(random() * pets.length)];
    }
  }
  return undefined;
}

import { PET_DEFS } from '../content/pets';
import type { Rarity } from '../content/weapons';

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
export const PET_ODDS = [
  ['common', 'Común', 55], ['uncommon', 'Poco común', 25], ['rare', 'Rara', 12],
  ['epic', 'Épica', 6], ['legendary', 'Legendaria', 2],
] as const satisfies ReadonlyArray<readonly [Rarity, string, number]>;

export const PET_GACHA_POOL = PET_ODDS.map(([rarity, label, odds]) => ({
  rarity, label, odds, pets: PET_DEFS.filter(pet => pet.rarity === rarity),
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

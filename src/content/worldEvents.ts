import data from './worldEvents.json';

export interface WorldEventMods {
  enemyHp?: number;
  enemyDamage?: number;
  enemySpeed?: number;
  eliteWeight?: number;
  rareChestChance?: number;
  energyRegen?: number;
  arcaneDamage?: number;
  relicWeight?: number;
  legendaryWeaponWeight?: number;
}

export interface WorldEventDef {
  id: string;
  rarity: string;
  name: string;
  description: string;
  color: string;
  tint: string;
  tintAlpha: number;
  mods: WorldEventMods;
}

export const WORLD_EVENTS: readonly WorldEventDef[] = data;

export function pickWorldEvent(random: () => number) {
  const roll = random();
  if (roll < .75) return undefined;
  const rarity = roll < .95 ? 'common' : roll < .99 ? 'rare' : 'legendary';
  const pool = WORLD_EVENTS.filter(event => event.rarity === rarity);
  return pool.length ? pool[Math.floor(random() * pool.length)] : undefined;
}

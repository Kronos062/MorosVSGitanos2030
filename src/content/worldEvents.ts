import data from './worldEvents.json';

export type AlternateWorld = 'lost_dimension' | 'world_changed';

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
  roomHeal?: number;
  combatWaveSize?: number;
  killGold?: number;
  merchantWeight?: number;
  merchantRunLimit?: number;
  merchantPrices?: number;
  combatChestChance?: number;
  detectionDelay?: number;
  mysteryWeight?: number;
  bossFury?: { hpThreshold: number; speed: number; damage: number };
  bossXp?: number;
  bossBonusChest?: string;
  voidCorruption?: { portalChance: number };
  championWaveChance?: number;
  eliteLootTable?: string;
  grandHunt?: { intermission: number; victoryGoldBonus: number };
  alternateWorld?: string;
}

export interface WorldEventDef {
  id: string;
  rarity: string;
  name: string;
  description: string;
  reward: string;
  color: string;
  tint: string;
  tintAlpha: number;
  visionRadius?: number;
  mods: WorldEventMods;
}

export const WORLD_EVENTS: readonly WorldEventDef[] = data;

export function getAlternateWorld(event?: WorldEventDef): AlternateWorld | undefined {
  const world = event?.mods.alternateWorld;
  return world === 'lost_dimension' || world === 'world_changed' ? world : undefined;
}

export const WORLD_EVENT_GROUPS = [
  { rarity: 'common', name: 'Común', start: 75, end: 95 },
  { rarity: 'rare', name: 'Raro', start: 95, end: 99 },
  { rarity: 'legendary', name: 'Legendario', start: 99, end: 100 },
].map(group => ({ ...group, entries: WORLD_EVENTS.filter(event => event.rarity === group.rarity) }));

export function pickWorldEvent(random: () => number) {
  const roll = random() * 100;
  const pool = WORLD_EVENT_GROUPS.find(group => roll >= group.start && roll < group.end)?.entries;
  return pool?.length ? pool[Math.floor(random() * pool.length)] : undefined;
}

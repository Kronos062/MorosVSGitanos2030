import type { ItemDef, StatId } from './items';

export const RELIC_FAMILIES = {
  offense: { name: 'Ofensiva', color: '#e98273' },
  defense: { name: 'Defensa', color: '#80ccd0' },
  technique: { name: 'Técnica', color: '#c4a0ed' },
} as const;

export type RelicFamily = keyof typeof RELIC_FAMILIES;

const STAT_FAMILIES: Record<StatId, RelicFamily> = {
  maxHp: 'defense', armor: 'defense', lifesteal: 'defense', shield: 'defense',
  damageMult: 'offense', fireRateMult: 'offense', critChance: 'offense', critDamageMult: 'offense',
  explosionRadius: 'offense', burnDpsMult: 'offense',
  speed: 'technique', dashCooldown: 'technique', energyRegen: 'technique',
  projectileSize: 'technique', pierce: 'technique', count: 'technique', bounce: 'technique',
};

export function getRelicFamily(relic: ItemDef): RelicFamily | undefined {
  return relic.mods[0] && STAT_FAMILIES[relic.mods[0].stat];
}

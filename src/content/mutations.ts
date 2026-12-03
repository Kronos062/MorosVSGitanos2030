import mutations from './mutations.json';

const champion = mutations.find(mutation => mutation.id === 'mut_champion')!;
const multipliers = new Map(
  champion.mods.flatMap(mod => typeof mod.value === 'number' && mod.op === 'mul' ? [[mod.stat, mod.value] as const] : []),
);

export const CHAMPION_MUTATION = {
  hp: multipliers.get('hp') ?? 1,
  damage: multipliers.get('damage') ?? 1,
  size: multipliers.get('size') ?? 1,
  speed: multipliers.get('speed') ?? 1,
  score: multipliers.get('score') ?? 1,
  xp: multipliers.get('xp') ?? 1,
  color: champion.visual.colorTint,
};

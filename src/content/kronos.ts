import type { CharacterDef } from './characters';
import type { WeaponBase } from './weapons';

export const KRONOS_ID = 'kronos';

// Provisional values for playtesting the unlock and the initial loadout.
export const ABYSS_WEAPON: WeaponBase = {
  id: 'myth_abyss_will', name: 'Voluntad del Abismo', baseRarity: 'legendary',
  damage: 120, fireRate: 1.65, projectileSpeed: 710, projectileSize: 9,
  color: '#b67aff', spread: 0, count: 1, pierce: 8, lifetime: .9, sound: 'shoot_heavy',
  tags: ['void', 'energy', 'precision'],
  mythic: {
    power: 'abyss', name: 'Onda de obsidiana',
    description: 'Lanza una onda morada que atraviesa enemigos.',
    lore: 'Los mortales necesitan armas para imponer su voluntad. Yo solo necesitaba algo con lo que entretenerme.',
  },
};

export const KRONOS: CharacterDef = {
  id: KRONOS_ID, name: 'Kronos', faction: 'independent',
  stats: { hp: 260, speed: 300, armor: 7, critChance: .20 },
  energy: 160, speedPct: 120,
  ultimateName: 'Oleada del Abismo',
  ultimateDescription: 'Libera una onda de energía que golpea a los enemigos cercanos.',
  startingWeapon: ABYSS_WEAPON.id,
  sprite: { color: '#ad6fe8', glow: '#8f49cb', shape: 'diamond' },
  description: 'El Dios entre mortales. Rey del Abismo. Ya has demostrado que puedes sobrevivir en mi mundo. Ahora descubre lo que significa gobernarlo.',
  passive: [{ stat: 'damageMult', op: 'mult', value: .5 }],
  passiveName: 'Legado del Abismo', passiveIcon: '',
};

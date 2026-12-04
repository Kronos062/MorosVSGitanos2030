import type { BiomeDef } from './biomes';
import type { EnemyDef } from './enemies';

const SECTORS = [
  { names: ['Atrio Sumergido', 'Galería del Eco', 'Jardín de Sal'], floor: '#20353c', light: '#65c9af', metal: '#364e4b', shadow: '#111f28' },
  { names: ['Fundición Hueca', 'Mercado Petrificado', 'La Bisagra', 'Puentes del Reverso'], floor: '#2c2942', light: '#bd9fee', metal: '#514565', shadow: '#1b162c' },
  { names: ['Archivo Ciego', 'Reloj Hundido', 'Trono del Umbral'], floor: '#39313e', light: '#f0b879', metal: '#64505c', shadow: '#211b2a' },
] as const;

export function dimensionBiome(map: number): BiomeDef {
  const index = Math.min(9, Math.max(0, map - 1));
  const sector = SECTORS[index < 3 ? 0 : index < 7 ? 1 : 2];
  const name = sector.names[index < 3 ? index : index < 7 ? index - 3 : index - 7];
  return {
    id: 'lost_dimension', name, description: 'Un mundo fuera del mapa.', icon: '', weight: 0, minMap: 1, maxMap: 10,
    theme: {
      primaryColor: sector.light, floorColor: sector.floor, wallColor: sector.light, wallFillColor: sector.metal,
      corridorColor: sector.shadow, ambientLight: sector.shadow, minimapBg: sector.shadow, minimapRoomColor: sector.metal,
      particleColor: sector.light, particleType: 'dust', particleDensity: 30, decorStyle: 'ruins',
    },
  };
}

export const DIMENSION_ENEMIES: readonly [EnemyDef, EnemyDef, EnemyDef] = [
  {
    id: 'dimension_shard', name: 'Astilla Andante', hp: 82, speed: 105, damage: 11, size: 15,
    color: '#78d7ba', glow: '#68bc9c', shape: 'diamond', score: 18, xp: 15, aiProfile: 'chaser',
    attackRange: 25, attackCooldown: .65, tags: ['dimension', 'melee'],
    lore: 'Trozo de un mosaico que aprendió a caminar.', threat: 1, cost: 1, role: 'fodder',
  },
  {
    id: 'dimension_echo', name: 'Eco de Cobre', hp: 106, speed: 58, damage: 16, size: 15,
    color: '#f4ad76', glow: '#dc8f65', shape: 'hexagon', score: 33, xp: 27, aiProfile: 'ranged_kiter',
    attackRange: 400, attackCooldown: 1.65, aimSeconds: .48,
    projectile: { speed: 270, color: '#f4ad76', size: 6 }, tags: ['dimension', 'ranged'],
    lore: 'Escanea el corredor antes de lanzar una descarga de cobre.', threat: 2, cost: 3, role: 'ranged',
  },
  {
    id: 'dimension_husk', name: 'Custodio de Vidrio', hp: 235, speed: 64, damage: 20, size: 21,
    color: '#b997ec', glow: '#9978d2', shape: 'square', score: 48, xp: 40, aiProfile: 'chaser',
    attackRange: 28, attackCooldown: .85, evadePattern: { distance: 52, cooldown: 4.5 }, tags: ['dimension', 'elite'],
    lore: 'Protege los relicarios y se aparta de los disparos antes de cargar.', threat: 3, cost: 5, role: 'tank',
  },
];

export const DIMENSION_WARDEN: EnemyDef = {
  id: 'boss_dimension_warden', name: 'Guardián del Umbral', hp: 2380, speed: 64, damage: 36, size: 41,
  color: '#f0b879', glow: '#a7e6da', shape: 'hexagon', score: 620, xp: 410, aiProfile: 'ranged_kiter',
  attackRange: 460, attackCooldown: 1.18, aimSeconds: .5,
  projectile: { speed: 295, color: '#e9b888', size: 8 }, tags: ['boss', 'dimension'],
  lore: 'Conserva las salidas de la dimensión. Su núcleo se abre conforme pierde el control.', threat: 5, cost: 25, role: 'boss',
};

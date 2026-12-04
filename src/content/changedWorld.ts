import type { BiomeDef } from './biomes';
import type { EnemyDef } from './enemies';

const MAPS = [
  'Orilla de Ceniza', 'Acueducto Roto', 'Las Salinas Rojas', 'Barrio Sepultado', 'Puerto de Hierro',
  'Puente del Meridiano', 'Ladera de Ceniza', 'Canteras Rojas', 'Corona del Faro', 'Faro del Sol Quieto',
];

export function changedWorldBiome(map: number): BiomeDef {
  const light = map < 5 ? '#ffd48c' : map < 9 ? '#f5ae81' : '#ffe3a2';
  return {
    id: 'world_changed', name: MAPS[map - 1] ?? MAPS[MAPS.length - 1], description: 'Terrazas sobre el Mar de Ceniza.',
    icon: '', minMap: 1, maxMap: 10, weight: 0,
    theme: {
      primaryColor: light, floorColor: map < 5 ? '#9a6b60' : '#80516a', wallColor: light,
      wallFillColor: '#c88d72', corridorColor: '#795863', ambientLight: '#96565b',
      minimapBg: '#2c2d48', minimapRoomColor: '#a76b6b', particleColor: light, particleType: 'ash',
      particleDensity: 22, decorStyle: 'ruins',
    },
  };
}

export const CHANGED_ENEMIES: readonly [EnemyDef, EnemyDef, EnemyDef] = [
  {
    id: 'changed_crawler', name: 'Rastrero de Ceniza', hp: 91, speed: 114, damage: 12, size: 15,
    color: '#ffc887', glow: '#e99271', shape: 'diamond', score: 18, xp: 15, aiProfile: 'chaser',
    attackRange: 24, attackCooldown: .65, tags: ['changed', 'melee'],
    lore: 'Sigue a los viajeros desde los escombros del acueducto.', threat: 1, cost: 1, role: 'fodder',
  },
  {
    id: 'changed_beacon', name: 'Farol de la Deriva', hp: 128, speed: 55, damage: 16, size: 17,
    color: '#a8d7e8', glow: '#7fa7cd', shape: 'hexagon', score: 34, xp: 27, aiProfile: 'ranged_kiter',
    attackRange: 425, attackCooldown: 1.7, aimSeconds: .53, projectile: { speed: 245, color: '#a8d7e8', size: 7 },
    tags: ['changed', 'ranged'], lore: 'Concentra la luz del faro y la dispara desde lejos.',
    threat: 2, cost: 3, role: 'ranged',
  },
  {
    id: 'changed_carrier', name: 'Peregrino de Escoria', hp: 238, speed: 69, damage: 22, size: 22,
    color: '#e79193', glow: '#9d4c68', shape: 'square', score: 50, xp: 44, aiProfile: 'chaser',
    attackRange: 30, attackCooldown: .9, evadePattern: { distance: 52, cooldown: 4.5 }, tags: ['changed', 'elite'],
    lore: 'Transporta rejas fundidas. Usa los laterales de la sala para esquivar.',
    threat: 3, cost: 5, role: 'tank',
  },
];

export const LIGHTKEEPER: EnemyDef = {
  id: 'boss_changed_lightkeeper', name: 'Custodio del Faro', hp: 2250, speed: 54, damage: 35, size: 41,
  color: '#efac77', glow: '#f6cc92', shape: 'hexagon', score: 580, xp: 390, aiProfile: 'ranged_kiter',
  attackRange: 445, aimSeconds: .52, attackCooldown: 1.25, projectile: { speed: 280, color: '#ffd48c', size: 8 },
  tags: ['boss', 'changed'], lore: 'Mantiene encendido el faro aunque ya no queda costa a la que volver.',
  threat: 5, cost: 24, role: 'boss',
};

export const HOLLOW_SUN: EnemyDef = {
  id: 'boss_changed_hollow_sun', name: 'El Sol Hueco', hp: 3600, speed: 55, damage: 44, size: 46,
  color: '#ffcb78', glow: '#e98b90', shape: 'hexagon', score: 990, xp: 650, aiProfile: 'ranged_kiter',
  attackRange: 490, aimSeconds: .6, attackCooldown: 1.2, projectile: { speed: 295, color: '#ffcb78', size: 9 },
  tags: ['boss', 'changed'], lore: 'Detrás del faro permanece la máquina que mantuvo inmóvil el sol.',
  threat: 5, cost: 32, role: 'boss',
};

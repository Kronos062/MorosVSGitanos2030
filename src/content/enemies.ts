import type { EvadePattern } from '../game/enemyEvade';
import { DIMENSION_ENEMIES, DIMENSION_WARDEN } from './lostDimension';
import { CHANGED_ENEMIES, HOLLOW_SUN, LIGHTKEEPER } from './changedWorld';

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  speed: number;
  damage: number;
  size: number;
  color: string;
  glow: string;
  shape: string;
  score: number;
  xp: number;
  aiProfile: 'chaser' | 'ranged_kiter' | 'bomber_rush';
  attackRange: number;
  attackCooldown: number;
  aimSeconds?: number;
  evadePattern?: EvadePattern;
  projectile?: { speed: number; color: string; size: number };
  explosionRadius?: number;
  tags: string[];
  lore: string;
  /** Director metadata: threat level 1 (fodder) to 5 (boss). */
  threat: number;
  /** Director metadata: spawn budget cost (higher = more expensive to spawn). */
  cost: number;
  /** Director metadata: tactical role for composition templates. */
  role: 'fodder' | 'tank' | 'ranged' | 'assassin' | 'support' | 'burst' | 'boss' | 'miniboss';
  champion?: boolean;
}

export function isEliteEnemy(def?: EnemyDef): boolean {
  return !!def && !def.tags.includes('boss') && !def.tags.includes('miniboss') &&
    (def.tags.includes('elite') || def.threat >= 3);
}

export const ENEMIES: EnemyDef[] = [
  { id: 'grunt', name: 'Drone', hp: 80, speed: 90, damage: 12, size: 14, color: '#ff3b5c', glow: '#ff3b5c', shape: 'square', score: 10, xp: 10, aiProfile: 'chaser', attackRange: 22, attackCooldown: 0.5, tags: ['melee', 'basic', 'swarm_enemy'], lore: 'Unidad básica de patrulla urbana. Baratos, ruidosos y siempre en manada.', threat: 1, cost: 1, role: 'fodder' },
  { id: 'shooter', name: 'Centinela', hp: 120, speed: 55, damage: 15, size: 16, color: '#b04dff', glow: '#b04dff', shape: 'diamond', score: 25, xp: 20, aiProfile: 'ranged_kiter', attackRange: 360, aimSeconds: 0.3, attackCooldown: 1.4, projectile: { speed: 220, color: '#b04dff', size: 5 }, tags: ['ranged', 'elite', 'support_enemy'], lore: 'Torreta móvil con pulsos de energía. Mantiene distancia y castiga a los imprudentes.', threat: 2, cost: 3, role: 'ranged' },
  { id: 'bomber', name: 'Bombardero', hp: 160, speed: 70, damage: 29, size: 18, color: '#ffe14a', glow: '#ff8800', shape: 'circle_pulse', score: 35, xp: 30, aiProfile: 'bomber_rush', attackRange: 50, attackCooldown: 1.6, explosionRadius: 60, tags: ['melee', 'explosive', 'burst_enemy'], lore: 'Carga inestable. Cuando se acerca, todo el callejón arde.', threat: 2, cost: 3, role: 'burst' },
  { id: 'tank', name: 'Pesado', hp: 400, speed: 40, damage: 26, size: 24, color: '#ff2bd6', glow: '#ff2bd6', shape: 'hexagon', score: 60, xp: 50, aiProfile: 'chaser', attackRange: 28, attackCooldown: 0.8, tags: ['melee', 'tank', 'frontline'], lore: 'Blindaje grueso y golpes demoledores. No intentes pelear cuerpo a cuerpo.', threat: 3, cost: 5, role: 'tank' },
  { id: 'swarm', name: 'Enjambre', hp: 32, speed: 130, damage: 6, size: 9, color: '#39ff88', glow: '#39ff88', shape: 'circle', score: 5, xp: 5, aiProfile: 'chaser', attackRange: 18, attackCooldown: 0.3, tags: ['melee', 'swarm', 'swarm_enemy'], lore: 'Nanodrones diminutos. Individualmente frágiles, juntos son una plaga.', threat: 1, cost: 1, role: 'fodder' },
  { id: 'sniper', name: 'Francotirador Cyber', hp: 100, speed: 45, damage: 36, size: 15, color: '#ff2bd6', glow: '#ff2bd6', shape: 'diamond', score: 40, xp: 35, aiProfile: 'ranged_kiter', attackRange: 560, aimSeconds: 0.56, attackCooldown: 2.2, projectile: { speed: 450, color: '#ff2bd6', size: 4 }, tags: ['ranged', 'sniper', 'burst_enemy'], lore: 'Disparo preciso desde azoteas lejanas. Un impacto y tu carrera termina.', threat: 3, cost: 5, role: 'ranged' },
  { id: 'assassin', name: 'Asesino Neón', hp: 140, speed: 150, damage: 22, size: 12, color: '#00f0ff', glow: '#00f0ff', shape: 'triangle', score: 45, xp: 40, aiProfile: 'chaser', attackRange: 20, attackCooldown: 0.4, evadePattern: { distance: 84, cooldown: 3.2 }, tags: ['melee', 'fast', 'assassin_enemy'], lore: 'Velocidad letal y cuchillas de luz. Aparece, corta y desaparece.', threat: 3, cost: 4, role: 'assassin' },
  { id: 'shield_bearer', name: 'Portador de Escudo', hp: 480, speed: 35, damage: 17, size: 22, color: '#0099ff', glow: '#00f0ff', shape: 'hexagon', score: 50, xp: 45, aiProfile: 'chaser', attackRange: 26, attackCooldown: 1.0, tags: ['tank', 'shield', 'frontline'], lore: 'Muro móvil que protege a la línea enemiga. Hay que rodearlo.', threat: 3, cost: 5, role: 'tank' },
  { id: 'summoner', name: 'Invocador Cyber', hp: 240, speed: 50, damage: 12, size: 20, color: '#b04dff', glow: '#b04dff', shape: 'circle', score: 70, xp: 60, aiProfile: 'ranged_kiter', attackRange: 380, aimSeconds: 0.36, attackCooldown: 2.4, projectile: { speed: 180, color: '#b04dff', size: 6 }, tags: ['summoner', 'support', 'support_enemy'], lore: 'Canaliza portales de refuerzo. Elimínalo antes de que llene la calle.', threat: 3, cost: 6, role: 'support' },
  { id: 'cyber_hound', name: 'Ciber Cánido', hp: 112, speed: 120, damage: 16, size: 13, color: '#ff8800', glow: '#ff8800', shape: 'triangle', score: 20, xp: 18, aiProfile: 'chaser', attackRange: 20, attackCooldown: 0.4, evadePattern: { distance: 68, cooldown: 3.8 }, tags: ['melee', 'fast', 'beast', 'assassin_enemy'], lore: 'Perro de guerra aumentado. Acecha, salta y desgarra.', threat: 2, cost: 2, role: 'assassin' },
  { id: 'plasma_sentry', name: 'Centinela de Plasma', hp: 180, speed: 40, damage: 20, size: 17, color: '#6ef0ff', glow: '#00f0ff', shape: 'diamond', score: 35, xp: 30, aiProfile: 'ranged_kiter', attackRange: 420, aimSeconds: 0.24, attackCooldown: 1.3, projectile: { speed: 260, color: '#6ef0ff', size: 5 }, tags: ['ranged', 'plasma', 'support_enemy'], lore: 'Disparos de plasma de alta cadencia. Ideal para bloquear pasillos.', threat: 2, cost: 3, role: 'ranged' },
  { id: 'mortar_turret', name: 'Torreta Mortero', hp: 320, speed: 20, damage: 32, size: 21, color: '#ff3b5c', glow: '#ff3b5c', shape: 'square', score: 55, xp: 45, aiProfile: 'ranged_kiter', attackRange: 510, aimSeconds: 0.46, attackCooldown: 2.0, projectile: { speed: 200, color: '#ff3b5c', size: 7 }, tags: ['artillery', 'heavy', 'burst_enemy'], lore: 'Artillería pesada de zona. No te quedes quieto bajo su sombra.', threat: 3, cost: 5, role: 'burst' },
  { id: 'warp_stalker', name: 'Acechador del Vacío', hp: 152, speed: 110, damage: 23, size: 14, color: '#b04dff', glow: '#b04dff', shape: 'diamond', score: 40, xp: 35, aiProfile: 'chaser', attackRange: 24, attackCooldown: 0.6, evadePattern: { distance: 76, cooldown: 3.5 }, tags: ['void', 'fast', 'assassin_enemy'], lore: 'Se desliza entre pliegues del vacío. Difícil de predecir.', threat: 2, cost: 3, role: 'assassin' },
  { id: 'bio_fiend', name: 'Engendro Biotóxico', hp: 220, speed: 65, damage: 19, size: 18, color: '#9dff00', glow: '#9dff00', shape: 'circle', score: 30, xp: 28, aiProfile: 'chaser', attackRange: 25, attackCooldown: 0.6, tags: ['bio', 'toxic', 'frontline'], lore: 'Carne mutada y veneno. Cada roce deja un rastro tóxico.', threat: 2, cost: 3, role: 'tank' },
  { id: 'dread_mech', name: 'Titan Ciberpunk', hp: 880, speed: 30, damage: 41, size: 32, color: '#ffe14a', glow: '#ff8800', shape: 'hexagon', score: 120, xp: 100, aiProfile: 'chaser', attackRange: 35, attackCooldown: 1.0, tags: ['boss', 'miniboss', 'frontline'], lore: 'Mini-jefe mecánico. Blindaje extremo y puños de demolición.', threat: 5, cost: 12, role: 'miniboss' },
  { id: 'pulse_orb', name: 'Orbe de Pulso', hp: 60, speed: 100, damage: 9, size: 10, color: '#00f0ff', glow: '#00f0ff', shape: 'circle_pulse', score: 12, xp: 10, aiProfile: 'chaser', attackRange: 18, attackCooldown: 0.4, tags: ['drone', 'light', 'swarm_enemy'], lore: 'Esfera de vigilancia. Débil, pero satura el campo de visión.', threat: 1, cost: 1, role: 'fodder' },
  { id: 'nano_construct', name: 'Constructo Nanómico', hp: 192, speed: 80, damage: 17, size: 15, color: '#39ff88', glow: '#39ff88', shape: 'square', score: 28, xp: 25, aiProfile: 'chaser', attackRange: 22, attackCooldown: 0.6, tags: ['nanite', 'construct', 'support_enemy'], lore: 'Estructura de nanites autorreparable. Hay que aplastarlo rápido.', threat: 2, cost: 3, role: 'support' },
];

export const BOSSES: EnemyDef[] = [
  { id: 'boss_dragon_2030', name: 'Mecha Dragón 2030', hp: 2400, speed: 50, damage: 44, size: 40, color: '#ff3b5c', glow: '#ffe14a', shape: 'hexagon', score: 500, xp: 300, aiProfile: 'ranged_kiter', attackRange: 430, aimSeconds: 0.38, attackCooldown: 0.8, projectile: { speed: 300, color: '#ff3b5c', size: 8 }, tags: ['boss', 'dragon'], lore: 'Dragón mecánico del distrito este. Aliento de plasma y garras de titanio.', threat: 5, cost: 20, role: 'boss' },
  { id: 'boss_cyber_kraken', name: 'Kraken Ciberpunk 2030', hp: 3000, speed: 40, damage: 51, size: 45, color: '#00f0ff', glow: '#b04dff', shape: 'hexagon', score: 650, xp: 400, aiProfile: 'ranged_kiter', attackRange: 450, aimSeconds: 0.4, attackCooldown: 1.0, projectile: { speed: 280, color: '#00f0ff', size: 9 }, tags: ['boss', 'kraken'], lore: 'Tentáculos de fibra óptica emergen del subsuelo inundado.', threat: 5, cost: 25, role: 'boss' },
  { id: 'boss_golem_prime', name: 'Titán Bronce 2030', hp: 3600, speed: 35, damage: 58, size: 50, color: '#ff8800', glow: '#ffe14a', shape: 'hexagon', score: 800, xp: 500, aiProfile: 'chaser', attackRange: 45, attackCooldown: 1.1, tags: ['boss', 'golem'], lore: 'Coloso de bronce y hormigón. Cada paso agrieta el asfalto.', threat: 5, cost: 30, role: 'boss' },
  { id: 'boss_duende_neon', name: 'Duende Neón 2030', hp: 2800, speed: 60, damage: 46, size: 38, color: '#ff2bd6', glow: '#6ef0ff', shape: 'hexagon', score: 600, xp: 350, aiProfile: 'ranged_kiter', attackRange: 410, aimSeconds: 0.27, attackCooldown: 0.7, projectile: { speed: 320, color: '#ff2bd6', size: 7 }, tags: ['boss', 'duende'], lore: 'Espíritu flamenco tecno-poseído. Baila entre relámpagos y veneno de neón, castigando a los que profanan las calles.', threat: 5, cost: 22, role: 'boss' },
  { id: 'boss_ojo_zoco', name: 'Ojo del Zoco 2030', hp: 3200, speed: 55, damage: 49, size: 42, color: '#ffe14a', glow: '#00f0ff', shape: 'hexagon', score: 700, xp: 450, aiProfile: 'ranged_kiter', attackRange: 450, aimSeconds: 0.37, attackCooldown: 0.9, projectile: { speed: 310, color: '#ffe14a', size: 6 }, tags: ['boss', 'ai'], lore: 'IA de vigilancia que gobernó el zoco durante décadas. Ahora ve enemigos en cada esquina y dispara primero.', threat: 5, cost: 26, role: 'boss' },
];

export const VOID_ENEMIES: readonly [EnemyDef, EnemyDef] = [
  {
    id: 'void_splitter', name: 'Desgarrador del Vacío', hp: 140, speed: 112, damage: 19, size: 18,
    color: '#b67dea', glow: '#7650bb', shape: 'diamond', score: 35, xp: 30,
    aiProfile: 'chaser', attackRange: 24, attackCooldown: 0.58, evadePattern: { distance: 56, cooldown: 4.5 },
    tags: ['void', 'melee'], lore: 'Sigue las grietas del suelo. Se aparta de los disparos antes de abalanzarse.',
    threat: 2, cost: 4, role: 'assassin',
  },
  {
    id: 'void_lantern', name: 'Farol del Vacío', hp: 165, speed: 60, damage: 21, size: 18,
    color: '#be99fb', glow: '#845be5', shape: 'hexagon', score: 42, xp: 34,
    aiProfile: 'ranged_kiter', attackRange: 410, attackCooldown: 1.65, aimSeconds: 0.52,
    projectile: { speed: 255, color: '#dfb7ff', size: 6 },
    tags: ['void', 'ranged'], lore: 'La luz de su núcleo se concentra antes de disparar.',
    threat: 3, cost: 5, role: 'ranged',
  },
];

export function getEnemy(id: string): EnemyDef | undefined {
  return REGISTERED_ENEMIES.find(e => e.id === id);
}

export const ALTERNATE_BOSSES = [DIMENSION_WARDEN, LIGHTKEEPER, HOLLOW_SUN];
export const MINUTE_WARDEN: EnemyDef = {
  id: 'secret_minute_warden', name: 'Centinela del Minuto', hp: 780, speed: 59, damage: 30, size: 31,
  color: '#b5e0d1', glow: '#e5c887', shape: 'hexagon', score: 190, xp: 130, aiProfile: 'ranged_kiter',
  attackRange: 410, attackCooldown: 1.35, aimSeconds: .58,
  projectile: { speed: 260, color: '#b5e0d1', size: 7 }, tags: ['miniboss', 'secret'],
  lore: 'El reloj del andén repite el último minuto mientras su guardián sigue en pie.',
  threat: 4, cost: 12, role: 'miniboss',
};
export const SUNKEN_WARDEN: EnemyDef = {
  id: 'secret_sunken_warden', name: 'Campanero Hundido', hp: 1000, speed: 59, damage: 29, size: 31,
  color: '#79d4c2', glow: '#a8e8d0', shape: 'hexagon', score: 230, xp: 155, aiProfile: 'ranged_kiter',
  attackRange: 370, attackCooldown: 1.45, aimSeconds: .65,
  projectile: { speed: 245, color: '#97e8d5', size: 7 }, tags: ['miniboss', 'secret'],
  lore: 'Sigue tocando la campana de una cripta que lleva años bajo el agua.',
  threat: 4, cost: 14, role: 'miniboss',
};
const REGISTERED_ENEMIES = [...ENEMIES, ...BOSSES, ...VOID_ENEMIES, ...DIMENSION_ENEMIES, ...CHANGED_ENEMIES, ...ALTERNATE_BOSSES, MINUTE_WARDEN, SUNKEN_WARDEN];
export const BESTIARY_LORE: Record<string, { name: string; desc: string }> = Object.fromEntries(
  REGISTERED_ENEMIES.map(e => [e.id, { name: e.name, desc: e.lore }]),
);

/* ======================================================================
 * bosses.ts — Data-driven Boss Phase Definitions.
 * ----------------------------------------------------------------------
 * Each boss has an array of phases. Phases activate when HP% drops below
 * a threshold. Phase modifiers are applied ON TOP of the boss's base
 * stats (which are already scaled by map progression).
 * Adding a new boss requires ZERO engine changes.
 * ==================================================================== */

import type { GroundSlamPattern } from '../game/groundSlam';
import type { NeonBeatPattern, PlasmaFanPattern } from '../game/rangedCombat';
import type { TentaclePattern } from '../game/tentacleStrike';
import type { EyeSweepPattern } from '../game/eyeSweep';

export interface BossPhase {
  /** Activate when HP% (0..1) drops below this value. */
  hpThreshold: number;
  /** Human-readable phase name (shown in UI). */
  name: string;
  /** Description of what happens (UI hint). */
  description: string;
  /** Stat multipliers ON TOP of current (applied cumulatively when entering phase). */
  speedMult?: number;
  damageMult?: number;
  attackCooldownMult?: number;
  /** Extra projectile attributes during this phase (merged with boss base). */
  extraProjectile?: { speed?: number; color?: string; size?: number };
  groundSlam?: GroundSlamPattern;
  plasmaFan?: PlasmaFanPattern;
  neonBeat?: NeonBeatPattern;
  tentacles?: TentaclePattern;
  eyeSweep?: EyeSweepPattern;
  /** Enemies to spawn when entering this phase (by defId). */
  adds?: Array<{ defId: string; count: number }>;
  /** Color/glow override (visual indicator of phase). */
  colorOverride?: string;
  glowOverride?: string;
  /** If true, boss becomes invulnerable briefly when entering this phase. */
  phaseInvuln?: number;
  /**
   * Minimum ascension level required for this phase to ever activate.
   * 0 (default) = always eligible. Higher values gate the phase behind
   * harder difficulty runs, so low-ascension players never see it while
   * veterans get fresh, punishing patterns on familiar bosses.
   */
  minAscensionLevel?: number;
}

export interface BossDef {
  bossId: string;
  name: string;
  lore: string;
  phases: BossPhase[];
}

export const BOSS_DEFS: BossDef[] = [
  {
    bossId: 'boss_dragon_2030',
    name: 'Mecha Dragón 2030',
    lore: 'Dragón mecánico del distrito este. Aliento de plasma y garras de titanio.',
    phases: [
      {
        hpThreshold: 1.0,
        name: 'Vigilancia',
        description: 'Traza tres líneas en el suelo antes de lanzar su aliento de plasma.',
        plasmaFan: { pellets: 3, spread: .46, windup: .78, recovery: 1.15 },
      },
      {
        hpThreshold: 0.55,
        name: 'Furia Ígnea',
        description: 'El aliento se abre en cinco proyectiles de plasma más rápidos.',
        plasmaFan: { pellets: 5, spread: .62, windup: .72, recovery: 1.02 },
        speedMult: 1.15,
        extraProjectile: { speed: 1.15, size: 1.2 },
        colorOverride: '#ffe14a',
        glowOverride: '#ff6a00',
        phaseInvuln: 0.8,
      },
      {
        hpThreshold: 0.2,
        name: 'Eco del Dragón',
        description: 'El aliento se abre en siete proyectiles e invoca drones de apoyo.',
        plasmaFan: { pellets: 7, spread: .78, windup: .66, recovery: .94 },
        adds: [
          { defId: 'pulse_orb', count: 3 },
          { defId: 'grunt', count: 2 },
        ],
        colorOverride: '#ffe14a',
        glowOverride: '#ff3b5c',
        phaseInvuln: 1.0,
      },
      // ── Ascension variants (only activate at higher ascension levels) ──
      {
        hpThreshold: 0.12,
        name: 'Llamarada Final',
        description: 'Acorta el aviso, ensancha el aliento e invoca refuerzos.',
        plasmaFan: { pellets: 7, spread: .90, windup: .61, recovery: .85 },
        speedMult: 1.3,
        damageMult: 1.15,
        adds: [
          { defId: 'cyber_hound', count: 2 },
          { defId: 'plasma_sentry', count: 1 },
        ],
        colorOverride: '#ff3b5c',
        glowOverride: '#ff5500',
        phaseInvuln: 1.0,
        minAscensionLevel: 3,
      },
      {
        hpThreshold: 0.04,
        name: 'Apocalipsis Mecánico',
        description: 'El aliento alcanza nueve proyectiles, con menos tiempo entre ráfagas.',
        plasmaFan: { pellets: 9, spread: .98, windup: .56, recovery: .78 },
        speedMult: 1.5,
        damageMult: 1.25,
        adds: [
          { defId: 'assassin', count: 2 },
          { defId: 'pulse_orb', count: 3 },
          { defId: 'warp_stalker', count: 1 },
        ],
        colorOverride: '#ff3b5c',
        glowOverride: '#ff2a4b',
        phaseInvuln: 1.5,
        minAscensionLevel: 6,
      },
    ],
  },
  {
    bossId: 'boss_cyber_kraken',
    name: 'Kraken Ciberpunk 2030',
    lore: 'Tentáculos de fibra óptica emergen del subsuelo inundado.',
    phases: [
      {
        hpThreshold: 1.0,
        name: 'Emergencia',
        description: 'Alterna disparos de plasma con dos tentáculos que emergen en zonas marcadas.',
        tentacles: { count: 2, radius: 46, windup: .9, interval: .25, recovery: .92 },
      },
      {
        hpThreshold: 0.55,
        name: 'Escalada Tóxica',
        description: 'Tres tentáculos cubren más terreno y los disparos de plasma ganan velocidad.',
        tentacles: { count: 3, radius: 52, windup: .82, interval: .23, recovery: .86 },
        speedMult: 1.2,
        attackCooldownMult: 0.85,
        extraProjectile: { speed: 1.12, color: '#b04dff' },
        colorOverride: '#b04dff',
        glowOverride: '#6ef0ff',
        phaseInvuln: 0.8,
      },
      {
        hpThreshold: 0.22,
        name: 'Kraken Desatado',
        description: 'Encadena cuatro tentáculos e invoca drones de apoyo.',
        tentacles: { count: 4, radius: 56, windup: .76, interval: .21, recovery: .80 },
        attackCooldownMult: 0.65,
        adds: [
          { defId: 'plasma_sentry', count: 2 },
          { defId: 'pulse_orb', count: 2 },
        ],
        colorOverride: '#00f0ff',
        glowOverride: '#b04dff',
        phaseInvuln: 1.0,
      },
      // ── Ascension variants ──
      {
        hpThreshold: 0.12,
        name: 'Abismo Tóxico',
        description: 'Cinco tentáculos emergen con menos tiempo entre impactos.',
        tentacles: { count: 5, radius: 60, windup: .71, interval: .20, recovery: .75 },
        speedMult: 1.3,
        damageMult: 1.15,
        attackCooldownMult: 0.65,
        adds: [
          { defId: 'bio_fiend', count: 2 },
          { defId: 'summoner', count: 1 },
        ],
        colorOverride: '#6ef0ff',
        glowOverride: '#9dff00',
        phaseInvuln: 1.0,
        minAscensionLevel: 3,
      },
      {
        hpThreshold: 0.04,
        name: 'Leviatán del Vacío',
        description: 'Marca seis zonas de impacto y llama a refuerzos pesados.',
        tentacles: { count: 6, radius: 64, windup: .66, interval: .18, recovery: .70 },
        speedMult: 1.5,
        damageMult: 1.3,
        attackCooldownMult: 0.5,
        adds: [
          { defId: 'mortar_turret', count: 1 },
          { defId: 'plasma_sentry', count: 2 },
          { defId: 'nano_construct', count: 2 },
        ],
        colorOverride: '#b04dff',
        glowOverride: '#ff3b5c',
        phaseInvuln: 1.5,
        minAscensionLevel: 6,
      },
    ],
  },
  {
    bossId: 'boss_golem_prime',
    name: 'Titán Bronce 2030',
    lore: 'Coloso de bronce y hormigón. Cada paso agrieta el asfalto.',
    phases: [
      {
        hpThreshold: 1.0,
        name: 'Vigilia',
        description: 'El titán marca el suelo antes de golpear. Sal del círculo mientras carga el impacto.',
        groundSlam: { radius: 120, windup: .85, recovery: 1.38 },
      },
      {
        hpThreshold: 0.50,
        name: 'Sismo',
        description: 'El golpe sísmico alcanza una zona mayor y se prepara más rápido.',
        groundSlam: { radius: 160, windup: .76, recovery: 1.3 },
        speedMult: 1.25,
        damageMult: 1.15,
        attackCooldownMult: 0.85,
        colorOverride: '#ffe14a',
        glowOverride: '#ff8800',
        phaseInvuln: 0.7,
      },
      {
        hpThreshold: 0.22,
        name: 'Ruptura Tectónica',
        description: 'El titán abre grietas más amplias e invoca constructos de apoyo.',
        groundSlam: { radius: 195, windup: .68, recovery: 1.25 },
        speedMult: 1.5,
        damageMult: 1.25,
        attackCooldownMult: 0.7,
        adds: [
          { defId: 'shield_bearer', count: 2 },
          { defId: 'nano_construct', count: 2 },
        ],
        colorOverride: '#ffe14a',
        glowOverride: '#ff5500',
        phaseInvuln: 1.0,
      },
      // ── Ascension variants ──
      {
        hpThreshold: 0.12,
        name: 'Coloso Despiadado',
        description: 'El impacto gana alcance y llegan refuerzos pesados.',
        groundSlam: { radius: 208, windup: .65, recovery: 1.15 },
        speedMult: 1.6,
        damageMult: 1.2,
        attackCooldownMult: 0.6,
        adds: [
          { defId: 'tank', count: 2 },
          { defId: 'shield_bearer', count: 1 },
        ],
        colorOverride: '#ff5500',
        glowOverride: '#ff8800',
        phaseInvuln: 1.0,
        minAscensionLevel: 3,
      },
      {
        hpThreshold: 0.04,
        name: 'Tierra en Llamas',
        description: 'El golpe alcanza su mayor radio y deja menos tiempo para esquivarlo.',
        groundSlam: { radius: 225, windup: .62, recovery: 1.04 },
        speedMult: 1.8,
        damageMult: 1.3,
        attackCooldownMult: 0.5,
        adds: [
          { defId: 'dread_mech', count: 1 },
          { defId: 'assassin', count: 2 },
          { defId: 'bio_fiend', count: 2 },
        ],
        colorOverride: '#ff5500',
        glowOverride: '#ff2a4b',
        phaseInvuln: 1.5,
        minAscensionLevel: 6,
      },
    ],
  },
  {
    bossId: 'boss_duende_neon',
    name: 'Duende Neón 2030',
    lore: 'Espíritu flamenco tecno-poseído. Baila entre relámpagos y veneno de neón.',
    phases: [
      {
        hpThreshold: 1.0,
        name: 'Compás Inicial',
        description: 'Marca seis trayectorias alrededor del duende. El siguiente pulso apunta a los huecos del anterior.',
        neonBeat: { rays: 6, windup: .72, recovery: .92 },
      },
      {
        hpThreshold: 0.55,
        name: 'Zapateado Eléctrico',
        description: 'El zapateado se abre en ocho trayectorias con proyectiles más grandes.',
        neonBeat: { rays: 8, windup: .65, recovery: .85 },
        speedMult: 1.25,
        extraProjectile: { speed: 1.15, size: 1.3 },
        colorOverride: '#b04dff',
        glowOverride: '#ff2bd6',
        phaseInvuln: 0.8,
      },
      {
        hpThreshold: 0.2,
        name: 'Trance del Duende',
        description: 'Diez trayectorias por pulso. Invoca cánidos y orbes.',
        neonBeat: { rays: 10, windup: .60, recovery: .8 },
        damageMult: 1.15,
        adds: [
          { defId: 'cyber_hound', count: 3 },
          { defId: 'pulse_orb', count: 2 },
        ],
        colorOverride: '#6ef0ff',
        glowOverride: '#ff2bd6',
        phaseInvuln: 1.0,
      },
      // ── Ascension variants ──
      {
        hpThreshold: 0.12,
        name: 'Quejío Tóxico',
        description: 'Acorta el aviso entre pulsos e invoca engendros biotóxicos.',
        neonBeat: { rays: 10, windup: .56, recovery: .76 },
        speedMult: 1.35,
        damageMult: 1.2,
        adds: [
          { defId: 'bio_fiend', count: 2 },
          { defId: 'warp_stalker', count: 1 },
        ],
        colorOverride: '#9dff00',
        glowOverride: '#ff2bd6',
        phaseInvuln: 1.0,
        minAscensionLevel: 3,
      },
      {
        hpThreshold: 0.04,
        name: 'Fin de Fiesta',
        description: 'El zapateado alcanza doce trayectorias y acelera el compás.',
        neonBeat: { rays: 12, windup: .53, recovery: .71 },
        speedMult: 1.5,
        damageMult: 1.3,
        adds: [
          { defId: 'assassin', count: 2 },
          { defId: 'plasma_sentry', count: 2 },
          { defId: 'summoner', count: 1 },
        ],
        colorOverride: '#ff2bd6',
        glowOverride: '#ffe14a',
        phaseInvuln: 1.5,
        minAscensionLevel: 6,
      },
    ],
  },
  {
    bossId: 'boss_ojo_zoco',
    name: 'Ojo del Zoco 2030',
    lore: 'IA de vigilancia que gobernó el zoco durante décadas. Ahora ve enemigos en cada esquina y dispara primero.',
    phases: [
      {
        hpThreshold: 1.0,
        name: 'Escaneo Constante',
        description: 'Marca un sector en el suelo y lo recorre con un láser dorado. Alterna el sentido de cada barrido.',
        eyeSweep: { arc: 1.05, windup: .95, duration: .85, recovery: 1.12, halfWidth: 8 },
      },
      {
        hpThreshold: 0.55,
        name: 'Modo Paranoia',
        description: 'El láser recorre un sector más amplio y tarda menos en activarse.',
        eyeSweep: { arc: 1.25, windup: .87, duration: .83, recovery: 1.03, halfWidth: 9 },
        speedMult: 1.2,
        colorOverride: '#ff3b5c',
        glowOverride: '#ffe14a',
        phaseInvuln: 0.8,
      },
      {
        hpThreshold: 0.2,
        name: 'Contramedidas Masivas',
        description: 'El barrido gana anchura mientras aparecen drones y cánidos de seguridad.',
        eyeSweep: { arc: 1.45, windup: .79, duration: .81, recovery: .94, halfWidth: 10 },
        damageMult: 1.1,
        adds: [
          { defId: 'cyber_hound', count: 3 },
          { defId: 'pulse_orb', count: 2 },
        ],
        colorOverride: '#b04dff',
        glowOverride: '#00f0ff',
        phaseInvuln: 1.0,
      },
      // ── Ascension variants ──
      {
        hpThreshold: 0.12,
        name: 'Cortafuegos Feroz',
        description: 'Reduce el tiempo entre barridos e invoca mercenarios y francotiradores.',
        eyeSweep: { arc: 1.62, windup: .73, duration: .78, recovery: .88, halfWidth: 11 },
        speedMult: 1.35,
        damageMult: 1.2,
        adds: [
          { defId: 'assassin', count: 2 },
          { defId: 'sniper', count: 1 },
        ],
        colorOverride: '#00f0ff',
        glowOverride: '#ffe14a',
        phaseInvuln: 1.0,
        minAscensionLevel: 3,
      },
      {
        hpThreshold: 0.04,
        name: 'Apagón del Zoco',
        description: 'El láser alcanza su mayor anchura y cubre el sector más amplio.',
        eyeSweep: { arc: 1.80, windup: .68, duration: .75, recovery: .82, halfWidth: 12 },
        speedMult: 1.5,
        damageMult: 1.3,
        adds: [
          { defId: 'dread_mech', count: 1 },
          { defId: 'plasma_sentry', count: 2 },
          { defId: 'warp_stalker', count: 1 },
        ],
        colorOverride: '#ff2a4b',
        glowOverride: '#ffe14a',
        phaseInvuln: 1.5,
        minAscensionLevel: 6,
      },
    ],
  },
  {
    bossId: 'boss_dimension_warden', name: 'Guardián del Umbral',
    lore: 'Custodia las salidas de la Dimensión Perdida.',
    phases: [
      { hpThreshold: 1, name: 'Meridiano', description: 'Barre un sector con un haz de luz.',
        eyeSweep: { arc: 0.95, windup: 1.08, duration: .8, recovery: 1.3, halfWidth: 9 } },
      { hpThreshold: .58, name: 'Resonancia', description: 'El barrido abarca un arco mayor y llama a dos Astillas.',
        eyeSweep: { arc: 1.25, windup: .92, duration: .86, recovery: 1.12, halfWidth: 10 },
        adds: [{ defId: 'dimension_shard', count: 2 }], phaseInvuln: .45, speedMult: 1.12 },
      { hpThreshold: .24, name: 'Umbral roto', description: 'Encadena barridos y llama a un Custodio.',
        eyeSweep: { arc: 1.4, windup: .82, duration: .84, recovery: .92, halfWidth: 10 },
        adds: [{ defId: 'dimension_husk', count: 1 }], phaseInvuln: .45, damageMult: 1.15 },
    ],
  },
  {
    bossId: 'boss_changed_lightkeeper', name: 'Custodio del Faro', lore: 'Defiende la luz sobre el Mar de Ceniza.',
    phases: [
      { hpThreshold: 1, name: 'Señal de costa', description: 'Barre la terraza con el foco del faro.',
        eyeSweep: { arc: 1.1, windup: 1.13, duration: .85, recovery: 1.28, halfWidth: 9 } },
      { hpThreshold: .45, name: 'Luz de alarma', description: 'Acelera sus barridos y llama a dos Rastreros.',
        eyeSweep: { arc: 1.35, windup: .87, duration: .85, recovery: 1, halfWidth: 10 },
        adds: [{ defId: 'changed_crawler', count: 2 }], phaseInvuln: .5, speedMult: 1.14 },
    ],
  },
  {
    bossId: 'boss_changed_hollow_sun', name: 'El Sol Hueco', lore: 'Hace girar sus lentes alrededor de un núcleo vacío.',
    phases: [
      { hpThreshold: 1, name: 'Primera órbita', description: 'Cruza la cámara con un haz de luz.',
        eyeSweep: { arc: 1.35, windup: 1.08, duration: .92, recovery: 1.08, halfWidth: 11 } },
      { hpThreshold: .62, name: 'Lentes quebradas', description: 'Alterna barridos con impactos que se marcan en el suelo.',
        eyeSweep: { arc: 1.38, windup: .93, duration: .86, recovery: .92, halfWidth: 11 },
        tentacles: { count: 4, radius: 32, windup: .65, interval: .25, recovery: 1.15 },
        adds: [{ defId: 'changed_beacon', count: 2 }], phaseInvuln: .55 },
      { hpThreshold: .25, name: 'Último eclipse', description: 'Amplía el barrido y llama a un Peregrino.',
        eyeSweep: { arc: 1.65, windup: .85, duration: .94, recovery: .95, halfWidth: 12 },
        adds: [{ defId: 'changed_carrier', count: 1 }], phaseInvuln: .55, damageMult: 1.18 },
    ],
  },
  {
    bossId: 'secret_minute_warden', name: 'Centinela del Minuto', lore: 'Custodia el último minuto del reloj.',
    phases: [
      { hpThreshold: 1, name: 'Primera vuelta', description: 'Marca un sector y lo barre como una aguja.',
        eyeSweep: { arc: 1.12, windup: 1.05, duration: .84, recovery: 1.25, halfWidth: 8 } },
      { hpThreshold: .45, name: 'A contrarreloj', description: 'Acelera el giro y ensancha el barrido.',
        eyeSweep: { arc: 1.48, windup: .78, duration: .76, recovery: .94, halfWidth: 10 }, speedMult: 1.15 },
    ],
  },
  {
    bossId: 'secret_sunken_warden', name: 'Campanero Hundido', lore: 'Sigue tocando la campana de la cripta sumergida.',
    phases: [
      { hpThreshold: 1, name: 'Primera campanada', description: 'Dispara a distancia y marca una onda circular cuando te acercas.',
        groundSlam: { radius: 117, windup: .9, recovery: 1.35 } },
      { hpThreshold: .45, name: 'Pleamar', description: 'Amplía el alcance de las campanadas y acelera los disparos.',
        groundSlam: { radius: 154, windup: .74, recovery: 1.15 }, attackCooldownMult: .8,
        extraProjectile: { speed: 1.23, color: '#b8f5de' }, colorOverride: '#b8f5de', phaseInvuln: .4 },
    ],
  },
];

/** Lookup boss phases by bossId. Returns empty array for unknown bosses. */
export function getBossPhases(bossId: string): BossPhase[] {
  const def = BOSS_DEFS.find((b) => b.bossId === bossId);
  return def?.phases ?? [];
}

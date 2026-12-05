import {
  ENEMIES,
  isEliteEnemy,
  MINUTE_WARDEN,
  SUNKEN_WARDEN,
  VOID_ENEMIES,
  type EnemyDef,
} from '../content/enemies';
import type { RunDirector } from './runDirector';
import type { BiomeDef } from '../content/biomes';
import { runRandom } from './random';
import { DIMENSION_ENEMIES } from '../content/lostDimension';
import { CHANGED_ENEMIES } from '../content/changedWorld';
import type { WeaponLegacyKind } from '../content/weaponLegacies';
import type { RelicFamily } from '../content/relicFamilies';
import type { PlayerState, RoomKind } from './types';

export interface CompositionTemplate {
  id: string;
  name: string;
  description: string;
  minMap: number;
  slots: Array<{
    role: EnemyDef['role'];
    count: number;
  }>;
  intensityWeights: { low: number; mid: number; high: number };
}

export const COMPOSITIONS: CompositionTemplate[] = [
  {
    id: 'swarm', name: 'Enjambre', description: 'Muchos enemigos débiles.',
    minMap: 1, slots: [{ role: 'fodder', count: 8 }],
    intensityWeights: { low: 1.2, mid: 1, high: 0.6 },
  },
  {
    id: 'balanced', name: 'Equilibrado', description: 'Mezcla estándar.',
    minMap: 1, slots: [
      { role: 'fodder', count: 4 },
      { role: 'ranged', count: 2 },
    ],
    intensityWeights: { low: 1, mid: 1, high: 1 },
  },
  {
    id: 'tank_push', name: 'Empujón blindado', description: 'Tanques con apoyo.',
    minMap: 2, slots: [
      { role: 'tank', count: 2 },
      { role: 'fodder', count: 3 },
      { role: 'ranged', count: 1 },
    ],
    intensityWeights: { low: 0.8, mid: 1.2, high: 1.4 },
  },
  {
    id: 'assassin_pack', description: 'Emboscada rápida.',
    name: 'Emboscada', minMap: 2, slots: [
      { role: 'assassin', count: 4 },
      { role: 'fodder', count: 2 },
    ],
    intensityWeights: { low: 0.9, mid: 1.1, high: 1.3 },
  },
  {
    id: 'ranged_fort', name: 'Fortaleza', description: 'Muchos tiradores protegidos.',
    minMap: 3, slots: [
      { role: 'ranged', count: 4 },
      { role: 'tank', count: 1 },
    ],
    intensityWeights: { low: 1, mid: 1.2, high: 0.9 },
  },
  {
    id: 'burst_party', name: 'Fiesta explosiva', description: 'Explosivos y drones.',
    minMap: 3, slots: [
      { role: 'burst', count: 3 },
      { role: 'fodder', count: 3 },
      { role: 'support', count: 1 },
    ],
    intensityWeights: { low: 0.9, mid: 1, high: 1.5 },
  },
  {
    id: 'elite_hunt', name: 'Cacería elite', description: 'Enemigos amenazadores.',
    minMap: 4, slots: [
      { role: 'assassin', count: 2 },
      { role: 'ranged', count: 2 },
      { role: 'tank', count: 1 },
    ],
    intensityWeights: { low: 0.8, mid: 1.1, high: 1.5 },
  },
  {
    id: 'miniboss', name: 'Patrulla pesada', description: 'Minibosses con guardia.',
    minMap: 5, slots: [
      { role: 'miniboss', count: 1 },
      { role: 'tank', count: 2 },
      { role: 'ranged', count: 1 },
    ],
    intensityWeights: { low: 0.7, mid: 1, high: 1.4 },
  },
  {
    id: 'meat_grinder', name: 'Picadora', description: 'Presión constante.',
    minMap: 6, slots: [
      { role: 'fodder', count: 6 },
      { role: 'assassin', count: 2 },
      { role: 'burst', count: 1 },
    ],
    intensityWeights: { low: 0.9, mid: 1.3, high: 1 },
  },
  {
    id: 'siege', name: 'Asedio', description: 'Artillería de largo alcance.',
    minMap: 7, slots: [
      { role: 'ranged', count: 3 },
      { role: 'burst', count: 2 },
      { role: 'tank', count: 2 },
    ],
    intensityWeights: { low: 0.8, mid: 1.1, high: 1.6 },
  },
  {
    id: 'nightmare', name: 'Pesadilla', description: 'Todo al máximo.',
    minMap: 9, slots: [
      { role: 'miniboss', count: 1 },
      { role: 'assassin', count: 3 },
      { role: 'ranged', count: 2 },
      { role: 'burst', count: 1 },
    ],
    intensityWeights: { low: 1, mid: 1.3, high: 1.8 },
  },
];

export interface DirectorContext {
  mapNumber: number;
  roomId: number;
  roomKind?: RoomKind;
  totalRunTime: number;
  roomTime: number;
  playerHpRatio: number;
  playerShield: number;
  playerLevel: number;
  playerWeaponId: string;
  weaponRarity: string;
  equippedSets: string[];
  equippedPetId: string | null;
  totalKills: number;
  recentKills: number;
  killRate: number;
  recentDamageTaken: number;
  nearDeathCount: number;
  gold: number;
  chestsOpened: number;
  bossesDefeated: number;
  roomCleared: boolean;
}

export class IntensityTracker {
  private intensity = 30;
  private readonly decayRate = 2;
  private readonly maxIntensity = 100;
  private readonly minIntensity = 0;

  /** Una evaluación por oleada: los deltas están pensados como "por oleada". */
  update(ctx: DirectorContext): void {
    let delta = 0;

    if (ctx.playerHpRatio < 0.3) delta += 8;
    else if (ctx.playerHpRatio < 0.6) delta += 3;

    if (ctx.recentDamageTaken > 0) delta += Math.min(5, ctx.recentDamageTaken * 0.3);

    delta += ctx.nearDeathCount * 4;

    if (ctx.killRate > 8) delta -= 6;
    else if (ctx.killRate > 5) delta -= 3;

    if (ctx.roomTime > 30) delta += 2;
    if (ctx.roomTime > 60) delta += 3;

    if (ctx.playerShield > 0) delta -= 1;

    this.intensity = Math.max(this.minIntensity, Math.min(this.maxIntensity, this.intensity + delta));
  }

  /** Relajación continua con el tiempo de juego real (no depende del número de oleadas). */
  decay(dt: number): void {
    this.intensity = Math.max(this.minIntensity, this.intensity - this.decayRate * dt);
  }

  getIntensity(): number {
    return this.intensity;
  }

  getBand(): 'low' | 'mid' | 'high' {
    if (this.intensity < 30) return 'low';
    if (this.intensity < 70) return 'mid';
    return 'high';
  }

  onRoomCleared(): void {
    this.intensity = Math.max(0, this.intensity - 15);
  }

  onSafeZone(): void {
    this.intensity = Math.max(0, this.intensity - 20);
  }

  reset(): void {
    this.intensity = 30;
  }
}

export class EncounterMemory {
  private recentCompositions: string[] = [];
  private recentEnemies: string[] = [];
  private readonly maxMemory = 8;

  rememberComposition(compId: string): void {
    this.recentCompositions.push(compId);
    if (this.recentCompositions.length > this.maxMemory) {
      this.recentCompositions.shift();
    }
  }

  rememberEnemy(enemyId: string): void {
    this.recentEnemies.push(enemyId);
    if (this.recentEnemies.length > this.maxMemory * 3) {
      this.recentEnemies = this.recentEnemies.slice(-this.maxMemory * 2);
    }
  }

  compositionWeight(compId: string): number {
    const idx = this.recentCompositions.lastIndexOf(compId);
    if (idx === -1) return 1;
    const recency = this.recentCompositions.length - 1 - idx;
    return Math.min(1, 0.3 + recency * 0.08);
  }

  enemyWeight(enemyId: string): number {
    const idx = this.recentEnemies.lastIndexOf(enemyId);
    if (idx === -1) return 1;
    const recency = this.recentEnemies.length - 1 - idx;
    return Math.min(1, 0.5 + recency * 0.05);
  }

  reset(): void {
    this.recentCompositions = [];
    this.recentEnemies = [];
  }
}

export class EnemyDirector {
  private intensityTracker = new IntensityTracker();
  private memory = new EncounterMemory();
  private totalKills = 0;
  private recentKills = 0;
  private recentDamageTaken = 0;
  private nearDeathCount = 0;
  private killTimer = 0;
  private damageTimer = 0;
  private bossesDefeated = 0;
  private roomsCleared = 0;

  /**
   * Avanza el tiempo de juego: los contadores "recientes" se van olvidando.
   * (Antes solo decaían dentro de generateWave, con dt de 1/60 por oleada, y no decaían nunca.)
   */
  tick(dt: number): void {
    this.intensityTracker.decay(dt);
    this.killTimer += dt;
    while (this.killTimer >= 3) {
      this.killTimer -= 3;
      this.recentKills = Math.max(0, this.recentKills - 1);
    }
    this.recentDamageTaken = Math.max(0, this.recentDamageTaken - 3 * dt);
    this.damageTimer += dt;
    while (this.damageTimer >= 10) {
      this.damageTimer -= 10;
      this.nearDeathCount = Math.max(0, this.nearDeathCount - 1);
    }
  }

  onKill(): void {
    this.totalKills++;
    this.recentKills++;
  }

  onDamageTaken(amount: number): void {
    this.recentDamageTaken += amount;
  }

  onNearDeath(): void {
    this.nearDeathCount++;
  }

  onBossDefeated(): void {
    this.bossesDefeated++;
  }

  onRoomCleared(): void {
    this.roomsCleared++;
    this.intensityTracker.onRoomCleared();
  }

  onSafeZone(): void {
    this.intensityTracker.onSafeZone();
  }

  reset(): void {
    this.intensityTracker.reset();
    this.memory.reset();
    this.totalKills = 0;
    this.recentKills = 0;
    this.recentDamageTaken = 0;
    this.nearDeathCount = 0;
    this.killTimer = 0;
    this.damageTimer = 0;
    this.bossesDefeated = 0;
    this.roomsCleared = 0;
  }

  getTelemetrySnapshot() {
    return {
      totalKills: this.totalKills,
      recentKills: this.recentKills,
      recentDamageTaken: this.recentDamageTaken,
      nearDeathCount: this.nearDeathCount,
      bossesDefeated: this.bossesDefeated,
      roomsCleared: this.roomsCleared,
    };
  }

  generateWave(
    ctx: DirectorContext,
    _player: PlayerState,
    _dt: number,
    runDirector?: RunDirector,
    biome?: BiomeDef,
  ): EnemyDef[] {
    this.intensityTracker.update(ctx);

    let effectiveIntensity = this.intensityTracker.getIntensity();
    const ascState = runDirector?.getAscensionState();
    if (ascState) {
      effectiveIntensity *= ascState.enemyIntensityMult;
    }
    effectiveIntensity += runDirector?.getEnemyIntensityDelta() ?? 0;
    const intensity = effectiveIntensity < 30 ? 'low' : effectiveIntensity < 70 ? 'mid' : 'high';
    const map = ctx.mapNumber;

    const template = this.pickComposition(map, intensity, runDirector);
    this.memory.rememberComposition(template.id);

    const enemies: EnemyDef[] = [];
    for (const slot of template.slots) {
      const picked = this.pickEnemiesForRole(slot.role, slot.count, map, biome, runDirector);
      enemies.push(...picked);
    }

    if (enemies.length === 0) {
      const fallback = ENEMIES.filter((e) => e.role === 'fodder')[0] ?? ENEMIES[0];
      return [this.scaleEnemy(fallback, map)];
    }

    const waveSize = ctx.roomKind === 'combat' ? runDirector?.getWorldEvent()?.mods.combatWaveSize ?? 1 : 1;
    const count = Math.max(1, Math.round(enemies.length * waveSize));
    const wave = count < enemies.length
      ? Array.from({ length: count }, (_, index) => enemies[Math.floor((index + .5) * enemies.length / count)])
      : enemies;
    if (ctx.roomKind === 'combat') {
      const chance = runDirector?.getWorldEvent()?.mods.championWaveChance ??
        (map >= 7 ? Math.min(.12, .04 + (map - 7) * .02) : 0);
      if (chance > 0 && runRandom.next('champion') < chance) {
        const eligible = wave.filter(enemy => !enemy.tags.includes('boss') && !enemy.tags.includes('miniboss') && enemy.aiProfile !== 'bomber_rush');
        const elites = eligible.filter(isEliteEnemy);
        const candidates = elites.length ? elites : eligible;
        if (candidates.length) {
          const chosen = candidates[runRandom.int('champion', candidates.length)];
          wave[wave.indexOf(chosen)] = { ...chosen, champion: true };
        }
      }
    }
    for (const enemy of wave) this.memory.rememberEnemy(enemy.id);
    return wave;
  }

  generateBossAdds(_bossId: string, mapNumber: number, biome?: BiomeDef, runDirector?: RunDirector): EnemyDef[] {
    const adds: EnemyDef[] = [];
    const addBudget = Math.min(6, 2 + Math.floor(mapNumber / 2));
    const pool = ENEMIES.filter((e) => !e.tags.includes('boss') && !e.tags.includes('miniboss'));

    for (let i = 0; i < addBudget; i++) {
      const def = this.pickEnemyByWeight(pool, mapNumber, biome, runDirector);
      if (def) adds.push(this.scaleEnemy(def, mapNumber));
    }

    return adds;
  }

  generateVoidWave(map: number, sanctum: boolean): EnemyDef[] {
    const [splitter, lantern] = VOID_ENEMIES;
    const wave = sanctum ? [splitter, lantern, splitter] : [VOID_ENEMIES[runRandom.int('encounter', VOID_ENEMIES.length)]];
    return wave.map(enemy => this.scaleEnemy(enemy, map));
  }

  generateArchiveWave(map: number): EnemyDef[] {
    return [
      ...this.pickEnemiesForRole('ranged', 1, map),
      ...this.pickEnemiesForRole('assassin', 1, map),
      ...this.pickEnemiesForRole('tank', 1, map),
    ];
  }

  generateMinuteWave(map: number): EnemyDef[] {
    return [this.scaleEnemy(MINUTE_WARDEN, map), ...this.pickEnemiesForRole('ranged', 1, map)];
  }

  generateSunkenWave(map: number): EnemyDef[] {
    return [this.scaleEnemy(SUNKEN_WARDEN, map)];
  }

  generateEchoWave(map: number, family: RelicFamily): EnemyDef[] {
    const roles: Record<RelicFamily, readonly EnemyDef['role'][]> = {
      offense: ['tank', 'support', 'ranged'],
      defense: ['burst', 'assassin', 'ranged'],
      technique: ['ranged', 'support', 'assassin'],
    };
    const [main, ...escorts] = roles[family];
    return [...this.pickEnemiesForRole(main, 2, map), ...escorts.flatMap(role => this.pickEnemiesForRole(role, 1, map))];
  }

  generateForgeWave(map: number, legacy: WeaponLegacyKind, wave: number): EnemyDef[] {
    const roles: Record<WeaponLegacyKind, EnemyDef['role']> = {
      dragon: 'burst', void: 'assassin', hunter: 'ranged',
      berserker: 'fodder', arcane: 'support', colossus: 'tank',
    };
    return [
      ...this.pickEnemiesForRole(roles[legacy], wave === 1 ? 2 : 3, map),
      ...this.pickEnemiesForRole(wave === 1 ? 'fodder' : 'ranged', 2, map),
    ];
  }

  generateDimensionWave(map: number, wave: number, escort = false): EnemyDef[] {
    const [shard, echo, husk] = DIMENSION_ENEMIES;
    const enemies = escort
      ? [shard, map < 4 ? echo : husk]
      : [shard, shard, echo, wave === 1 ? shard : echo, map < 3 ? echo : husk];
    if (!escort && map >= 7) enemies.push(wave === 3 ? husk : shard);
    return enemies.map(enemy => this.scaleEnemy(enemy, map));
  }

  generateChangedWave(map: number, wave: number, escort = false): EnemyDef[] {
    const [crawler, beacon, carrier] = CHANGED_ENEMIES;
    const enemies = escort ? [crawler, beacon] : [crawler, beacon, crawler, wave === 1 ? crawler : carrier];
    if (!escort && map >= 4) enemies.push(wave === 2 ? carrier : beacon);
    if (!escort && map >= 8) enemies.push(carrier);
    return enemies.map(enemy => this.scaleEnemy(enemy, map));
  }

  getIntensity(): number {
    return this.intensityTracker.getIntensity();
  }

  getIntensityBand(): string {
    return this.intensityTracker.getBand();
  }

  private pickComposition(map: number, intensity: 'low' | 'mid' | 'high', runDirector?: RunDirector): CompositionTemplate {
    const available = COMPOSITIONS.filter((c) => map >= c.minMap);
    if (available.length === 0) return COMPOSITIONS[0];

    const weighted = available.map((c) => {
      let w = c.intensityWeights[intensity];
      w *= this.memory.compositionWeight(c.id);
      if (runDirector) {
        w *= runDirector.getEnemyCompositionWeightMult(c);
      }
      return { template: c, weight: w };
    });

    return this.weightedPick(weighted);
  }

  private pickEnemiesForRole(role: EnemyDef['role'], count: number, map: number, biome?: BiomeDef, runDirector?: RunDirector): EnemyDef[] {
    const pool = ENEMIES.filter((e) => e.role === role);
    if (pool.length === 0) return [];

    const result: EnemyDef[] = [];
    for (let i = 0; i < count; i++) {
      const def = this.pickEnemyByWeight(pool, map, biome, runDirector);
      if (def) result.push(this.scaleEnemy(def, map));
    }
    return result;
  }

  private pickEnemyByWeight(pool: EnemyDef[], map: number, biome?: BiomeDef, runDirector?: RunDirector): EnemyDef | null {
    if (pool.length === 0) return null;

    const eliteMult = runDirector?.getEnemyEliteWeightMult() ?? 1;
    const hasElite = eliteMult > 1;

    const weighted = pool.map((e) => {
      let w = 1;
      w *= this.memory.enemyWeight(e.id);
      if (map >= 5 && e.threat >= 3) w *= 1.3;
      if (map >= 8 && e.threat >= 4) w *= 1.5;
      if (map < 3 && e.threat > 2) w *= 0.6;

      if (biome) {
        if (biome.enemyRoleWeights?.[e.role]) {
          w *= biome.enemyRoleWeights[e.role];
        }
        if (biome.enemyTagWeights) {
          for (const t of e.tags) {
            if (biome.enemyTagWeights[t]) w *= biome.enemyTagWeights[t];
          }
        }
      }

      if (hasElite && e.threat >= 3 && !e.tags.includes('boss') && !e.tags.includes('miniboss')) {
        w *= eliteMult;
      }

      return { enemy: e, weight: Math.max(0.05, w) };
    });

    return this.weightedPick(weighted);
  }

  private scaleEnemy(def: EnemyDef, map: number): EnemyDef {
    const mapScale = 1 + (map - 1) * 0.12;
    return {
      ...def,
      hp: Math.floor(def.hp * mapScale),
      damage: Math.floor(def.damage * (1 + (map - 1) * 0.08)),
      speed: def.speed * (1 + (map - 1) * 0.02),
      score: Math.floor(def.score * (1 + (map - 1) * 0.08)),
    };
  }

  private weightedPick<T>(items: Array<{ weight: number; [key: string]: T | number }>): T {
    const total = items.reduce((s, i) => s + i.weight, 0);
    let r = runRandom.next('encounter') * total;
    for (const item of items) {
      r -= item.weight;
      if (r <= 0) return Object.values(item)[0] as T;
    }
    return Object.values(items[0])[0] as T;
  }
}

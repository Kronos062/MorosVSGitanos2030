import { CHARACTERS, getCharacter, getCharactersByFaction, type CharacterDef } from '../content/characters';
import { getWorldPresentation } from '../content/worldPresentations';
import { ABYSS_WEAPON, DIVINE_AUTHORITY, KRONOS_ID } from '../content/kronos';
import { drawAuthorityGesture, drawAuthorityShackles, drawDivineAuthority } from './sprites/divineAuthority';
import { UPGRADE_CRIT_PER_LEVEL, UPGRADE_ENERGY_PER_LEVEL } from './lobbyEconomy';
import { KRONOS_MONUMENT_NOTES } from '../content/kronosMonumentNotes';
import { drawPetSprite } from './sprites/petSprites';
import { drawEventNpc, drawEventNpcFigure, EVENT_NPC_DEPARTURE_DURATION, getEventNpc } from './sprites/eventNpcs';
import { spriteAtlas } from './sprites/spriteAtlas';
import { drawHostileShot, drawRoomDoor, getRoomDoors, mergeRoomDoor, type RoomDoor } from './sprites/roomDoors';
import { drawEnemyAim, drawSpreadAim } from './sprites/enemyAim';
import { drawGroundSlamImpact, drawGroundSlamWarning } from './sprites/groundSlam';
import { drawTentacleStrike } from './sprites/tentacleStrike';
import { drawEyeSweep } from './sprites/eyeSweep';
import { drawEnemyEvade } from './sprites/enemyEvade';
import { drawGhostFog } from './sprites/ghostFog';
import { drawColossusRampart, drawColossusCounter } from './sprites/colossusResonance';
import { drawBerserkerFury } from './sprites/berserkerResonance';
import { drawHunterCrest, drawHunterMark } from './sprites/hunterResonance';
import { drawAncestralBurst, drawDragonHorns, drawDragonWings } from './sprites/dragonLegacy';
import {
  ARCANE_COLOR, ARCANE_ECHO_CHANCE, ARCANE_ECHO_DAMAGE_MULT, ARCANE_EFFECT_DURATION_MULT,
  ARCANE_ENERGY_REGEN, ARCANE_ULTIMATE_ENERGY_COST, DEFAULT_ULTIMATE_ENERGY_COST, isArcaneWeapon,
  BERSERKER_COLOR, BERSERKER_DAMAGE_MULT, BERSERKER_FRENZY_DAMAGE_MULT, BERSERKER_FRENZY_DURATION,
  BERSERKER_LOW_HP, BERSERKER_LOW_HP_DAMAGE_MULT, BERSERKER_SPEED_MULT, BERSERKER_ULTIMATE_DURATION_MULT,
  COLOSSUS_ARMOR_BONUS, COLOSSUS_COLOR, COLOSSUS_GUARD_RECHARGE, COLOSSUS_HP_BONUS, COLOSSUS_SHIELD_RECHARGE,
  DRAGON_COLOR, HUNTER_COLOR, HUNTER_CRIT_CHANCE, HUNTER_CRIT_DAMAGE, HUNTER_ULTIMATE_REFUND,
  getWeaponLegacyKind, isDragonWeapon, VOID_COLOR, WEAPON_LEGACIES, type WeaponLegacyKind,
} from '../content/weaponLegacies';
import { drawVoidMantle, drawVoidRift, drawVoidWave } from './sprites/voidLegacy';
import {
  getWeapon,
  generateWeapon,
  registerGenerated,
  getBaseWeapon,
  type GeneratedWeapon,
} from '../content/weapons';
import { BOSSES, getEnemy, isEliteEnemy, MINUTE_WARDEN, SUNKEN_WARDEN, VOID_ENEMIES, type EnemyDef } from '../content/enemies';
import { CHAMPION_MUTATION } from '../content/mutations';
import { dimensionBiome, DIMENSION_WARDEN } from '../content/lostDimension';
import { changedWorldBiome, HOLLOW_SUN, LIGHTKEEPER } from '../content/changedWorld';
import { pickSkillChoices, SKILLS, type SkillDef, type SkillContext } from '../content/skills';
import { getChest, type ChestDef } from '../content/chests';
import { GARDEN_PET_ID, getPet, petStatBoosts, type PetDef } from '../content/pets';
import { balanceStat } from '../content/statBalance';
import {
  LootMemory,
  getLootTable,
  rollLootCategory,
  pickDirectedWeapon,
  pickDirectedEquipment,
  pickDirectedItem,
  type BuildContext,
} from './lootDirector';
import { ARCHIVE_RELIC, ECHO_RELIC, FORGE_RELIC, GARDEN_RELIC, getItem, getLegacyRelic, getRelic, HOLLOW_SUN_RELIC, LEGACY_RELICS, MINUTE_RELIC, SUNKEN_RELIC, VOID_RELIC, type ItemDef } from '../content/items';
import { getRelicFamily, type RelicFamily } from '../content/relicFamilies';
import { availableAncestralResonances, type AncestralResonance } from '../content/ancestralResonances';
import {
  getEquipment,
  generateEquipment,
  EQUIP_SLOTS,
  getSetBonusDef,
  type EquipSlot,
} from '../content/equipment';
import type {
  ActiveSetInfo,
  BuildItemEntry,
  ChestEntity,
  CorridorNode,
  EnemyEntity,
  EventInstance,
  GameStats,
  InputAction,
  InteractiveEventEntity,
  ItemPickupData,
  KeyBindings,
  MinimapData,
  NearbyPickupEntry,
  Particle,
  PickupEntity,
  PlayerState,
  PortalEntity,
  Projectile,
  RoomBounds,
  RoomKind,
  RoomNode,
  SkillChoice,
} from './types';
import { audio } from './audio';
import { codeLabel, DEFAULT_BINDINGS, type PermanentUpgrades } from './persistence';
import { EnemyDirector, type DirectorContext } from './enemyDirector';
import { EventDirector, EVENT_DEFS } from './eventDirector';
import { RunDirector, type RunTelemetry } from './runDirector';
import { advanceRangedAim, beginRangedAim, bossVolleyAngles, rangedStep } from './rangedCombat';
import { touchDiagnosticsEnabled, traceTouch } from './touchDiagnostics';
import { beginGroundSlam, groundSlamContains, GROUND_SLAM_IMPACT_SECONDS, type GroundSlamPattern } from './groundSlam';
import { beginTentacleStrike, TENTACLE_LINGER, type TentaclePattern } from './tentacleStrike';
import { beginEyeSweep, eyeSweepHits, type EyeSweepPattern } from './eyeSweep';
import { advanceEnemyEvade, EVADE_TOTAL, planEnemyEvade } from './enemyEvade';
import { hasCompleteLegacyBuild, trackFiredLegacy } from './achievements';
import { LEGACY_KINDS, type RunOrigin, type RunSnapshot } from './runProgress';
import { pickBiomeForMap, type BiomeDef } from '../content/biomes';
import { getBossPhases } from '../content/bosses';
import { getAlternateWorld, pickWorldEvent } from '../content/worldEvents';
import { getAscensionLevel } from '../content/ascension';
import { createRunSeed, runRandom } from './random';
import { planVoidCorruption } from './voidCorruption';
import { drawCorruptedRoom, drawVoidCreature, drawVoidPortal } from './sprites/voidCorruption';
import { drawDimensionActor, drawDimensionCache, drawDimensionTerrain } from './sprites/lostDimension';
import { drawChangedActor, drawChangedTerrain, drawLighthouseDoor } from './sprites/changedWorld';
import { drawArchiveRoom, drawArchiveSeam } from './sprites/hiddenArchive';
import { drawMinutePortal, drawMinuteRoom, drawMinuteWarden } from './sprites/minuteTrial';
import { gardenCluePositions, gardenConsolePosition, gardenDiplomaPosition, gardenGuidePosition, gardenPedestals,
  GARDEN_CLUES, GARDEN_GUIDE, GARDEN_MIN_CLEAN_MAPS, isGardenSequenceCorrect, toggleGardenSeal,
  updateCleanMapStreak, type GardenSeal } from './quietGarden';
import { drawGardenDoor, drawGardenDiplomaCase, drawQuietGarden } from './sprites/quietGarden';
import { drawForgeDoor, drawForgeRoom } from './sprites/legacyForge';
import { drawEchoDoor, drawEchoRoom } from './sprites/relicEcho';
import { planSunkenPortal } from './sunkenPortal';
import { drawSunkenPortal, drawSunkenVault, drawSunkenWarden } from './sprites/sunkenVault';
import { getMonument, type Monument } from '../content/monuments';
import { distanceToMonument, monumentFootprint, monumentPosition, movePastMonument, placeMemoryMonuments } from './memoryRooms';
import { drawMonument } from './sprites/monuments';
import { divineHandOrigin } from './sprites/divineHand';
import { ABYSS_ASCENSION_LEVEL, ABYSS_WEAPON_REMARKS, type AbyssProgress } from '../content/abyss';
import { abyssThronePosition, drawAbyssGate, drawTrueAbyss } from './sprites/trueAbyss';
import { drawAbyssChestSeal } from './sprites/abyssChest';
import { drawSecretDust, drawSecretThreshold, type SecretGateKind } from './sprites/secretThresholds';
import { MYTHIC_IMPACT_CYCLES, MYTHIC_PARALYSIS_SECONDS, type MythicPower } from '../content/mythicWeapons';
import { drawMythicShot, drawMythicParalysis } from './sprites/mythicShots';

const ROOM_W = 900;
const ROOM_H = 700;
const CORRIDOR_LEN = 320;
const CORRIDOR_THICK = 150;
const COMBAT_WAVES = 3;
const TOTAL_MAPS = 10;
const PICKUP_INTERACT_RADIUS = 48;
/** Segundos entre disparos consecutivos de una ráfaga (burstCount). */
const BURST_INTERVAL = 0.07;

const MAP_ROOMS_MIN = 7;
const MAP_ROOMS_MAX = 13;
const MIN_COMBAT_ROOMS = 5;
const ARCHIVE_CHEST_THRESHOLD = 8;
const ARCHIVE_GOLD = 45;
const MINUTE_TRIAL_SECONDS = 30;
const MINUTE_TRIAL_MIN_MAP = 4;
type SecretGate = { kind: SecretGateKind; origin: RoomNode; chamber?: RoomNode; revealedAt?: number };
const SECRET_QUAKE_SECONDS = .52;
const SECRET_GATE_LABELS: Record<SecretGate['kind'], readonly [string, string]> = {
  void: ['Entrar en la fisura', 'Volver a la calle'],
  lighthouse: ['Abrir la puerta del faro', 'Volver al faro'],
  archive: ['Examinar la pared', 'Volver a la calle'],
  minute: ['Cruzar el reloj detenido', 'Volver a la sala del jefe'],
  garden: ['Abrir la celosía', 'Volver a la entrada'],
  forge: ['Abrir la puerta templada', 'Salir de la fragua'],
  echo: ['Tocar las tres marcas', 'Salir de la cámara'],
  sunken: ['Cruzar el umbral inundado', 'Volver a la superficie'],
  abyss: ['Entrar en el Abismo', 'Volver a Hispania'],
};
const ALTERNATE_LAYOUTS = {
  lost_dimension: { w: 780, h: 620, entrance: 'Anclaje', hall: 'Galería del Umbral', stash: 'Depósito sellado',
    arena: 'Puesto del Guardián', chest: 'chest_dimension', bossChest: 'chest_dimension_boss' },
  world_changed: { w: 840, h: 660, entrance: 'Andén de la Deriva', hall: 'Terraza', stash: 'Arca de la ruta',
    arena: 'Plataforma del Faro', chest: 'chest_changed', bossChest: 'chest_changed_boss' },
} as const;

function rectsOverlap(a: RoomBounds, b: RoomBounds, pad = 0): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

type InputState = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  shoot: boolean;
  interact: boolean;
  aimX: number;
  aimY: number;
  hasAim: boolean;
  moveX: number;
  moveY: number;
};

function rectsOverlapPoint(r: RoomBounds, x: number, y: number, pad = 0): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

function clampToWalkable(x: number, y: number, radius: number, walkables: RoomBounds[]): { x: number; y: number } {
  for (const r of walkables) {
    if (rectsOverlapPoint(r, x, y, 0)) {
      return { x, y };
    }
  }
  let bestX = x;
  let bestY = y;
  let bestD = Infinity;
  for (const r of walkables) {
    const cx = Math.max(r.x + radius, Math.min(r.x + r.w - radius, x));
    const cy = Math.max(r.y + radius, Math.min(r.y + r.h - radius, y));
    const d = (cx - x) * (cx - x) + (cy - y) * (cy - y);
    if (d < bestD) {
      bestD = d;
      bestX = cx;
      bestY = cy;
    }
  }
  return { x: bestX, y: bestY };
}

interface VoidRift {
  x: number;
  y: number;
  next: number;
  expires: number;
  radius: number;
  damage: number;
  interval: number;
  pullSpeed: number;
  bounds?: RoomBounds;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private running = false;
  private last = 0;
  private acc = 0;
  private fixedDt = 1 / 60;
  private nextId = 1;
  private camera = { x: 0, y: 0, shake: 0 };
  private player!: PlayerState;
  private damageBatchActive = false;
  private damageBatchAcceptsHits = false;
  private pendingDamageInvuln = 0;
  private projectiles: Projectile[] = [];
  private enemies: EnemyEntity[] = [];
  private opposingRoster: CharacterDef[] = [];
  private nextOpponent = 0;
  private pickups: PickupEntity[] = [];
  private particles: Particle[] = [];
  private chests: ChestEntity[] = [];
  private rooms: RoomNode[] = [];
  private corridors: CorridorNode[] = [];
  private currentRoomId = 0;
  private activeCombatRoomId: number | null = null;
  private roomCombatActive = false;
  private roomWave = 0;
  private roomWaveTotal = COMBAT_WAVES;
  private previousRoomBossId?: string;
  private inCorridor = false;
  private keys = new Set<string>();
  private pressedKeys = new Set<string>();
  private pointer = { x: 0, y: 0, down: false };
  private touchMove = { x: 0, y: 0, active: false };
  private touchShoot = false;
  private touchActions = new Set<InputAction>();
  private readonly touchLayout = window.matchMedia('(hover: none) and (pointer: coarse)');
  private ultimateCooldown = 0;
  private energy = 0;
  private ultimateShield = 0;
  private stealth = 0;
  private ultimateRoom = -1;
  private tripleDash = 0;
  private stunUntil = new Map<number, number>();
  private divineAuthority: {
    x: number; y: number; started: number; roomId: number; damage: number; released: boolean; suspended: Set<number>;
  } | null = null;
  private mythicImpacts = new Map<MythicPower, number>();
  private dragonWeapons = new Set<string>();
  private dragonTrailUntil = 0;
  private nextDragonEmber = 0;
  private voidWeapons = new Set<string>();
  private hunterWeapons = new Set<string>();
  private hunterMarks = new Map<number, number>();
  private berserkerWeapons = new Set<string>();
  private arcaneWeapons = new Set<string>();
  private colossusWeapons = new Set<string>();
  private collectedLegacyRelics = new Set<string>();
  private defeatedResonanceBosses = new Set<string>();
  private ownedPetIds = new Set<string>();
  private ancestralResonance: AncestralResonance | undefined;
  private ancestralBurst: { x: number; y: number; start: number; radius: number } | null = null;
  private colossusShieldCooldown = 0;
  private colossusGuardCooldown = 0;
  private berserkerRoomCarry = false;
  private berserkerFrenzyUntil = 0;
  private ancestralFuryUntil = 0;
  private ancestralEchoes: { remaining: number; expires: number } | null = null;
  private ancestralRampart: { expires: number; counterReady: boolean } | null = null;
  private colossusCounter: { x: number; y: number; start: number; radius: number } | null = null;
  private voidRift: VoidRift | null = null;
  private voidDashRift: VoidRift | null = null;
  private voidWave: { x: number; y: number; time: number } | null = null;

  private ultimateEnergyCost() {
    if (this.characterId === 'patriarca') return 0;
    return this.arcaneWeapons.size >= 2 ? ARCANE_ULTIMATE_ENERGY_COST : DEFAULT_ULTIMATE_ENERGY_COST;
  }

  private arcaneEffectDurationMult() {
    return this.arcaneWeapons.size >= 4 ? ARCANE_EFFECT_DURATION_MULT : 1;
  }

  private ultimatePositionBlock(): GameStats['ultimatePositionBlock'] {
    if (this.player.isDashing) return 'dash';
    if (this.inCorridor || this.isPlayerInCorridor()) return 'corridor';
  }

  private activateUltimate() {
    const p = this.player;
    if (this.ultimateCooldown > 0 || this.ultimatePositionBlock()) return;
    const id = this.characterId;
    const energyCost = this.ultimateEnergyCost();
    if (this.energy < energyCost) return;
    if (id === 'patriarca') this.energy = getCharacter(id).energy;
    else this.energy -= energyCost;
    this.ultimateCooldown = 60;
    const extended = this.berserkerWeapons.size >= 4;
    const arcaneDuration = this.arcaneEffectDurationMult();
    const durationMult = (extended ? BERSERKER_ULTIMATE_DURATION_MULT : 1) * arcaneDuration;
    const charges = extended ? 4 : 3;
    if (extended && (id === 'ziryab' || id === 'alhambra' || id === 'patriarca')) {
      this.berserkerFrenzyUntil = this.worldTime + BERSERKER_FRENZY_DURATION * arcaneDuration;
    }
    switch (id) {
      case 'bronce': case 'tariq': this.ultimateShield = charges; break;
      case 'rayo': case 'hechicera_lola':
        this.ultimateRoom = this.currentRoomId;
        this.berserkerRoomCarry = extended;
        break;
      case 'bailaor_furia': this.tripleDash = charges; break;
      case 'sombra': this.stealth = 5 * durationMult; break;
      case 'benghazi': for (const e of this.enemies) if (!e.dead && Math.hypot(e.x-p.x,e.y-p.y)<=220) this.stunUntil.set(e.id,this.worldTime+5 * durationMult); break;
      case 'ziryab': p.hp = Math.min(p.maxHp,p.hp+p.maxHp*0.25); break;
      case 'alhambra': for (const e of this.enemies) if (!e.dead && !(e.phaseInvuln && e.phaseInvuln>0) && Math.hypot(e.x-p.x,e.y-p.y)<=180) { e.hp *= 0.5; e.hitFlash=0.15; } break;
      case KRONOS_ID: this.beginDivineAuthority(); break;
    }
    this.burst(p.x, p.y, extended ? BERSERKER_COLOR : p.color, 24);
    this.markHunterTargets(durationMult);
    const colossus = this.ancestralResonance?.evolution.colossus;
    if (colossus) {
      this.ancestralRampart = { expires: this.worldTime + colossus.seconds, counterReady: true };
      this.burstJuice(p.x, p.y, COLOSSUS_COLOR, 18, 1.2, .15);
    }
    const arcane = this.ancestralResonance?.evolution.arcane;
    if (arcane) {
      this.ancestralEchoes = { remaining: arcane.charges, expires: this.worldTime + arcane.seconds };
      this.burstJuice(p.x, p.y, ARCANE_COLOR, 18, 1.2, .2);
    }
    const fury = this.ancestralResonance?.evolution.berserker;
    if (fury) {
      this.ancestralFuryUntil = this.worldTime + fury.seconds * arcaneDuration;
      this.burstJuice(p.x, p.y, '#ff9871', 18, 1.3, .15);
    }
    if (this.dragonWeapons.size >= 4) {
      const evolution = this.ancestralResonance?.evolution.dragon;
      this.dragonTrailUntil = this.worldTime + (evolution?.trailSeconds ?? 3) * durationMult;
      this.nextDragonEmber = this.worldTime;
      if (evolution) this.ancestralBurst = { x: p.x, y: p.y, start: this.worldTime, radius: evolution.blastRadius };
      this.explodeAt(p.x, p.y, evolution?.blastRadius ?? 75, (evolution?.blastDamage ?? 20) * this.attackDamageMult(),
        evolution ? '#ffcb78' : DRAGON_COLOR, true);
    }
    if (this.voidWeapons.size >= 4) {
      const evolution = this.ancestralResonance?.evolution.void?.ultimate;
      const room = evolution ? this.rooms.find(room => rectsOverlapPoint(room.bounds, p.x, p.y)) : undefined;
      const walkables = room ? [room.bounds] : this.getAccessibleWalkables();
      const { x, y } = clampToWalkable(p.x + p.facingX * 42, p.y + p.facingY * 42, 14, walkables);
      this.voidRift = this.openVoidRift(x, y, evolution ?? {
        seconds: 2.3, radius: 70, damage: 11, interval: .75, pullSpeed: 0,
      }, durationMult);
    }
  }
  private markHunterTargets(durationMult: number) {
    const effect = this.ancestralResonance?.evolution.hunter;
    if (!effect) return;

    this.hunterMarks.clear();
    const { x, y } = this.player;
    const room = this.rooms.find(room => rectsOverlapPoint(room.bounds, x, y));
    if (!room) return;
    const targets = this.enemies
      .filter(enemy => !enemy.dead && enemy.hp > 0 && (enemy.phaseInvuln ?? 0) <= 0 &&
        rectsOverlapPoint(room.bounds, enemy.x, enemy.y))
      .map(enemy => ({ enemy, distance: Math.hypot(enemy.x - x, enemy.y - y) }))
      .filter(target => target.distance <= effect.markRadius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, effect.targetCount);
    const expires = this.worldTime + effect.markSeconds * durationMult;
    for (const { enemy } of targets) {
      this.hunterMarks.set(enemy.id, expires);
      this.burst(enemy.x, enemy.y, HUNTER_COLOR, 5);
    }
  }

  private daggerStrike() {
    const p=this.player;
    const e=this.findNearestEnemy(p.x,p.y,65);
    if (!e || e.dead || (e.phaseInvuln && e.phaseInvuln>0)) return;
    e.hp -= getBaseWeapon('cutter').damage * this.attackDamageMult();
    e.hitFlash=0.15;
    if(e.hp<=0) this.killEnemy(e);
  }

  private score = 0;
  private kills = 0;
  private combo = 0;
  private comboTimer = 0;
  private wave = 0;
  private enemiesToSpawn: EnemyDef[] = [];
  private spawnTimer = 0;
  private ended: 'victory' | 'defeat' | null = null;
  private goldEarned = 0;
  /** Oro ganado acumulado en la partida (no baja al gastar en mercaderes). Es el que se premia al acabar. */
  private goldGross = 0;
  private goldCycleBaseline = 0;
  private victoryGoldBonus = 0;
  private mapNumber = 1;
  private cycle = 1;
  /** Puntuación ya multiplicada por Ascensión/Endless en finales anteriores (el multiplicador solo afecta a lo ganado después). */
  private scoreMultBaseline = 0;
  private runSeed = 0;
  private runOrigin: RunOrigin = 'public';
  private portal: PortalEntity | null = null;
  private secretGate: SecretGate | null = null;
  private minuteGate: SecretGate | null = null;
  private gardenGate: SecretGate | null = null;
  private forgeGate: SecretGate | null = null;
  private forgeLegacy?: WeaponLegacyKind;
  private forgeVisited = false;
  private echoGate: SecretGate | null = null;
  private echoFamily?: RelicFamily;
  private echoVisited = false;
  private echoRelics = new Map<RelicFamily, Set<string>>();
  private sunkenGate: SecretGate | null = null;
  private abyssGate: SecretGate | null = null;
  private abyssVisit = false;
  private abyssRevealed = false;
  private kronosEntrance: { x: number; y: number; start: number } | null = null;
  private lastAbyssNotableWeapon: string | null = null;
  private audienceComplete = false;
  private cleanMapStreak = 0;
  private damageAtMapStart = 0;
  private gardenSequence: GardenSeal[] = [];
  private gardenReadClues = new Set<number>();
  private gardenFailedUntil = 0;
  private gardenCompleted = false;
  private secretQuakeUntil = 0;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private minuteVisited = false;
  private archiveVisited = false;
  private chestsOpenedThisRun = 0;
  private secretSunDefeated = false;
  private pendingItemPickup: { pk: PickupEntity } | null = null;
  private pendingPickupChoice = false;
  private equippedPetId: string | null = null;
  private pet: { x: number; y: number; trail: { x: number; y: number }[]; timers: Record<string, number> } | null = null;
  private lootMemory = new LootMemory();
  private currentBiome!: BiomeDef;
  private biomeParticles: Array<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number }> = [];
  private enemyDirector = new EnemyDirector();
  private eventDirector = new EventDirector();
  private runDirector = new RunDirector();
  private ascensionLevel = 0;
  private assistMode = false;
  private characterId = 'tariq';
  private pendingSkills: SkillChoice[] | null = null;
  private acquiredSkills: SkillDef[] = [];
  private onStatsCbs = new Set<(s: GameStats) => void>();
  private onLevelUpCbs = new Set<(choices: SkillChoice[]) => void>();
  private onEndCbs = new Set<(result: 'victory' | 'defeat', stats: GameStats, snapshot: RunSnapshot) => void>();
  private onWeaponDiscoverCbs = new Set<(id: string) => void>();
  private onRelicDiscoverCbs = new Set<(id: string) => void>();
  private onPetRescueCbs = new Set<(id: string) => void>();
  private onMonumentReadCbs = new Set<(monument: Monument, comment?: string) => void>();
  private onAbyssCbs = new Set<(phase: 'available' | 'entered' | 'audience' | 'return') => void>();
  private onGardenMessageCbs = new Set<(message: { title: string; text: string }) => void>();
  private readMonuments = new Set<string>();
  private onKillCbs = new Set<(id: string, characterId: string) => void>();
  private upgrades: PermanentUpgrades = { permHpLevel: 0, permDamageLevel: 0 };
  private worldTime = 0;
  private playedSeconds = 0;
  private legacySeconds: Partial<Record<WeaponLegacyKind, number>> = {};
  private activeLegacyWeaponId: string | null = null;
  private activeWeaponLegacy?: WeaponLegacyKind;
  private firedLegacy: WeaponLegacyKind | false | null = null;
  private finalBossWithCompleteBuild = false;
  private damageTakenTotal = 0;
  private healsUsed = 0;
  private bossesDefeated = 0;
  private nearestWeapon: PickupEntity | null = null;
  private closestPickup: PickupEntity | null = null;
  private stackedPickupCount = 0;
  private lootVacuum = false;
  private nearestChest: ChestEntity | null = null;
  private closestChestWins = false;
  /** Disparos de ráfaga pendientes (burstCount > 1): se lanzan con retardo real. */
  private pendingVolleys: Array<{ delay: number; angle: number; spread: number; weaponId: string }> = [];
  private dashDirX = 1;
  private dashDirY = 0;
  private lastStatsPush = 0;
  private eventEntities: InteractiveEventEntity[] = [];
  private nearestEvent: InteractiveEventEntity | null = null;
  private currentEvent: EventInstance | null = null;
  private challengeFailed = false;
  private challengeTimer = 0;
  private onEventInteractCbs = new Set<(instance: EventInstance, callback: (idx: number | null) => void) => void>();
  private onItemPickupCbs = new Set<(item: ItemPickupData, equipped: BuildItemEntry[], callback: (slot: EquipSlot | null) => void) => void>();
  private onPickupChoiceCbs = new Set<(items: NearbyPickupEntry[], callback: (pickupId: number | null) => void) => void>();
  private disposed = false;
  private bindings: KeyBindings = { ...DEFAULT_BINDINGS };
  private worldW = 0;
  private worldH = 0;
  private visWeaponId = '';
  private visWeaponBase = '';
  private pickupSlotCache = new WeakMap<PickupEntity, string>();
  private pickupWeaponCache = new WeakMap<PickupEntity, string>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No 2d context');
    this.ctx = ctx;
    this.bindInput();
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  private resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.canvas.style.width = `${window.innerWidth}px`;
    this.canvas.style.height = `${window.innerHeight}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private bindInput() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('pointerup', this.onWindowPointerUp);
    window.addEventListener('pointercancel', this.onWindowPointerUp);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest('input, select, textarea, [contenteditable="true"]')) return;
    this.keys.add(e.code);
    // Las repeticiones automáticas del teclado no cuentan como nuevas pulsaciones (E, dash...).
    if (!e.repeat) this.pressedKeys.add(e.code);
    if (this.running && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };
  /** Al perder el foco no llegan los keyup: se sueltan todas las teclas para que no queden "pegadas". */
  private onBlur = () => {
    this.keys.clear();
    this.pressedKeys.clear();
    this.pointer.down = false;
    this.clearTouchInput();
  };
  private onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    this.pointer.down = true;
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (e.button === 0) {
      this.keys.add('Mouse0');
      this.pressedKeys.add('Mouse0');
    }
  };
  private onPointerUp = (e?: PointerEvent) => {
    if (e?.pointerType === 'touch') return;
    if (!e || (e.buttons ?? 0) === 0) this.pointer.down = false;
    if (!e || e.button === 0) this.keys.delete('Mouse0');
  };
  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
  };
  private onWindowPointerUp = (e: PointerEvent) => this.onPointerUp(e);

  private getElementSynergyMult(element: string): number {
    let mult = 1;
    const setCounts = new Map<string, number>();
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) setCounts.set(eq.setId, (setCounts.get(eq.setId) ?? 0) + 1);
    }
    for (const [setId, count] of setCounts) {
      if (count < 2) continue;
      const def = getSetBonusDef(setId);
      if (def?.synergy?.element === element) {
        mult *= 1 + 0.25 * Math.min(3, count - 1);
      }
    }
    const petDef = this.getEquippedPetDef();
    if (petDef) {
      for (const eff of petDef.effects) {
        if (eff.key === element || eff.synergyTags?.includes(element)) {
          mult *= 1.2;
          break;
        }
      }
    }
    return Math.min(2.5, mult);
  }

  setTouchMove(x: number, y: number, active: boolean) { this.touchMove = { x, y, active }; }
  setTouchShoot(v: boolean) { this.touchShoot = v; }
  pressTouchAction(action: 'dash' | 'interact' | 'ultimate' | 'swapWeapon') {
    if (touchDiagnosticsEnabled) {
      traceTouch('entrada', { action, queued: this.running, moving: this.touchMove.active, shooting: this.touchShoot });
    }
    if (this.running) this.touchActions.add(action);
  }
  private clearTouchInput() {
    this.setTouchMove(0, 0, false);
    this.setTouchShoot(false);
    this.touchActions.clear();
  }
  setBindings(bindings: KeyBindings) { this.bindings = { ...bindings }; }
  getBindings(): KeyBindings { return { ...this.bindings }; }

  onStats(cb: (s: GameStats) => void) {
    this.onStatsCbs.add(cb);
    return () => this.onStatsCbs.delete(cb);
  }
  onLevelUp(cb: (choices: SkillChoice[]) => void) {
    this.onLevelUpCbs.add(cb);
    return () => this.onLevelUpCbs.delete(cb);
  }
  onEnd(cb: (result: 'victory' | 'defeat', stats: GameStats, snapshot: RunSnapshot) => void) {
    this.onEndCbs.add(cb);
    return () => this.onEndCbs.delete(cb);
  }
  onWeaponDiscover(cb: (id: string) => void) {
    this.onWeaponDiscoverCbs.add(cb);
    return () => this.onWeaponDiscoverCbs.delete(cb);
  }
  onRelicDiscover(cb: (id: string) => void) {
    this.onRelicDiscoverCbs.add(cb);
    return () => this.onRelicDiscoverCbs.delete(cb);
  }

  onPetRescue(cb: (id: string) => void) {
    this.onPetRescueCbs.add(cb);
    return () => this.onPetRescueCbs.delete(cb);
  }

  onMonumentRead(cb: (monument: Monument, comment?: string) => void) {
    this.onMonumentReadCbs.add(cb);
    return () => this.onMonumentReadCbs.delete(cb);
  }

  onAbyss(cb: (phase: 'available' | 'entered' | 'audience' | 'return') => void) {
    this.onAbyssCbs.add(cb);
    return () => this.onAbyssCbs.delete(cb);
  }

  onGardenMessage(cb: (message: { title: string; text: string }) => void) {
    this.onGardenMessageCbs.add(cb);
    return () => this.onGardenMessageCbs.delete(cb);
  }
  onKillRecord(cb: (id: string, characterId: string) => void) {
    this.onKillCbs.add(cb);
    return () => this.onKillCbs.delete(cb);
  }
  onItemPickup(cb: (item: ItemPickupData, equipped: BuildItemEntry[], callback: (slot: EquipSlot | null) => void) => void) {
    this.onItemPickupCbs.add(cb);
    return () => this.onItemPickupCbs.delete(cb);
  }
  onPickupChoice(cb: (items: NearbyPickupEntry[], callback: (pickupId: number | null) => void) => void) {
    this.onPickupChoiceCbs.add(cb);
    return () => this.onPickupChoiceCbs.delete(cb);
  }
  onEventInteract(cb: (instance: EventInstance, callback: (idx: number | null) => void) => void) {
    this.onEventInteractCbs.add(cb);
    return () => this.onEventInteractCbs.delete(cb);
  }

  start(
    characterId: string,
    upgrades: PermanentUpgrades,
    bindings?: KeyBindings,
    petId?: string | null,
    seed?: number | string,
    ascensionLevel = 0,
    assistMode = false,
    ownedPetIds: readonly string[] = [],
    readMonuments: readonly string[] = [],
    abyssProgress: AbyssProgress = 'unseen',
    debugTools = false,
  ) {
    this.characterId = characterId === KRONOS_ID && abyssProgress !== 'revealed' ? CHARACTERS[0].id : characterId;
    this.upgrades = upgrades;
    this.assistMode = assistMode;
    if (bindings) this.bindings = { ...bindings };
    this.equippedPetId = petId ?? null;
    this.ownedPetIds = new Set(ownedPetIds);
    this.readMonuments = new Set(readMonuments);
    if (this.equippedPetId) this.ownedPetIds.add(this.equippedPetId);
    this.ascensionLevel = ascensionLevel;
    this.runOrigin = debugTools ? 'debug' : seed === undefined ? 'public' : 'manual-seed';
    this.runSeed = runRandom.setSeed(seed ?? createRunSeed());
    this.resetRun();
    this.abyssRevealed = abyssProgress === 'revealed';
    audio.resume();
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
    this.pushStats();
  }

  pause() {
    this.running = false;
    this.clearTouchInput();
    if (this.player) this.pushStats();
  }

  resume() {
    if (this.ended || this.pendingSkills || this.pendingItemPickup || this.pendingPickupChoice) return;
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    this.pressedKeys.clear();
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  togglePause() {
    if (this.running) this.pause();
    else this.resume();
  }

  isRunning() { return this.running; }
  hasPendingSkillChoice(): boolean { return this.pendingSkills !== null; }
  getRunSeed(): number { return this.runSeed; }
  canSaveRunProgress(): boolean { return this.runOrigin === 'public'; }

  applySkill(skillId: string) {
    const skill = SKILLS.find((s) => s.id === skillId);
    if (!skill) return;
    this.acquiredSkills.push(skill);
    const grantsMaxHp = skill.mods.some((m) => m.stat === 'maxHp');
    this.recalcStats();
    if (grantsMaxHp) this.player.hp = this.player.maxHp;
    this.pendingSkills = null;
    this.resume();
    this.pushStats();
  }

  getStats(): GameStats {
    if (!this.player) {
      return {
        hp: 0, maxHp: 1, shield: 0, maxShield: 0, level: 1, xp: 0, xpToNext: 55, dashPct: 1,
        score: 0, wave: 0, kills: 0, combo: 0, multiplier: 1,
        weaponName: '', weaponColor: '#00f0ff', stackedPickupCount: 0,
        boss: null, weaponPrompt: null, itemPrompt: null, chestPrompt: null, portalPrompt: null,
        eventPrompt: null, activeChallenge: null,
        ended: null, goldEarned: 0,
        currentRoomLabel: '', roomsCleared: 0, roomsTotal: 0,
        mapNumber: 1, totalMaps: TOTAL_MAPS,
        biomeName: '', biomeIcon: '', biomeColor: '#00f0ff',
        minimap: null, build: null,
      };
    }
    const w = getWeapon(this.player.weaponId);
    const boss = this.enemies.find((e) => e.isBoss && !e.dead);
    const room = this.rooms.find((r) => r.id === this.currentRoomId);
    const showBossSequence = room?.kind === 'boss' && this.roomCombatActive && this.roomWaveTotal > 1;
    const cleared = this.rooms.filter((r) => r.status === 'cleared').length;
    const cp = this.closestPickup;
    const secretPortal = this.visibleSecretGate();
    const gardenSite = this.nearbyGardenSite();
    const worldPres = this.worldPresentation();
    return {
      hp: this.player.hp,
      inAbyss: !!this.abyssRoom(),
      maxHp: this.player.maxHp,
      shield: this.player.shield,
      maxShield: this.player.maxShield,
      level: this.player.level,
      xp: this.player.xp,
      xpToNext: this.player.xpToNext,
      ultimateCooldown: this.ultimateCooldown, ultimateEnergyCost: this.ultimateEnergyCost(),
      ultimatePositionBlock: this.ultimatePositionBlock(),
      energy: this.energy, maxEnergy: getCharacter(this.characterId).energy, ultimateShield: this.ultimateShield,
      dashPct: Math.min(1, 1 - this.player.dashCooldown / this.player.dashCooldownMax),
      score: this.score,
      wave: this.roomCombatActive ? this.roomWave : this.wave,
      kills: this.kills,
      combo: this.combo,
      multiplier: this.comboMultiplier(),
      weaponName: w.name,
      weaponColor: w.color,
      stackedPickupCount: this.stackedPickupCount,
      boss: boss ? (() => {
        const phases = getBossPhases(boss.defId);
        const idx = Math.max(0, (boss.currentPhase ?? 1) - 1);
        const name = showBossSequence ? getEnemy(boss.defId)?.name ?? boss.name : boss.name;
        return { name, hp: boss.hp, maxHp: boss.maxHp, phase: phases[idx]?.name };
      })() : null,
      bossSequence: showBossSequence ? {
        current: this.roomWave,
        total: this.roomWaveTotal,
        nextIn: this.roomWave > 1 && this.enemiesToSpawn[0]?.role === 'boss'
          ? Math.ceil(this.spawnTimer)
          : undefined,
      } : undefined,
      weaponPrompt: cp?.kind === 'weapon'
        ? { name: this.weaponPickupLabel(cp.weaponId), color: cp.color }
        : null,
      itemPrompt: cp?.kind === 'item'
        ? { name: getEquipment(cp.itemId ?? EQUIP_SLOTS[0]).name, color: cp.color }
        : null,
      chestPrompt: this.nearestChest && this.closestChestWins
        ? { name: this.nearestChest.name, color: this.nearestChest.color }
        : null,
      portalPrompt: gardenSite ? { kind: gardenSite.label }
        : this.nearbyGardenDiploma() ? { kind: 'Recoger el título' }
        : this.nearbyMonument() ? { kind: 'Leer inscripción' }
        : this.nearbyAbyssThrone() ? { kind: 'Hablar' }
        : secretPortal && Math.hypot(secretPortal.x - this.player.x, secretPortal.y - this.player.y) < 60 ? { kind: secretPortal.label }
        : this.portal?.active && Math.hypot(this.portal.x - this.player.x, this.portal.y - this.player.y) < 60
        ? { kind: this.portal.kind === 'descent' ? 'Descender' : 'Portal final' }
        : null,
      eventPrompt: this.nearestEvent?.active
        ? { name: this.nearestEvent.instance.name, color: this.nearestEvent.instance.color }
        : null,
      activeChallenge: this.currentEvent?.combatRules ? {
        desc: this.currentEvent.description,
        failed: this.challengeFailed,
        time: this.currentEvent.combatRules.timeLimit ? Math.ceil(this.challengeTimer) : undefined,
      } : null,
      ended: this.ended,
      goldEarned: this.goldEarned,
      goldGross: this.goldGross,
      victoryGoldBonus: this.victoryGoldBonus,
      currentRoomLabel: this.inCorridor
        ? 'Pasillo'
        : room?.label
          ? this.roomCombatActive && room.kind === 'combat'
            ? `${room.label} (${this.roomWave}/${this.roomWaveTotal})`
            : room.label
          : '',
      roomsCleared: cleared,
      roomsTotal: this.rooms.length,
      mapNumber: this.mapNumber,
      totalMaps: TOTAL_MAPS,
      cycle: this.cycle,
      biomeName: worldPres.name ?? this.currentBiome?.name ?? 'Distrito Neón',
      biomeIcon: worldPres.icon ?? this.currentBiome?.icon ?? '🏙️',
      biomeColor: this.currentBiome?.theme?.wallColor ?? '#00f0ff',
      worldEvent: this.runDirector.getWorldEvent(),
      minimap: this.buildMinimap(),
      build: this.getBuildStats(),
    };
  }

  private statLabelMap(): Record<string, string> {
    return {
      maxHp: 'HP', armor: 'Armadura', speed: 'Velocidad', critChance: 'Crítico',
      damageMult: 'Daño', fireRateMult: 'Cadencia', projectileSize: 'Tamaño proy.',
      pierce: 'Perforación', count: 'Proyectiles', countBonus: 'Proyectiles',
      bounce: 'Rebotes', lifesteal: 'Robo de vida', dashCooldown: 'CD Dash',
      shield: 'Escudo', explosionRadius: 'Radio explosión',
      spreadMult: 'Dispersión', gold_boost: 'Oro',
    };
  }

  private buildEquippedItemEntries(): BuildItemEntry[] {
    const entries: BuildItemEntry[] = [];
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      const lb = this.statLabelMap();
      entries.push({
        id: eq.id, name: eq.name, icon: eq.icon, description: eq.description,
        color: eq.color, rarity: eq.rarity, slot: eq.slot, setId: eq.setId,
        mods: eq.mods.map((m) => ({
          stat: m.stat, op: m.op, value: m.value,
          label: `${lb[m.stat] ?? m.stat} ${m.op === 'add' ? (m.value >= 0 ? '+' : '') + m.value : (m.value >= 0 ? '+' : '') + Math.round(m.value * 100) + '%'}`,
        })),
      });
    }
    return entries;
  }

  private buildActiveSets(): ActiveSetInfo[] {
    const counts = new Map<string, number>();
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) counts.set(eq.setId, (counts.get(eq.setId) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([setId, count]) => {
      const def = getSetBonusDef(setId);
      let synergyActive = false;
      let counterSynergyActive = false;
      if (count >= 2 && def?.synergy) {
        const w = getWeapon(this.player.weaponId);
        const syn = def.synergy;
        const tagMatch = syn.weaponTags?.some((t) => w.tags.includes(t)) ?? false;
        const affixMatch = syn.affixIds?.some((a) => w.affixId === a) ?? false;
        const elemMatch = syn.element ? w.element === syn.element : false;
        synergyActive = tagMatch || affixMatch || elemMatch;
      }
      if (count >= 2 && def?.counterSynergy) {
        const w = getWeapon(this.player.weaponId);
        const cs = def.counterSynergy;
        const tagMatch = cs.weaponTags?.some((t) => w.tags.includes(t)) ?? false;
        const affixMatch = cs.affixIds?.some((a) => w.affixId === a) ?? false;
        const elemMatch = cs.element ? w.element === cs.element : false;
        counterSynergyActive = tagMatch || affixMatch || elemMatch;
      }
      return {
        setId, name: def?.name ?? setId, color: def?.color ?? '#fff',
        equipped: count,
        bonuses: (def?.bonuses ?? []).map((b) => ({
          pieces: b.pieces, description: b.description,
          active: count >= b.pieces, special: b.special,
        })),
        synergyDescription: def?.synergy?.description,
        synergyActive,
        playstyle: def?.playstyle ?? '',
        strengths: def?.strengths ?? [],
        weaknesses: def?.weaknesses ?? [],
        counterSynergy: def?.counterSynergy,
        counterSynergyActive,
      };
    });
  }

  private getBuildStats() {
    const p = this.player;
    const w = getWeapon(p.weaponId);
    const reserve = p.reserveWeaponId ? getWeapon(p.reserveWeaponId) : null;
    const nw = this.nearestWeapon;
    return {
      name: p.name, color: p.color,
      hp: p.hp, maxHp: p.maxHp, shield: p.shield,
      speed: p.speed, armor: p.armor, critChance: p.critChance,
      critDamageMult: p.critDamageMult,
      damageMult: this.attackDamageMult(), speedMult: p.speedMult * (this.ancestralFury()?.speedMult ?? 1),
      pierceBonus: p.pierceBonus, countBonus: p.countBonus,
      lifesteal: p.lifesteal, fireRateMult: p.fireRateMult * (this.ancestralFury()?.fireRateMult ?? 1),
      projectileSizeBonus: p.projectileSizeBonus, bounceBonus: p.bounceBonus,
      explosionBonus: p.explosionBonus,
      level: p.level, xp: p.xp, xpToNext: p.xpToNext,
      weaponId: p.weaponId, weaponName: w.name, weaponColor: w.color,
      weaponRarity: w.quality,
      reserveWeaponName: reserve?.name ?? null,
      reserveWeaponBaseId: reserve?.baseId ?? null,
      canRestoreDivineHand: this.canRestoreDivineHand(),
      weaponAffixName: w.mythic?.name ?? w.affixName,
      weaponAffixColor: w.mythic ? w.color : w.affixColor,
      weaponAffixDescription: w.mythic?.description ?? w.affixDescription,
      weaponDamage: w.damage,
      weaponFireRate: w.fireRate, weaponCount: w.count,
      weaponPierce: w.pierce, weaponSpread: w.spread, weaponTags: w.tags,
      weaponBurst: w.burstCount, weaponBounce: w.bounceCount,
      weaponExplosion: w.explosionRadius, weaponLifetime: w.lifetime,
      weaponSizeMult: w.sizeMult,
      hasNearbyWeapon: !!nw,
      nearbyWeaponName: nw ? getWeapon(nw.weaponId ?? 'pulse_pistol').name : undefined,
      equippedItems: this.buildEquippedItemEntries(),
      maxItemSlots: EQUIP_SLOTS.length,
      activeSets: this.buildActiveSets(),
      dragonWeapons: [...this.dragonWeapons],
      voidWeapons: [...this.voidWeapons],
      hunterWeapons: [...this.hunterWeapons],
      berserkerWeapons: [...this.berserkerWeapons],
      arcaneWeapons: [...this.arcaneWeapons],
      colossusWeapons: [...this.colossusWeapons],
      colossusShieldCooldown: this.colossusWeapons.size >= 4 ? this.colossusShieldCooldown : null,
      colossusGuardCooldown: this.colossusWeapons.size >= 5 ? this.colossusGuardCooldown : null,
      berserkerRage: this.hasBerserkerLowHp() || this.worldTime < this.berserkerFrenzyUntil || !!this.ancestralFury(),
      legacyRelics: [...this.collectedLegacyRelics],
      collectedRelicIds: this.acquiredSkills.filter(skill => getRelic(skill.id) && !getLegacyRelic(skill.id)).map(skill => skill.id),
      ancestralResonanceId: this.ancestralResonance?.id ?? null,
      ancestralFuryRemaining: Math.max(0, this.ancestralFuryUntil - this.worldTime),
      ancestralArcaneEchoes: this.activeAncestralEchoes()?.remaining ?? 0,
      ancestralRampartRemaining: Math.max(0, (this.ancestralRampart?.expires ?? 0) - this.worldTime),
      resonanceBosses: [...this.defeatedResonanceBosses],
      resonanceOwnedPets: [...this.ownedPetIds],
      availableResonanceIds: this.availableResonances().map(resonance => resonance.id),
      upgrades: this.acquiredSkills.filter(skill => !this.collectedLegacyRelics.has(skill.id)).map(skill => skill.name),
    };
  }

  destroy() {
    this.disposed = true;
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('pointerup', this.onWindowPointerUp);
    window.removeEventListener('pointercancel', this.onWindowPointerUp);
  }

  private buildMinimap(): MinimapData {
    const gates = this.secretGates();
    const chambers = gates.flatMap(gate => gate.chamber ? [gate.chamber] : []);
    const revealedEntrances = new Set(gates.flatMap(gate => gate.revealedAt === undefined ? [] : [gate.origin.id]));
    const currentChamber = chambers.find(room => room.id === this.currentRoomId);
    return {
      rooms: this.rooms.filter(r => currentChamber ? r === currentChamber : !chambers.includes(r)).map((r) => ({
        id: r.id,
        kind: r.kind,
        bounds: r.bounds,
        status: r.status,
        discovered: r.discovered,
        label: r.label,
        pendingInscription: r.discovered && r.status === 'cleared' && !!r.monumentId && !this.readMonuments.has(r.monumentId),
        revealedSecretEntrance: r.discovered && revealedEntrances.has(r.id),
      })),
      corridors: (currentChamber ? [] : this.corridors).map((c) => {
        const a = this.rooms.find((r) => r.id === c.from);
        const b = this.rooms.find((r) => r.id === c.to);
        return {
          from: c.from,
          to: c.to,
          bounds: c.bounds,
          discovered: !!(a?.discovered || b?.discovered),
        };
      }),
      currentRoomId: this.currentRoomId,
      player: { x: this.player.x, y: this.player.y },
      biomeBg: this.currentBiome?.theme?.minimapBg,
      biomeRoomColor: this.currentBiome?.theme?.minimapRoomColor,
    };
  }

  private buildMapLayout() {
    const rng = this.seededRandom();
    const layout = this.alternateLayout();
    const roomWidth = layout?.w ?? ROOM_W;
    const roomHeight = layout?.h ?? ROOM_H;
    const total = MAP_ROOMS_MIN + Math.floor(rng() * (MAP_ROOMS_MAX - MAP_ROOMS_MIN + 1));

    const nodes: Array<{ id: number; kind: RoomKind; label: string }> = [];
    nodes.push({ id: 0, kind: 'start', label: layout?.entrance ?? 'Entrada' });
    for (let i = 1; i < total; i++) {
      nodes.push({ id: i, kind: 'combat', label: `Calle ${i}` });
    }

    const edges: Array<[number, number]> = [];
    const connected = new Set<number>([0]);

    const remaining = nodes.slice(1).map((n) => n.id);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }

    for (const id of remaining) {
      const candidates = Array.from(connected);
      const parent = candidates[Math.floor(rng() * candidates.length)];
      edges.push([parent, id]);
      connected.add(id);
    }
    const treeEdgeCount = edges.length;

    const treeDegree = new Map<number, number>();
    for (const [a, b] of edges) {
      treeDegree.set(a, (treeDegree.get(a) ?? 0) + 1);
      treeDegree.set(b, (treeDegree.get(b) ?? 0) + 1);
    }
    const treeAdj = new Map<number, number[]>();
    for (const [a, b] of edges) {
      if (!treeAdj.has(a)) treeAdj.set(a, []);
      if (!treeAdj.has(b)) treeAdj.set(b, []);
      treeAdj.get(a)!.push(b);
      treeAdj.get(b)!.push(a);
    }
    const dist = new Map<number, number>([[0, 0]]);
    const bfsQ = [0];
    while (bfsQ.length > 0) {
      const cur = bfsQ.shift()!;
      for (const nb of treeAdj.get(cur) ?? []) {
        if (!dist.has(nb)) {
          dist.set(nb, dist.get(cur)! + 1);
          bfsQ.push(nb);
        }
      }
    }
    let bossId = -1;
    let bossDist = -1;
    for (const [id, d] of dist) {
      if (id === 0) continue;
      const deg = treeDegree.get(id) ?? 0;
      const isLeaf = deg === 1;
      if (isLeaf && d > bossDist) { bossDist = d; bossId = id; }
    }
    if (bossId === -1) {
      for (const [id, d] of dist) {
        if (id !== 0 && d > bossDist) { bossDist = d; bossId = id; }
      }
    }
    if (bossId === -1) bossId = total - 1;

    for (const node of nodes) {
      if (node.id === 0) continue;
      if (node.id === bossId) {
        node.kind = 'boss';
        node.label = layout?.arena ?? 'Jefe';
        continue;
      }
      const roll = rng();
      if (layout) {
        node.kind = roll < .18 ? 'treasure' : 'combat';
        node.label = node.kind === 'treasure' ? layout.stash : `${layout.hall} ${node.id}`;
        continue;
      }
      if (roll < 0.15) {
        node.kind = 'treasure';
        node.label = `Botín ${String.fromCharCode(65 + node.id - 1)}`;
      } else if (roll < 0.23 && node.id > 2) {
        node.kind = 'portal';
        node.label = 'Sala vacía';
      } else {
        let evId: string | null = null;
        if (this.eventDirector.rollRoomIsEvent(this.mapNumber, rng)) {
          const buildTags = this.buildLootContext().weaponTags;
          evId = this.eventDirector.pickEvent(this.mapNumber, rng, this.runDirector, buildTags, this.currentBiome);
        }
        if (evId) {
          node.kind = 'event';
          (node as any).eventId = evId;
          node.label = '???';
        } else {
          node.kind = 'combat';
          node.label = `Calle ${node.id}`;
        }
      }
    }

    const combatCount = () => nodes.filter((n) => n.kind === 'combat').length;
    const convertible = nodes.filter((n) => n.kind === 'event');
    const target = Math.min(MIN_COMBAT_ROOMS, combatCount() + convertible.length);
    for (let i = convertible.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [convertible[i], convertible[j]] = [convertible[j], convertible[i]];
    }
    for (const node of convertible) {
      if (combatCount() >= target) break;
      node.kind = 'combat';
      node.label = `Calle ${node.id}`;
      // El evento descartado no debe contar para los límites por partida/mapa.
      this.eventDirector.cancelEvent((node as any).eventId);
      delete (node as any).eventId;
    }

    const extraEdges = Math.floor(total * (0.3 + rng() * 0.5));
    for (let e = 0; e < extraEdges; e++) {
      const a = Math.floor(rng() * total);
      const b = Math.floor(rng() * total);
      if (a === b) continue;
      if (a === bossId || b === bossId) continue;
      if (edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
      edges.push([a, b]);
    }

    this.rooms = [];
    this.corridors = [];
    const cellW = roomWidth + CORRIDOR_LEN;
    const cellH = roomHeight + CORRIDOR_LEN;
    const originX = 80;
    const originY = 80;

    const placed = new Map<number, { gx: number; gy: number }>();
    const occupied = new Set<string>();
    const key = (gx: number, gy: number) => `${gx},${gy}`;

    placed.set(0, { gx: 0, gy: 0 });
    occupied.add(key(0, 0));

    const queue = [0];
    const visited = new Set<number>([0]);
    const deltas = [[0, -1], [0, 1], [-1, 0], [1, 0]];

    while (queue.length > 0) {
      const current = queue.shift()!;
      const pos = placed.get(current)!;
      for (let ei = 0; ei < edges.length; ei++) {
        const [a, b] = edges[ei];
        const nb = a === current ? b : b === current ? a : -1;
        if (nb === -1 || visited.has(nb)) continue;
        if (ei >= treeEdgeCount) continue;
        visited.add(nb);
        let bestGx = pos.gx;
        let bestGy = pos.gy;
        let found = false;
        for (const [dx, dy] of deltas) {
          const ngx = pos.gx + dx;
          const ngy = pos.gy + dy;
          if (!occupied.has(key(ngx, ngy))) {
            bestGx = ngx;
            bestGy = ngy;
            found = true;
            break;
          }
        }
        if (!found) {
          for (let distance = 2; distance <= total && !found; distance++) {
            for (const [dx, dy] of deltas) {
              const ngx = pos.gx + dx * distance;
              const ngy = pos.gy + dy * distance;
              if (occupied.has(key(ngx, ngy))) continue;
              let pathClear = true;
              for (let step = 1; step < distance; step++) {
                if (occupied.has(key(pos.gx + dx * step, pos.gy + dy * step))) {
                  pathClear = false;
                  break;
                }
              }
              if (pathClear) {
                bestGx = ngx;
                bestGy = ngy;
                found = true;
                break;
              }
            }
          }
          if (!found && ei < treeEdgeCount) {
            outerRing: for (let r = 1; r <= total; r++) {
              for (let dx = -r; dx <= r; dx++) {
                for (let dy = -r; dy <= r; dy++) {
                  if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
                  const ngx = pos.gx + dx;
                  const ngy = pos.gy + dy;
                  if (!occupied.has(key(ngx, ngy))) {
                    bestGx = ngx;
                    bestGy = ngy;
                    found = true;
                    break outerRing;
                  }
                }
              }
            }
          }
        }
        if (!found && ei < treeEdgeCount) {
          console.warn(
            `[buildMapLayout] tree edge could not be placed: parent ${current} (${pos.gx},${pos.gy}) → nb ${nb}, all cardinal cells already occupied`,
          );
        }
        if (!found) {
          outer: for (let gy = 0; gy <= total * 2; gy++) {
            for (let gx = 0; gx <= total * 2; gx++) {
              if (!occupied.has(key(gx, gy))) {
                bestGx = gx;
                bestGy = gy;
                found = true;
                break outer;
              }
            }
          }
        }
        placed.set(nb, { gx: bestGx, gy: bestGy });
        occupied.add(key(bestGx, bestGy));
        queue.push(nb);
      }
    }

    const adjacency = new Map<number, number[]>();
    for (const [a, b] of edges) {
      if (!adjacency.has(a)) adjacency.set(a, []);
      if (!adjacency.has(b)) adjacency.set(b, []);
      adjacency.get(a)!.push(b);
      adjacency.get(b)!.push(a);
    }

    let minGx = Infinity, minGy = Infinity;
    for (const pos of placed.values()) {
      if (pos.gx < minGx) minGx = pos.gx;
      if (pos.gy < minGy) minGy = pos.gy;
    }
    if (!Number.isFinite(minGx)) { minGx = 0; minGy = 0; }

    for (const node of nodes) {
      const pos = placed.get(node.id) ?? { gx: 0, gy: 0 };
      const bounds: RoomBounds = {
        x: originX + (pos.gx - minGx) * cellW,
        y: originY + (pos.gy - minGy) * cellH,
        w: roomWidth, h: roomHeight,
      };
      this.rooms.push({
        id: node.id,
        kind: node.kind,
        bounds,
        status: node.id === 0 ? 'cleared' : 'locked',
        discovered: node.id === 0,
        connections: adjacency.get(node.id) ?? [],
        label: node.label,
        eventId: (node as any).eventId,
      });
    }

    let corridorId = 1000;
    for (let ei = 0; ei < edges.length; ei++) {
      const [aId, bId] = edges[ei];
      const isTreeEdge = ei < treeEdgeCount;
      const a = this.rooms.find((r) => r.id === aId);
      const b = this.rooms.find((r) => r.id === bId);

      const pa = placed.get(aId);
      const pb = placed.get(bId);
      if (!a || !b || !pa || !pb) {
        if (isTreeEdge) {
          console.warn(`[buildMapLayout] tree corridor skipped (missing placed cell): rooms ${aId} and ${bId} unreachable — map may be disconnected`);
        }
        continue;
      }

      let bounds: RoomBounds;
      const thick = CORRIDOR_THICK;
      if (pa.gx === pb.gx && pa.gy !== pb.gy) {
        const top = pa.gy < pb.gy ? a : b;
        const bottom = pa.gy < pb.gy ? b : a;
        bounds = {
          x: top.bounds.x + (roomWidth - thick) / 2,
          y: top.bounds.y + roomHeight,
          w: thick,
          h: bottom.bounds.y - (top.bounds.y + roomHeight),
        };
      } else if (pa.gy === pb.gy && pa.gx !== pb.gx) {
        const left = pa.gx < pb.gx ? a : b;
        const right = pa.gx < pb.gx ? b : a;
        bounds = {
          x: left.bounds.x + roomWidth,
          y: left.bounds.y + (roomHeight - thick) / 2,
          w: right.bounds.x - (left.bounds.x + roomWidth),
          h: thick,
        };
      } else {
        const elbowCells = [
          { gx: pa.gx, gy: pb.gy },
          { gx: pb.gx, gy: pa.gy },
        ];

        const buildElbow = (corner: { gx: number; gy: number }, wThick: number, respectOverlap: boolean): [RoomBounds, RoomBounds] | null => {
          const ex = originX + (corner.gx - minGx) * cellW;
          const ey = originY + (corner.gy - minGy) * cellH;
          const vx = ex + (roomWidth - wThick) / 2;
          const hy = ey + (roomHeight - wThick) / 2;

          const vRoom = corner.gx === pa.gx ? a : b;
          const hRoom = corner.gy === pa.gy ? a : b;

          const vTopEdge = Math.min(vRoom.bounds.y, hy);
          const vBottomEdge = Math.max(vRoom.bounds.y + roomHeight, hy + wThick);
          const v_bounds: RoomBounds = { x: vx, y: vTopEdge, w: wThick, h: vBottomEdge - vTopEdge };

          const hLeftEdge = Math.min(vx, hRoom.bounds.x);
          const hRightEdge = Math.max(vx + wThick, hRoom.bounds.x + roomWidth);
          const h_bounds: RoomBounds = { x: hLeftEdge, y: hy, w: hRightEdge - hLeftEdge, h: wThick };

          if (v_bounds.w <= 0 || v_bounds.h <= 0 || h_bounds.w <= 0 || h_bounds.h <= 0) return null;

          if (respectOverlap) {
            for (const room of this.rooms) {
              if (room.id === aId || room.id === bId) continue;
              if (rectsOverlap(v_bounds, room.bounds, 1) || rectsOverlap(h_bounds, room.bounds, 1)) {
                return null;
              }
            }
          }
          return [v_bounds, h_bounds];
        };

        let elbowBuilt = false;
        const thicknesses: number[] = [CORRIDOR_THICK];
        if (isTreeEdge) thicknesses.push(Math.max(40, CORRIDOR_THICK / 2));
        outerElbow: for (const wThick of thicknesses) {
          for (const corner of elbowCells) {
            const segs = buildElbow(corner, wThick, true);
            if (segs) {
              this.corridors.push({ id: corridorId++, from: aId, to: bId, bounds: segs[0] });
              this.corridors.push({ id: corridorId++, from: aId, to: bId, bounds: segs[1] });
              elbowBuilt = true;
              break outerElbow;
            }
          }
        }

        if (!elbowBuilt && isTreeEdge) {
          const segs = buildElbow(elbowCells[0], CORRIDOR_THICK, false);
          if (segs) {
            this.corridors.push({ id: corridorId++, from: aId, to: bId, bounds: segs[0] });
            this.corridors.push({ id: corridorId++, from: aId, to: bId, bounds: segs[1] });
            elbowBuilt = true;
          }
        }

        if (!elbowBuilt && isTreeEdge) {
          console.warn(`[buildMapLayout] tree corridor skipped (both elbow options blocked): rooms ${aId} and ${bId} unreachable — map may be disconnected`);
        }
        continue;
      }

      let blocked = false;
      for (const room of this.rooms) {
        if (room.id === aId || room.id === bId) continue;
        if (rectsOverlap(bounds, room.bounds, 1)) {
          blocked = true;
          break;
        }
      }
      if (blocked) {
        if (!isTreeEdge) continue;
        const halfThick = Math.max(40, CORRIDOR_THICK / 2);
        if (pa.gx === pb.gx && pa.gy !== pb.gy) {
          const top = pa.gy < pb.gy ? a : b;
          const bottom = pa.gy < pb.gy ? b : a;
          bounds = {
            x: top.bounds.x + (roomWidth - halfThick) / 2,
            y: top.bounds.y + roomHeight,
            w: halfThick,
            h: bottom.bounds.y - (top.bounds.y + roomHeight),
          };
        } else if (pa.gy === pb.gy && pa.gx !== pb.gx) {
          const left = pa.gx < pb.gx ? a : b;
          const right = pa.gx < pb.gx ? b : a;
          bounds = {
            x: left.bounds.x + roomWidth,
            y: left.bounds.y + (roomHeight - halfThick) / 2,
            w: right.bounds.x - (left.bounds.x + roomWidth),
            h: halfThick,
          };
        }
        let blockedByNarrow = false;
        for (const room of this.rooms) {
          if (room.id === aId || room.id === bId) continue;
          if (rectsOverlap(bounds, room.bounds, 1)) {
            blockedByNarrow = true;
            break;
          }
        }
        if (blockedByNarrow) {
          console.warn(`[buildMapLayout] tree corridor skipped (narrow still blocked): rooms ${aId} and ${bId} unreachable — map may be disconnected`);
          continue;
        }
      }

      this.corridors.push({ id: corridorId++, from: aId, to: bId, bounds });
    }

    let maxX = 0, maxY = 0;
    for (const r of this.rooms) {
      maxX = Math.max(maxX, r.bounds.x + r.bounds.w);
      maxY = Math.max(maxY, r.bounds.y + r.bounds.h);
    }
    this.worldW = maxX + 80;
    this.worldH = maxY + 80;

    const reachable = new Set<number>([0]);
    {
      const corridorAdj = new Map<number, number[]>();
      for (const c of this.corridors) {
        if (!corridorAdj.has(c.from)) corridorAdj.set(c.from, []);
        if (!corridorAdj.has(c.to)) corridorAdj.set(c.to, []);
        corridorAdj.get(c.from)!.push(c.to);
        corridorAdj.get(c.to)!.push(c.from);
      }
      const stack = [0];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        for (const nb of corridorAdj.get(cur) ?? []) {
          if (!reachable.has(nb)) {
            reachable.add(nb);
            stack.push(nb);
          }
        }
      }
      for (const r of this.rooms) {
        if (!reachable.has(r.id)) {
          console.warn(`[buildMapLayout] room ${r.id} is NOT reachable from start (id 0) — map may be disconnected`);
        }
      }

      const byPair = new Map<string, RoomBounds[]>();
      for (const c of this.corridors) {
        const k = `${Math.min(c.from, c.to)}-${Math.max(c.from, c.to)}`;
        if (!byPair.has(k)) byPair.set(k, []);
        byPair.get(k)!.push(c.bounds);
      }
      for (const [k, segs] of byPair) {
        if (segs.length !== 2) continue;
        const [s1, s2] = segs;
        const overlapX = Math.min(s1.x + s1.w, s2.x + s2.w) - Math.max(s1.x, s2.x);
        const overlapY = Math.min(s1.y + s1.h, s2.y + s2.h) - Math.max(s1.y, s2.y);
        if (overlapX <= 0 || overlapY <= 0) {
          console.warn(
            `[buildMapLayout] L-corridor for rooms ${k} has no real overlap ` +
            `(overlapX=${overlapX}, overlapY=${overlapY}); ` +
            `seg1=${JSON.stringify(s1)} seg2=${JSON.stringify(s2)}`,
          );
        }
      }
    }
    return reachable;
  }

  private seededRandom(stream: 'map' | 'event' = 'map'): () => number {
    return () => runRandom.next(stream);
  }

  private fullResetPlayer(charId: string) {
    const char = getCharacter(charId);
    this.energy = char.energy;
    this.ultimateCooldown = this.ultimateShield = this.stealth = this.tripleDash = 0;
    this.ultimateRoom = -1;
    this.stunUntil.clear();
    this.clearTouchInput();
    const hpBonus = this.upgrades.permHpLevel * 10;
    const dmgBonus = 1 + this.upgrades.permDamageLevel * 0.05;
    const startWeaponId = getBaseWeapon(char.startingWeapon).id;
    const legacy = getWeaponLegacyKind(startWeaponId);
    if (legacy) this.getLegacyWeapons(legacy).add(startWeaponId);
    this.player = {
      x: 0, y: 0,
      hp: char.stats.hp + hpBonus,
      maxHp: char.stats.hp + hpBonus,
      shield: 0,
      maxShield: 0,
      speed: char.stats.speed,
      armor: char.stats.armor,
      critChance: char.stats.critChance,
      facingX: 1, facingY: 0,
      isDashing: false, dashTime: 0, dashCooldown: 0, dashCooldownMax: 1.2,
      xp: 0, level: 1, xpToNext: 55,
      weaponId: startWeaponId,
      reserveWeaponId: null,
      fireCooldown: 0, invuln: 0,
      color: char.sprite.color, glow: char.sprite.glow, name: char.name,
      damageMult: dmgBonus,
      speedMult: 1, spreadMult: 1, goldMult: 1,
      pierceBonus: 0, countBonus: 0, lifesteal: 0,
      fireRateMult: 1, projectileSizeBonus: 0, bounceBonus: 0, explosionBonus: 0,
      equipment: { helm: null, chest: null, pants: null, boots: null },
      critDamageMult: 2,
      energyRegenBonus: 0,
      burnDpsMult: 1,
      poisonDpsMult: 1,
    };
    this.recalcStats();
    this.player.hp = this.player.maxHp;
    for (const cb of this.onWeaponDiscoverCbs) cb(startWeaponId);
  }

  private newMapLayout() {
    this.divineAuthority = null;
    this.ultimateRoom = -1;
    this.berserkerRoomCarry = false;
    this.berserkerFrenzyUntil = 0;
    this.ancestralFuryUntil = 0;
    this.ancestralEchoes = null;
    this.ancestralRampart = this.colossusCounter = null;
    this.dragonTrailUntil = this.nextDragonEmber = 0;
    this.ancestralBurst = null;
    this.hunterMarks.clear();
    this.voidRift = this.voidDashRift = this.voidWave = null;
    this.stunUntil.clear();
    // El mapa depende solo de (semilla, ciclo, nº de mapa): no de los eventos visitados antes.
    const world = this.alternateWorld();
    const layout = this.alternateLayout();
    const layoutSeed = world === 'lost_dimension' ? 'dimension' : world ?? 'layout';
    runRandom.reseed('map', `${layoutSeed}:${this.cycle}:${this.mapNumber}`);
    this.currentBiome = world === 'lost_dimension' ? dimensionBiome(this.mapNumber)
      : world === 'world_changed' ? changedWorldBiome(this.mapNumber)
        : pickBiomeForMap(this.mapNumber, TOTAL_MAPS, this.seededRandom());
    this.rooms = [];
    this.corridors = [];
    const reachable = this.buildMapLayout();
    if (!world) placeMemoryMonuments(this.rooms, this.mapNumber, this.readMonuments, reachable);
    this.secretGate = null;
    this.minuteGate = null;
    this.forgeGate = null;
    this.echoGate = null;
    const sunkenOrigin = world ? undefined : planSunkenPortal(this.rooms, this.cycle, this.mapNumber);
    this.sunkenGate = sunkenOrigin ? { kind: 'sunken', origin: sunkenOrigin } : null;
    this.abyssGate = null;
    this.gardenGate = !world && !this.gardenCompleted && this.cleanMapStreak >= GARDEN_MIN_CLEAN_MAPS
      ? { kind: 'garden', origin: this.rooms[0] } : null;
    this.gardenSequence = [];
    this.gardenReadClues.clear();
    this.gardenFailedUntil = 0;
    this.secretQuakeUntil = 0;
    this.damageAtMapStart = this.damageTakenTotal;
    if (world === 'world_changed' && this.mapNumber === TOTAL_MAPS) {
      const origin = this.rooms.find(room => room.kind === 'boss');
      if (origin) this.secretGate = { kind: 'lighthouse', origin };
    }
    const corruption = this.runDirector.getWorldEvent()?.mods.voidCorruption;
    if (corruption) {
      const { corrupted, origin } = planVoidCorruption(this.rooms, this.cycle, this.mapNumber, TOTAL_MAPS, corruption.portalChance);
      for (const room of corrupted) {
        room.voidVariant = 'corrupted';
        room.label = `Calle corrompida ${room.id}`;
      }
      if (origin) this.secretGate = { kind: 'void', origin };
    }
    this.initBiomeParticles();
    const start = this.rooms[0].bounds;
    this.player.x = start.x + start.w * 0.35;
    this.player.y = start.y + start.h / 2;

    this.projectiles = [];
    this.enemies = [];
    this.opposingRoster = this.characterId === KRONOS_ID ? CHARACTERS : getCharactersByFaction(
      getCharacter(this.characterId).faction === 'bando_moros' ? 'bando_gitanos' : 'bando_moros',
    );
    this.nextOpponent = 0;
    this.pickups = [];
    this.particles = [];
    this.kronosEntrance = null;
    this.chests = [];
    this.eventEntities = [];
    this.enemiesToSpawn = [];
    this.spawnTimer = 0;
    this.portal = null;
    this.camera = { x: this.player.x, y: this.player.y, shake: 0 };
    this.nearestWeapon = null;
    this.closestPickup = null;
    this.stackedPickupCount = 0;
    this.nearestChest = null;
    this.closestChestWins = false;
    this.nearestEvent = null;
    this.currentEvent = null;
    this.pendingItemPickup = null;
    this.pendingPickupChoice = false;
    this.challengeFailed = false;
    this.challengeTimer = 0;
    this.nextId = 1;
    this.worldTime = 0;
    this.currentRoomId = 0;
    this.roomCombatActive = false;
    this.roomWave = 0;
    this.roomWaveTotal = COMBAT_WAVES;
    this.inCorridor = false;

    this.initPet();
    this.spawnChest(layout?.chest ?? 'chest_street', start.x + start.w * 0.65, start.y + start.h / 2, 0);
    this.placeForgeGate(this.rooms[0]);
    this.placeEchoGate(this.rooms[0]);
  }

  private getEquippedPetDef(): PetDef | undefined {
    return this.equippedPetId ? getPet(this.equippedPetId) : undefined;
  }

  private buildSkillContext(): SkillContext {
    const w = getWeapon(this.player.weaponId);
    const setCounts = new Map<string, number>();
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) setCounts.set(eq.setId, (setCounts.get(eq.setId) ?? 0) + 1);
    }
    return {
      weaponTags: w.tags ?? [],
      weaponElement: w.element,
      equippedSetIds: Array.from(setCounts.keys()),
      acquiredIds: this.acquiredSkills.map((s) => s.id),
      mapNumber: this.effectiveMapNumber(),
    };
  }

  private buildLootContext(): BuildContext {
    const w = getWeapon(this.player.weaponId);
    const setCounts: Record<string, number> = {};
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) setCounts[eq.setId] = (setCounts[eq.setId] ?? 0) + 1;
    }
    return {
      mapNumber: this.effectiveMapNumber(),
      totalMaps: TOTAL_MAPS,
      weaponTags: w.tags ?? [],
      weaponElement: w.element,
      weaponAffixId: w.affixId,
      setCounts,
      petId: this.equippedPetId,
    };
  }

  private buildRunTelemetry(): RunTelemetry {
    const p = this.player;
    const w = getWeapon(p?.weaponId ?? '');
    const petDef = this.getEquippedPetDef();
    const snap = this.enemyDirector.getTelemetrySnapshot();
    const setCounts: Record<string, number> = {};
    if (p) {
      for (const slot of EQUIP_SLOTS) {
        const id = p.equipment[slot];
        if (!id) continue;
        const eq = getEquipment(id);
        if (eq.setId) setCounts[eq.setId] = (setCounts[eq.setId] ?? 0) + 1;
      }
    }
    return {
      mapNumber: this.effectiveMapNumber(),
      totalMaps: TOTAL_MAPS,
      roomsCleared: this.rooms.filter((r) => r.status === 'cleared').length,
      totalKills: this.kills,
      recentKills: snap.recentKills,
      damageTakenRecent: snap.recentDamageTaken,
      damageTakenTotal: this.damageTakenTotal,
      healsUsed: this.healsUsed,
      goldEarned: this.goldEarned,
      bossesDefeated: this.bossesDefeated,
      playerHpRatio: p && p.maxHp > 0 ? p.hp / p.maxHp : 1,
      playerShield: p?.shield ?? 0,
      playerLevel: p?.level ?? 1,
      weaponTags: w?.tags ?? [],
      weaponElement: w?.element,
      weaponAffixId: w?.affixId,
      equippedSets: Object.keys(setCounts),
      equippedPetId: this.equippedPetId,
      petElement: petDef?.effects.find((e) => e.key)?.key,
      ascensionLevel: this.ascensionLevel,
    };
  }

  private directedWeapon(tableId: string): GeneratedWeapon {
    const table = getLootTable(tableId);
    const ctx = this.buildLootContext();
    const { baseId, quality, affixId } = pickDirectedWeapon(table, ctx, this.lootMemory, this.runDirector, this.currentBiome);
    const gw = generateWeapon(baseId, quality, `gen_${this.cycle}_${this.mapNumber}_${this.nextId++}`, affixId);
    registerGenerated(gw);
    return gw;
  }

  private directedEquipment(tableId: string) {
    const table = getLootTable(tableId);
    const ctx = this.buildLootContext();
    const { baseId, quality } = pickDirectedEquipment(table, ctx, this.lootMemory, this.runDirector, this.currentBiome);
    return generateEquipment(baseId, quality, `eq_${this.nextId++}`);
  }

  private directedItem(tableId: string) {
    const table = getLootTable(tableId);
    const ctx = this.buildLootContext();
    const pending = !this.alternateWorld() && table.legacyRelicChance ? LEGACY_RELICS.filter(item =>
      this.getLegacyWeapons(item.legacy).size > 0 &&
      !this.collectedLegacyRelics.has(item.id) &&
      !this.pickups.some(pk => pk.kind === 'relic' && pk.itemId === item.id && pk.life > 0)
    ) : [];
    const { itemId } = pickDirectedItem(table, ctx, this.lootMemory, this.runDirector, pending);
    return getItem(itemId);
  }

  private initPet() {
    const def = this.getEquippedPetDef();
    if (!def) { this.pet = null; return; }
    this.pet = { x: this.player.x, y: this.player.y, trail: [], timers: {} };
    for (const eff of def.effects) this.pet.timers[eff.kind + (eff.key ?? '')] = 0;
  }

  private initBiomeParticles() {
    this.biomeParticles = [];
    const theme = this.currentBiome?.theme;
    if (!theme) return;
    const count = theme.particleDensity ?? 25;
    for (let i = 0; i < count; i++) {
      this.biomeParticles.push({
        x: runRandom.next('visual') * (this.worldW || 2000),
        y: runRandom.next('visual') * (this.worldH || 2000),
        vx: (runRandom.next('visual') - 0.5) * 18,
        vy: theme.particleType === 'embers'
          ? -25 - runRandom.next('visual') * 25
          : (runRandom.next('visual') - 0.5) * 20,
        size: theme.particleType === 'embers'
          ? 2 + runRandom.next('visual') * 3
          : 2 + runRandom.next('visual') * 2,
        alpha: 0.3 + runRandom.next('visual') * 0.5,
      });
    }
  }

  private updateBiomeParticles(dt: number) {
    const theme = this.currentBiome?.theme;
    if (!theme) return;
    const ww = this.worldW || 2000;
    const wh = this.worldH || 2000;
    for (const p of this.biomeParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (theme.particleType === 'embers' && p.y < 0) {
        p.y = wh;
        p.x = runRandom.next('visual') * ww;
      } else {
        if (p.x < 0) p.x = ww;
        if (p.x > ww) p.x = 0;
        if (p.y < 0) p.y = wh;
        if (p.y > wh) p.y = 0;
      }
    }
  }

  private resetRun() {
    this.abyssVisit = this.abyssRevealed = this.audienceComplete = false;
    this.lastAbyssNotableWeapon = null;
    this.mythicImpacts.clear();
    this.playedSeconds = 0;
    this.legacySeconds = {};
    this.activeLegacyWeaponId = null;
    this.activeWeaponLegacy = undefined;
    this.firedLegacy = null;
    this.finalBossWithCompleteBuild = false;
    this.secretSunDefeated = false;
    this.archiveVisited = false;
    this.minuteVisited = false;
    this.cleanMapStreak = 0;
    this.gardenCompleted = false;
    this.forgeLegacy = undefined;
    this.forgeVisited = false;
    this.echoFamily = undefined;
    this.echoVisited = false;
    this.echoRelics.clear();
    this.chestsOpenedThisRun = 0;
    this.mapNumber = 1;
    this.cycle = 1;
    this.scoreMultBaseline = 0;
    this.pendingVolleys = [];
    this.dragonWeapons.clear();
    this.voidWeapons.clear();
    this.hunterWeapons.clear();
    this.berserkerWeapons.clear();
    this.arcaneWeapons.clear();
    this.colossusWeapons.clear();
    this.collectedLegacyRelics.clear();
    this.defeatedResonanceBosses.clear();
    this.ancestralResonance = undefined;
    this.colossusShieldCooldown = this.colossusGuardCooldown = 0;
    this.runSeed = runRandom.getSeed();
    this.lootMemory.reset();
    this.enemyDirector.reset();
    this.eventDirector.resetRun();
    this.runDirector.resetRun();
    this.runDirector.setAscensionLevel(this.ascensionLevel);
    this.runDirector.setWorldEvent(pickWorldEvent(() => runRandom.next('worldEvent')));
    this.acquiredSkills = [];
    this.score = 0;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.wave = 0;
    this.ended = null;
    this.damageTakenTotal = 0;
    this.healsUsed = 0;
    this.bossesDefeated = 0;
    this.goldEarned = getAscensionLevel(this.ascensionLevel).startingGoldBonus;
    this.goldGross = this.goldEarned;
    this.goldCycleBaseline = this.goldGross;
    this.victoryGoldBonus = 0;
    this.pendingSkills = null;
    this.pendingItemPickup = null;
    this.pendingPickupChoice = false;
    this.fullResetPlayer(this.characterId);
    this.newMapLayout();
  }

  private effectiveMapNumber(): number {
    return this.mapNumber + (this.cycle - 1) * TOTAL_MAPS;
  }

  getCycle(): number {
    return this.cycle;
  }

  continueEndless() {
    if (this.ended !== 'victory') return;
    this.cycle += 1;
    this.mapNumber = 1;
    this.cleanMapStreak = 0;
    this.victoryGoldBonus = 0;
    this.ended = null;
    this.pendingItemPickup = null;
    this.pendingPickupChoice = false;
    this.eventDirector.onNextMap();
    this.runDirector.onNextMap();
    this.newMapLayout();
    this.recalcStats();
    this.running = true;
    this.last = performance.now();
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
    audio.resume();
    this.pushStats();
  }

  getEndlessModifierChoices() { return this.runDirector.getEndlessModifierChoices(); }
  getActiveEndlessModifiers() { return this.runDirector.getActiveEndlessModifiers(); }
  applyEndlessModifier(modId: string) { this.runDirector.applyEndlessModifier(modId); }

  abandonRun() {
    if (!this.player || this.ended) return;
    if (this.abyssVisit) {
      this.pause();
      return;
    }
    this.endRun('defeat', true);
  }

  private advanceToNextMap() {
    if (this.mapNumber >= TOTAL_MAPS) {
      this.endRun('victory');
      return;
    }
    this.cleanMapStreak = updateCleanMapStreak(this.cleanMapStreak, this.damageAtMapStart, this.damageTakenTotal);
    this.mapNumber += 1;
    this.score += 200 * this.effectiveMapNumber();
    this.pendingItemPickup = null;
    this.pendingPickupChoice = false;
    this.eventDirector.onNextMap();
    this.runDirector.onNextMap();
    this.newMapLayout();
    this.recalcStats();
    this.presentSkillChoice();
  }

  private presentSkillChoice() {
    const choices = pickSkillChoices(3, this.buildSkillContext());
    this.pendingSkills = choices;
    this.running = false;
    for (const cb of this.onLevelUpCbs) cb(choices);
  }

  private comboMultiplier() {
    return 1 + Math.min(4, Math.floor(this.combo / 5) * 0.25);
  }

  private tick = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const realDt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    if (!this.running) {
      // Las pulsaciones hechas en pausa o dentro de un modal no deben ejecutarse al reanudar.
      this.pressedKeys.clear();
      this.clearTouchInput();
      this.render();
      return;
    }
    this.acc += realDt;
    let steps = 0;
    this.beginDamageBatch();
    while (this.acc >= this.fixedDt && steps < 4) {
      if (!this.running || this.ended) break;
      this.update(this.fixedDt);
      this.acc -= this.fixedDt;
      steps++;
    }
    this.endDamageBatch();
    // Sin tope, el tiempo acumulado tras un lag largo aceleraría el juego al recuperarse.
    if (this.acc > this.fixedDt) this.acc = this.fixedDt;
    this.render();
    // React no necesita 60 actualizaciones por segundo: el HUD se refresca ~12 veces por segundo.
    if (now - this.lastStatsPush >= 80) {
      this.lastStatsPush = now;
      this.pushStats();
    }
  };

  private isDown(action: InputAction): boolean {
    const code = this.bindings[action];
    if (code === 'Mouse0') return this.pointer.down;
    return this.keys.has(code);
  }

  private isPressed(action: InputAction): boolean {
    const code = this.bindings[action];
    return this.pressedKeys.has(code) || this.touchActions.has(action);
  }

  private consumeEdges() {
    this.pressedKeys.clear();
    this.touchActions.clear();
  }

  private pollInput(): InputState {
    let mx = 0;
    let my = 0;
    if (this.isDown('moveUp')) my -= 1;
    if (this.isDown('moveDown')) my += 1;
    if (this.isDown('moveLeft')) mx -= 1;
    if (this.isDown('moveRight')) mx += 1;
    if (this.touchMove.active) {
      mx = this.touchMove.x;
      my = this.touchMove.y;
    }
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    const shoot = this.isDown('attack') || this.touchShoot;
    const interact = this.isPressed('interact');

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const worldX = this.pointer.x - viewW / 2 + this.camera.x;
    const worldY = this.pointer.y - viewH / 2 + this.camera.y;
    const hasAim = this.pointer.down;

    return {
      up: my < 0,
      down: my > 0,
      left: mx < 0,
      right: mx > 0,
      shoot,
      interact,
      aimX: worldX,
      aimY: worldY,
      hasAim,
      moveX: mx,
      moveY: my,
    };
  }

  private update(dt: number) {
    if (this.ended) return;
    this.worldTime += dt;
    this.ultimateCooldown = Math.max(0,this.ultimateCooldown-dt);
    this.colossusShieldCooldown = Math.max(0, this.colossusShieldCooldown - dt);
    this.colossusGuardCooldown = Math.max(0, this.colossusGuardCooldown - dt);
    this.stealth = Math.max(0,this.stealth-dt);
    const energyRegen = this.arcaneWeapons.size >= 3 ? ARCANE_ENERGY_REGEN : .25;
    const energyMult = this.runDirector.getWorldEvent()?.mods.energyRegen ?? 1;
    this.energy = Math.min(getCharacter(this.characterId).energy, this.energy + dt * (energyRegen + this.player.energyRegenBonus) * energyMult);
    const inAbyss = !!this.abyssRoom();
    if (!inAbyss && this.isPressed('ultimate')) {
      const before = touchDiagnosticsEnabled && this.touchActions.has('ultimate') ? {
        energy: this.energy,
        cost: this.ultimateEnergyCost(),
        cooldown: this.ultimateCooldown,
        positionBlock: this.ultimatePositionBlock(),
      } : undefined;
      this.activateUltimate();
      if (before) traceTouch('motor', { action: 'ultimate', ...before, accepted: this.ultimateCooldown > before.cooldown });
    }
    if (!inAbyss && this.isPressed('swapWeapon')) {
      const trace = touchDiagnosticsEnabled && this.touchActions.has('swapWeapon');
      const weapon = this.player.weaponId;
      const reserve = this.player.reserveWeaponId;
      this.swapWeapon();
      if (trace) traceTouch('motor', { action: 'swapWeapon', weapon, reserve, active: this.player.weaponId });
    }
    this.playedSeconds += dt;
    const weaponId = this.player.weaponId;
    if (weaponId !== this.activeLegacyWeaponId) {
      this.activeLegacyWeaponId = weaponId;
      this.activeWeaponLegacy = getWeaponLegacyKind(getWeapon(weaponId).baseId);
    }
    const legacy = this.activeWeaponLegacy;
    if (legacy) this.legacySeconds[legacy] = (this.legacySeconds[legacy] ?? 0) + dt;
    this.runDirector.update(this.buildRunTelemetry());
    const input = this.pollInput();
    if (inAbyss) input.shoot = false;
    this.enemyDirector.tick(dt);
    this.updatePlayer(dt, input);
    this.updateDivineAuthority();
    this.voidRift = this.updateVoidRift(this.voidRift, dt);
    this.voidDashRift = this.updateVoidRift(this.voidDashRift, dt);
    if (this.voidWave && this.worldTime - this.voidWave.time >= .4) this.voidWave = null;
    this.updatePendingVolleys(dt);
    this.updateProjectiles(dt);
    this.updateEnemies(dt);
    if (!inAbyss) this.updatePickups(dt);
    this.updateParticles(dt);
    this.updateBiomeParticles(dt);
    this.updateRoomFlow(dt);
    this.updatePet(dt);
    this.updateCamera(dt);
    this.handleCombat();
    this.revealNearbySecretGates();
    const interaction = touchDiagnosticsEnabled && this.touchActions.has('interact') ? {
      weapon: this.player.weaponId, chests: this.chestsOpenedThisRun, room: this.currentRoomId,
      map: this.mapNumber, running: this.running,
    } : undefined;
    this.handleInteractables(input);
    if (interaction) {
      traceTouch('motor', {
        action: 'interact',
        openedChest: interaction.chests !== this.chestsOpenedThisRun,
        pickedUpWeapon: interaction.weapon !== this.player.weaponId,
        changedRoom: interaction.room !== this.currentRoomId || interaction.map !== this.mapNumber,
        openedDialog: interaction.running && !this.running,
      });
    }
    this.consumeEdges();
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.camera.shake > 0) this.camera.shake = Math.max(0, this.camera.shake - dt * 8);
  }

  private updatePlayer(dt: number, input: InputState) {
    const p = this.player;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.fireCooldown > 0) p.fireCooldown -= dt * (this.ancestralFury()?.fireRateMult ?? 1);
    if (p.dashCooldown > 0 && !p.isDashing) p.dashCooldown -= dt;

    const dashJustPressed = this.isPressed('dash') || this.tripleDash > 0;
    if (dashJustPressed && (p.dashCooldown <= 0 || this.tripleDash > 0) && !p.isDashing) {
      p.isDashing = true;
      const moveLength = Math.hypot(input.moveX, input.moveY);
      const facingLength = Math.hypot(p.facingX, p.facingY) || 1;
      this.dashDirX = moveLength ? input.moveX / moveLength : p.facingX / facingLength;
      this.dashDirY = moveLength ? input.moveY / moveLength : p.facingY / facingLength;
      p.dashTime = 0.18;
      p.dashCooldown = p.dashCooldownMax;
      p.invuln = Math.max(p.invuln, 0.2);
      audio.play('dash');
      this.burst(p.x, p.y, p.color, 8);
      if (this.voidWeapons.size >= 5) {
        this.voidWave = { x: p.x, y: p.y, time: this.worldTime };
        this.damageEnemiesInRadius(p.x, p.y, 62, 14 * this.attackDamageMult());
        const evolution = this.ancestralResonance?.evolution.void?.dash;
        if (evolution) {
          const rift = this.openVoidRift(p.x, p.y, evolution);
          if (rift.bounds) this.voidDashRift = rift;
        }
      }
    }

    let speed = p.speed * p.speedMult * (this.ancestralFury()?.speedMult ?? 1);
    if (p.isDashing) {
      speed *= 3.2;
      p.dashTime -= dt;
      this.burst(p.x, p.y, p.color, 1);
      if (p.dashTime <= 0) {
        p.isDashing = false;
        if (this.tripleDash > 0) { this.tripleDash--; this.daggerStrike(); }
      }
    }

    let mx = input.moveX;
    let my = input.moveY;
    if (p.isDashing) {
      const length = Math.hypot(mx, my);
      mx = length ? mx / length : this.dashDirX;
      my = length ? my / length : this.dashDirY;
    }
    if (mx !== 0 || my !== 0) {
      const nx = p.x + mx * speed * dt;
      const ny = p.y + my * speed * dt;
      let pos = clampToWalkable(nx, ny, 14, this.getAccessibleWalkables());
      if (Math.hypot(pos.x - p.x, pos.y - p.y) < 0.01) {
        const onlyX = clampToWalkable(nx, p.y, 14, this.getAccessibleWalkables());
        const onlyY = clampToWalkable(p.x, ny, 14, this.getAccessibleWalkables());
        if (Math.abs(onlyX.x - p.x) > Math.abs(onlyY.y - p.y)) pos = onlyX;
        else pos = onlyY;
      }
      const monument = this.currentMonument();
      if (monument) pos = movePastMonument(p, pos, monumentFootprint(monument), 14);
      p.x = pos.x;
      p.y = pos.y;
      if (this.worldTime < this.dragonTrailUntil && this.worldTime >= this.nextDragonEmber) {
        this.nextDragonEmber = this.worldTime + .12;
        const x = p.x - mx * 16;
        const y = p.y - my * 16;
        spriteAtlas.spawnEffect('impact_fire', x, y, this.worldTime);
        if (this.ancestralResonance?.evolution.dragon) this.burst(x, y, '#ffcb78', 3);
      }
      if (!p.isDashing) {
        p.facingX = mx;
        p.facingY = my;
      }
    }

    let aimDx = p.facingX;
    let aimDy = p.facingY;
    if (input.hasAim) {
      aimDx = input.aimX - p.x;
      aimDy = input.aimY - p.y;
    } else if (input.shoot) {
      const nearest = this.findNearestEnemy(p.x, p.y, 500);
      if (nearest) {
        aimDx = nearest.x - p.x;
        aimDy = nearest.y - p.y;
      }
    }
    const al = Math.hypot(aimDx, aimDy) || 1;
    aimDx /= al;
    aimDy /= al;
    if (input.hasAim || input.shoot) {
      p.facingX = aimDx;
      p.facingY = aimDy;
    }

    if (input.shoot && p.fireCooldown <= 0) {
      this.fireWeapon(p, aimDx, aimDy);
    }

    this.syncCurrentRoom();
    this.updateCorridorState();
  }

  private isPointInCorridor(x: number, y: number): boolean {
    return !this.rooms.some(room => rectsOverlapPoint(room.bounds, x, y, -1)) &&
      this.corridors.some(corridor => rectsOverlapPoint(corridor.bounds, x, y));
  }

  private isPlayerInCorridor(): boolean {
    return this.isPointInCorridor(this.player.x, this.player.y);
  }

  private isConnectionOpen(a: RoomNode, b: RoomNode): boolean {
    return a.status !== 'active' && b.status !== 'active' && (a.status === 'cleared' || b.status === 'cleared');
  }

  private updateCorridorState() {
    this.inCorridor = this.isPlayerInCorridor();
    if (this.inCorridor) {
      this.player.invuln = Math.max(this.player.invuln, 0.15);
      this.projectiles = this.projectiles.filter((pr) => {
        if (pr.owner !== 'enemy') return true;
        return !this.isPointInCorridor(pr.x, pr.y);
      });
    }
  }

  private getAccessibleWalkables(): RoomBounds[] {
    const active = this.rooms.find(room => room.id === this.activeCombatRoomId && room.status === 'active');
    if (active && rectsOverlapPoint(active.bounds, this.player.x, this.player.y)) return [active.bounds];

    const result: RoomBounds[] = [];
    const pushUnique = (b: RoomBounds) => {
      if (!result.includes(b)) result.push(b);
    };

    for (const r of this.rooms) {
      if (r.status === 'cleared' || r.status === 'active' || r.id === this.currentRoomId) {
        pushUnique(r.bounds);
      }
    }

    for (const c of this.corridors) {
      const a = this.rooms.find((r) => r.id === c.from)!;
      const b = this.rooms.find((r) => r.id === c.to)!;
      if (this.isConnectionOpen(a, b)) {
        pushUnique(c.bounds);
        if (a.status === 'cleared') pushUnique(b.bounds);
        if (b.status === 'cleared') pushUnique(a.bounds);
      }
    }

    if (this.isPlayerInCorridor()) {
      for (const c of this.corridors) {
        if (rectsOverlapPoint(c.bounds, this.player.x, this.player.y)) pushUnique(c.bounds);
      }
    }

    pushUnique(this.rooms[0].bounds);
    return result;
  }

  private syncCurrentRoom() {
    const p = this.player;
    for (const r of this.rooms) {
      if (rectsOverlapPoint(r.bounds, p.x, p.y, -20)) {
        if (this.currentRoomId !== r.id) {
          this.ultimateRoom = -1;
          if (this.berserkerRoomCarry && r.status === 'locked' && (r.kind === 'combat' || r.kind === 'boss')) {
            this.ultimateRoom = r.id;
            this.berserkerRoomCarry = false;
          }
          this.currentRoomId = r.id;
          this.markKronosEntrance();
          r.discovered = true;
          if (this.petRevealBonus() > 0) {
            for (const nbId of r.connections) {
              const nb = this.rooms.find((rr) => rr.id === nbId);
              if (nb) nb.discovered = true;
            }
          }
          if (r.status === 'locked') {
            this.activateRoom(r);
          }
          this.placeArchiveGate(r);
          this.placeForgeGate(r);
          this.placeEchoGate(r);
        }
        return;
      }
    }
  }

  private activateRoom(room: RoomNode) {
    this.activeCombatRoomId = room.id;
    room.status = 'active';
    room.discovered = true;
    this.roomCombatActive = false;
    this.roomWave = 0;
    this.currentEvent = null;
    this.challengeFailed = false;
    this.challengeTimer = 0;
    room.activatedAt = this.worldTime;
    this.enemies = [];
    this.enemiesToSpawn = [];
    this.projectiles = this.projectiles.filter((pr) => pr.owner === 'player');

    if (room.kind === 'start') {
      room.status = 'cleared';
      return;
    }
    if (room.kind === 'treasure') {
      room.status = 'cleared';
      this.spawnChest(this.alternateLayout()?.chest ?? 'chest_armory', room.bounds.x + room.bounds.w / 2, room.bounds.y + room.bounds.h / 2, room.id);
      audio.play('wave_start');
      return;
    }
    if (room.kind === 'event') {
      const evId = room.eventId ?? (room as any).eventId;
      if (!evId) {
        this.roomCombatActive = true;
        this.roomWaveTotal = COMBAT_WAVES;
        this.roomWave = 0;
        this.wave = room.id;
        this.startNextWave(room);
        return;
      }
      const eventDef = EVENT_DEFS.find((e) => e.id === evId);
      if (!eventDef) {
        this.roomCombatActive = true;
        this.roomWaveTotal = COMBAT_WAVES;
        this.roomWave = 0;
        this.wave = room.id;
        this.startNextWave(room);
        return;
      }
      // Cada sala de evento genera su instancia de forma determinista, se visite en el orden que se visite.
      runRandom.reseed('event', `room:${this.cycle}:${this.mapNumber}:${room.id}`);
      const rng = this.seededRandom('event');
      const instance = this.eventDirector.generateInstance(
        evId,
        {
          mapNumber: this.mapNumber,
          characterId: this.characterId,
          merchantPriceMult: this.runDirector.getWorldEvent()?.mods.merchantPrices,
          directedWeapon: (t) => this.directedWeapon(t),
          directedEquipment: (t) => this.directedEquipment(t),
        },
        rng,
      );
      this.currentEvent = instance;

      if (instance.combatRules) {
        this.roomCombatActive = true;
        this.roomWaveTotal = instance.combatRules.waveCount;
        this.roomWave = 0;
        this.wave = room.id;
        this.challengeFailed = false;
        this.challengeTimer = instance.combatRules.timeLimit ?? 0;
        this.startNextWave(room);
      } else {
        room.status = 'cleared';
        this.eventEntities.push({
          id: this.nextId++,
          x: room.bounds.x + room.bounds.w / 2,
          y: room.bounds.y + room.bounds.h / 2,
          instance,
          active: true,
        });
        audio.play('wave_start');
      }
      return;
    }
    if (room.kind === 'portal') {
      room.status = 'cleared';
      return;
    }
    if (room.kind === 'boss') {
      this.roomCombatActive = true;
      this.roomWaveTotal = this.runDirector.getWorldEvent()?.mods.grandHunt ? 2 : 1;
      this.previousRoomBossId = undefined;
      this.wave = room.id;
      this.startNextWave(room);
      return;
    }
    this.roomCombatActive = true;
    this.roomWaveTotal = room.forgeLegacy ? 2 : room.archive || room.minuteTrial || room.echoFamily || room.sunkenVault || room.voidVariant === 'sanctum' ? 1 : COMBAT_WAVES;
    this.roomWave = 0;
    this.wave = room.id;
    this.startNextWave(room);
  }

  private startNextWave(room: RoomNode) {
    this.roomWave += 1;
    audio.play('wave_start');
    if (room.kind === 'boss') {
      if (this.roomWave > 1) {
        this.projectiles = this.projectiles.filter(projectile => projectile.owner !== 'enemy');
        this.lootVacuum = true;
      }
      this.queueBossEnemies(room);
    } else {
      this.queueCombatWave(room, this.roomWave);
    }
  }

  private buildDirectorContext(): DirectorContext {
    const p = this.player;
    const w = getWeapon(p.weaponId);
    const room = this.rooms.find((r) => r.id === this.currentRoomId);
    const snap = this.enemyDirector.getTelemetrySnapshot();
    const setCounts: Record<string, number> = {};
    for (const slot of EQUIP_SLOTS) {
      const id = p.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) setCounts[eq.setId] = (setCounts[eq.setId] ?? 0) + 1;
    }
    const roomTime = this.worldTime - (room?.activatedAt ?? this.worldTime);
    return {
      mapNumber: this.effectiveMapNumber(),
      roomId: this.currentRoomId,
      roomKind: room?.kind,
      totalRunTime: this.worldTime,
      roomTime,
      playerHpRatio: p.maxHp > 0 ? p.hp / p.maxHp : 1,
      playerShield: p.shield,
      playerLevel: p.level,
      playerWeaponId: p.weaponId,
      weaponRarity: w.quality,
      equippedSets: Object.keys(setCounts),
      equippedPetId: this.equippedPetId,
      totalKills: this.kills,
      recentKills: snap.recentKills,
      killRate: snap.recentKills,
      recentDamageTaken: snap.recentDamageTaken,
      nearDeathCount: snap.nearDeathCount,
      gold: this.goldEarned,
      chestsOpened: this.chests.filter((c) => c.opened).length,
      bossesDefeated: this.bossesDefeated,
      roomCleared: false,
    };
  }

  private queueBossEnemies(room: RoomNode) {
    const world = this.alternateWorld();
    const available = room.secretBoss ? [HOLLOW_SUN]
      : world === 'world_changed' ? [LIGHTKEEPER] : world === 'lost_dimension' ? [DIMENSION_WARDEN] : BOSSES;
    const bossPool = available.filter(boss => boss.id !== this.previousRoomBossId).map((b) => ({
      boss: b,
      weight: this.currentBiome?.bossWeights?.[b.id] ?? 1,
    }));
    const totalW = bossPool.reduce((s, x) => s + x.weight, 0);
    let r = runRandom.next('encounter') * totalW;
    let chosenBoss = bossPool[Math.min(2, Math.floor(room.id / 2)) % bossPool.length].boss;
    for (const item of bossPool) {
      r -= item.weight;
      if (r <= 0) { chosenBoss = item.boss; break; }
    }
    this.previousRoomBossId = chosenBoss.id;

    const ctx = this.buildDirectorContext();
    const adds = world === 'lost_dimension' ? this.enemyDirector.generateDimensionWave(ctx.mapNumber, 1, true)
      : world === 'world_changed' ? this.enemyDirector.generateChangedWave(ctx.mapNumber, 1, true)
        : this.enemyDirector.generateBossAdds(chosenBoss.id, ctx.mapNumber, this.currentBiome, this.runDirector);
    const intMult = this.runDirector.getAscensionState()?.enemyIntensityMult ?? 1;
    const list: EnemyDef[] = [
      {
        ...chosenBoss,
        // Misma escala por mapa/ciclo que el resto de enemigos (EnemyDirector.scaleEnemy).
        hp: Math.floor(chosenBoss.hp * (1 + room.id * 0.05) * (1 + (ctx.mapNumber - 1) * 0.12) * intMult),
        damage: Math.floor(chosenBoss.damage * (1 + (ctx.mapNumber - 1) * 0.08) * intMult),
      },
      ...adds,
    ];
    this.enemiesToSpawn = list;
    const intermission = this.runDirector.getWorldEvent()?.mods.grandHunt?.intermission;
    this.spawnTimer = this.roomWave > 1 ? intermission ?? 0.15 : 0.15;
  }

  private queueCombatWave(room: RoomNode, waveNum: number) {
    const ctx = this.buildDirectorContext();
    if (this.currentEvent?.combatRules?.isCursed) {
      ctx.mapNumber = Math.min(TOTAL_MAPS, ctx.mapNumber + 3);
    }
    ctx.roomTime = 0;
    const dt = this.fixedDt;
    const world = this.alternateWorld();
    if (room.sunkenVault) {
      this.enemiesToSpawn = this.enemyDirector.generateSunkenWave(ctx.mapNumber);
      this.spawnTimer = .2;
      return;
    }
    if (room.echoFamily) {
      this.enemiesToSpawn = this.enemyDirector.generateEchoWave(ctx.mapNumber, room.echoFamily);
      this.spawnTimer = .2;
      return;
    }
    if (room.minuteTrial || room.forgeLegacy) {
      this.enemiesToSpawn = room.forgeLegacy ? this.enemyDirector.generateForgeWave(ctx.mapNumber, room.forgeLegacy, waveNum)
        : this.enemyDirector.generateMinuteWave(ctx.mapNumber);
      this.spawnTimer = .2;
      return;
    }
    const list = room.archive ? this.enemyDirector.generateArchiveWave(ctx.mapNumber)
      : world === 'lost_dimension' ? this.enemyDirector.generateDimensionWave(ctx.mapNumber, waveNum)
        : world === 'world_changed' ? this.enemyDirector.generateChangedWave(ctx.mapNumber, waveNum)
          : room.voidVariant === 'sanctum' ? this.enemyDirector.generateVoidWave(ctx.mapNumber, true)
            : this.enemyDirector.generateWave(ctx, this.player, dt, this.runDirector, this.currentBiome);
    if (room.voidVariant === 'corrupted') {
      const index = list.findIndex(enemy => !enemy.champion);
      list.splice(index < 0 ? list.length : index, index < 0 ? 0 : 1, ...this.enemyDirector.generateVoidWave(ctx.mapNumber, false));
    }
    this.enemiesToSpawn = list;
    this.spawnTimer = 0.2;
  }

  private updateRoomFlow(dt: number) {
    if (this.inCorridor) return;

    if (this.enemiesToSpawn.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const def = this.enemiesToSpawn.shift()!;
        this.spawnEnemyInRoom(def, def.tags.includes('boss') || def.tags.includes('miniboss'));
        this.spawnTimer = 0.3;
      }
    }

    const room = this.rooms.find((r) => r.id === this.activeCombatRoomId);
    if (!room) return;

    if (room.status === 'active') {
      if (this.roomCombatActive) {
        if (this.currentEvent?.combatRules?.timeLimit && !this.challengeFailed) {
          this.challengeTimer -= dt;
          if (this.challengeTimer <= 0) {
            this.challengeFailed = true;
          }
        }

        if (this.enemies.length === 0 && this.enemiesToSpawn.length === 0) {
          if (this.roomWave < this.roomWaveTotal) {
            this.startNextWave(room);
          } else {
            this.clearRoom(room);
          }
        }
      } else {
        if (this.enemies.length === 0 && this.enemiesToSpawn.length === 0) {
          this.clearRoom(room);
        }
      }
    }
  }

  private recalcStats() {
    const char = getCharacter(this.characterId);
    const hpPerUpgrade = this.upgrades.permHpLevel * 10;
    const permDmg = 1 + this.upgrades.permDamageLevel * 0.05;

    this.player.maxHp = char.stats.hp + hpPerUpgrade;
    this.player.speed = char.stats.speed;
    this.player.armor = char.stats.armor + (this.upgrades.permArmorLevel ?? 0);
    this.player.critChance = char.stats.critChance + (this.upgrades.permCritLevel ?? 0) * UPGRADE_CRIT_PER_LEVEL;
    this.player.critDamageMult = 2;
    this.player.damageMult = permDmg;
    this.player.speedMult = 1;
    this.player.spreadMult = 1;
    this.player.goldMult = 1;
    this.player.pierceBonus = 0;
    this.player.countBonus = 0;
    this.player.lifesteal = 0;
    this.player.fireRateMult = 1;
    this.player.projectileSizeBonus = 0;
    this.player.bounceBonus = 0;
    this.player.explosionBonus = 0;
    this.player.maxShield = 0;
    this.player.dashCooldownMax = 1.2 - (this.upgrades.permDashLevel ?? 0) * 0.06;
    this.player.energyRegenBonus = (this.upgrades.permEnergyLevel ?? 0) * UPGRADE_ENERGY_PER_LEVEL;
    this.player.burnDpsMult = 1;
    this.player.poisonDpsMult = 1;

    const addMods = (mods: Array<{ stat: string; op: string; val: number }>) => {
      for (const m of mods) {
        switch (m.stat) {
          case 'maxHp':
            this.player.maxHp += m.val;
            break;
          case 'armor':
            this.player.armor += m.val;
            break;
          case 'speed':
            if (m.op === 'mult') this.player.speedMult *= (1 + m.val);
            else this.player.speed *= (1 + m.val / 100);
            break;
          case 'speedMult':
            this.player.speedMult *= (1 + m.val);
            break;
          case 'critChance':
            this.player.critChance += m.val;
            break;
          case 'damageMult':
            this.player.damageMult *= (1 + m.val);
            break;
          case 'fireRateMult':
            this.player.fireRateMult *= (1 + m.val);
            break;
          case 'spreadMult':
            this.player.spreadMult = Math.max(0.1, this.player.spreadMult * (1 + m.val));
            break;
          case 'gold_boost':
            this.player.goldMult += m.val;
            break;
          case 'projectileSize':
            if (m.op === 'mult') this.player.projectileSizeBonus += m.val * 10;
            else this.player.projectileSizeBonus += m.val;
            break;
          case 'pierce':
            this.player.pierceBonus += m.val;
            break;
          case 'count':
          case 'countBonus':
            this.player.countBonus += m.val;
            break;
          case 'bounce':
            this.player.bounceBonus += m.val;
            break;
          case 'lifesteal':
            this.player.lifesteal += m.val;
            break;
          case 'dashCooldown':
            this.player.dashCooldownMax = Math.max(0.4, this.player.dashCooldownMax + m.val);
            break;
          case 'shield':
            this.player.maxShield += m.val;
            break;
          case 'explosionRadius':
            this.player.explosionBonus += m.val;
            break;
          case 'critDamageMult':
            this.player.critDamageMult += m.val;
            break;
          case 'energyRegen':
            this.player.energyRegenBonus += m.val;
            break;
          case 'burnDpsMult':
            this.player.burnDpsMult *= (1 + m.val);
            break;
          case 'poisonDpsMult':
            this.player.poisonDpsMult *= (1 + m.val);
            break;
        }
      }
    };

    if (char.passive) {
      for (const m of char.passive) {
        const op = m.op === 'add_pct' ? 'mult' : m.op;
        addMods([{ stat: m.stat, op, val: m.value }]);
      }
    }

    for (const skill of this.acquiredSkills) {
      addMods(skill.mods.map((m) => this.skillModToGeneric(m)));
    }

    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      addMods(eq.mods.map((m) => ({ stat: m.stat, op: m.op, val: m.value })));
    }

    const setCounts = new Map<string, number>();
    for (const slot of EQUIP_SLOTS) {
      const id = this.player.equipment[slot];
      if (!id) continue;
      const eq = getEquipment(id);
      if (eq.setId) setCounts.set(eq.setId, (setCounts.get(eq.setId) ?? 0) + 1);
    }
    for (const [setId, count] of setCounts) {
      const def = getSetBonusDef(setId);
      if (!def) continue;
      for (const bonus of def.bonuses) {
        if (count >= bonus.pieces) {
          addMods(bonus.mods.map((m) => ({ stat: m.stat, op: m.op, val: m.value })));
          if (bonus.special === 'lethalStrike') this.player.critDamageMult = Math.max(this.player.critDamageMult, 3);
        }
      }
      const w = getWeapon(this.player.weaponId);
      if (count >= 2 && def.synergy) {
        const syn = def.synergy;
        const tagMatch = syn.weaponTags?.some((t) => w.tags.includes(t)) ?? false;
        const affixMatch = syn.affixIds?.some((a) => w.affixId === a) ?? false;
        const elemMatch = syn.element ? w.element === syn.element : false;
        if ((tagMatch || affixMatch || elemMatch) && syn.damageMult) {
          this.player.damageMult *= (1 + syn.damageMult);
        }
      }
      if (count >= 2 && def.counterSynergy) {
        const cs = def.counterSynergy;
        const tagMatch = cs.weaponTags?.some((t) => w.tags.includes(t)) ?? false;
        const affixMatch = cs.affixIds?.some((a) => w.affixId === a) ?? false;
        const elemMatch = cs.element ? w.element === cs.element : false;
        if ((tagMatch || affixMatch || elemMatch) && cs.damageMult) {
          this.player.damageMult *= cs.damageMult;
        }
      }
    }

    const petDef = this.getEquippedPetDef();
    if (petDef) {
      const w = getWeapon(this.player.weaponId);
      for (const b of petStatBoosts(petDef)) {
        let val = b.value;
        if (b.synergyTags && b.synergyTags.length > 0) {
          const match = b.synergyTags.some((t) => w.tags.includes(t) || w.element === t || w.affixId === t);
          if (match) val *= 2;
        }
        addMods([{ stat: b.key, op: b.op, val }]);
      }
    }

    if (this.dragonWeapons.size >= 2) this.player.damageMult *= 1.15;
    if (this.hunterWeapons.size >= 2) this.player.critChance += HUNTER_CRIT_CHANCE;
    if (this.hunterWeapons.size >= 3) this.player.critDamageMult += HUNTER_CRIT_DAMAGE;
    if (this.berserkerWeapons.size >= 2) this.player.damageMult *= BERSERKER_DAMAGE_MULT;
    if (this.berserkerWeapons.size >= 3) this.player.speedMult *= BERSERKER_SPEED_MULT;
    if (this.colossusWeapons.size >= 2) this.player.maxHp += COLOSSUS_HP_BONUS;
    if (this.colossusWeapons.size >= 3) this.player.armor += COLOSSUS_ARMOR_BONUS;
    const weapon = getWeapon(this.player.weaponId);
    if (this.voidWeapons.size >= 3 && weapon.projectileSpeed > 0 && !weapon.tags.includes('melee')) this.player.pierceBonus += 2;
    this.applyStatBalance();
  }

  private availableResonances() {
    return availableAncestralResonances(
      legacy => this.getLegacyWeapons(legacy).size,
      this.collectedLegacyRelics,
      this.ownedPetIds,
      this.defeatedResonanceBosses,
    );
  }

  selectAncestralResonance(id: string) {
    if (this.running || this.ended || !this.player || this.ancestralResonance?.id === id) return false;
    const resonance = this.availableResonances().find(entry => entry.id === id);
    if (!resonance) return false;

    if (this.ancestralResonance?.evolution.dragon) {
      this.dragonTrailUntil = 0;
      this.ancestralBurst = null;
    }
    if (this.ancestralResonance?.evolution.void) {
      if (this.voidRift && this.voidRift.pullSpeed > 0) this.voidRift = null;
      this.voidDashRift = null;
    }
    if (this.ancestralResonance?.evolution.hunter) this.hunterMarks.clear();
    this.ancestralFuryUntil = 0;
    if (this.ancestralResonance?.evolution.arcane) {
      this.ancestralEchoes = null;
      this.projectiles = this.projectiles.filter(projectile => projectile.arcaneEcho !== 'ancestral');
    }
    this.ancestralRampart = this.colossusCounter = null;
    this.ancestralResonance = resonance;
    const { x, y } = this.player;
    if (resonance.evolution.dragon) {
      this.ancestralBurst = { x, y, start: this.worldTime, radius: resonance.evolution.dragon.blastRadius };
    } else {
      const effect = resonance.evolution.hunter ? 'impact_crit'
        : resonance.evolution.berserker ? 'impact_fire'
        : resonance.evolution.arcane ? 'impact_electric' : resonance.evolution.colossus ? 'impact_hit' : 'impact_dark';
      spriteAtlas.spawnEffect(effect, x, y, this.worldTime);
    }
    this.burstJuice(x, y, resonance.color, 26, 1.5, .2);
    audio.play('levelup');
    this.pushStats();
    return true;
  }

  private hasBerserkerLowHp() {
    const p = this.player;
    return this.berserkerWeapons.size >= 5 && p.hp > 0 && p.hp <= p.maxHp * BERSERKER_LOW_HP;
  }

  private activeAncestralRampart() {
    const rampart = this.ancestralRampart;
    return rampart && this.worldTime < rampart.expires ? rampart : null;
  }

  private activeAncestralEchoes() {
    const echoes = this.ancestralEchoes;
    return echoes && echoes.remaining > 0 && this.worldTime < echoes.expires ? echoes : null;
  }

  private ancestralFury() {
    return this.worldTime < this.ancestralFuryUntil ? this.ancestralResonance?.evolution.berserker : undefined;
  }

  private attackDamageMult() {
    const lowHp = this.hasBerserkerLowHp() ? BERSERKER_LOW_HP_DAMAGE_MULT * (this.ancestralFury()?.lowHpDamageMult ?? 1) : 1;
    const frenzy = this.worldTime < this.berserkerFrenzyUntil ? BERSERKER_FRENZY_DAMAGE_MULT : 1;
    return this.player.damageMult * lowHp * frenzy;
  }

  private applyStatBalance() {
    const p = this.player;
    p.maxHp = Math.round(balanceStat('maxHp', p.maxHp));
    p.armor = balanceStat('armor', p.armor);
    p.maxShield = Math.round(balanceStat('shield', p.maxShield));
    p.shield = Math.min(p.shield, p.maxShield);
    p.critChance = balanceStat('critChance', p.critChance);
    p.critDamageMult = balanceStat('critDamageMult', p.critDamageMult);
    p.damageMult = balanceStat('damageMult', p.damageMult);
    p.fireRateMult = balanceStat('fireRateMult', p.fireRateMult);
    p.speedMult = balanceStat('speedMult', p.speedMult);
    p.lifesteal = balanceStat('lifesteal', p.lifesteal);
    p.pierceBonus = Math.round(balanceStat('pierceBonus', p.pierceBonus));
    p.countBonus = Math.round(balanceStat('countBonus', p.countBonus));
    p.bounceBonus = Math.round(balanceStat('bounceBonus', p.bounceBonus));
    p.explosionBonus = Math.round(balanceStat('explosionBonus', p.explosionBonus));
    p.projectileSizeBonus = balanceStat('projectileSizeBonus', p.projectileSizeBonus);
    if (p.hp > p.maxHp) p.hp = p.maxHp;
  }

  private equipItem(itemId: string, slot: EquipSlot): string | null {
    const prev = this.player.equipment[slot];
    this.player.equipment[slot] = itemId;
    this.recalcStats();
    return prev;
  }

  private clearRoom(room: RoomNode) {
    if (room.status === 'cleared') return;
    if (this.activeCombatRoomId === room.id) this.activeCombatRoomId = null;
    this.enemyDirector.onRoomCleared();
    room.status = 'cleared';
    this.roomCombatActive = false;
    audio.play('levelup');
    if (room.forgeLegacy) {
      const { x, y } = this.player;
      this.spawnPickup(x, y, 'relic', FORGE_RELIC.color, 0, undefined, FORGE_RELIC.id);
      const relic = LEGACY_RELICS.find(entry => entry.legacy === room.forgeLegacy);
      if (relic && !this.collectedLegacyRelics.has(relic.id)) {
        this.spawnPickup(x + 24, y, 'relic', relic.color, 0, undefined, relic.id);
      }
    } else if (room.sunkenVault) {
      this.spawnPickup(this.player.x, this.player.y, 'relic', SUNKEN_RELIC.color, 0, undefined, SUNKEN_RELIC.id);
    } else if (room.echoFamily) {
      this.spawnPickup(this.player.x, this.player.y, 'relic', ECHO_RELIC.color, 0, undefined, ECHO_RELIC.id);
    } else if (room.minuteTrial) {
      this.spawnPickup(this.player.x, this.player.y, 'relic', MINUTE_RELIC.color, 0, undefined, MINUTE_RELIC.id);
    } else if (room.archive) {
      this.goldEarned += ARCHIVE_GOLD;
      this.goldGross += ARCHIVE_GOLD;
      this.spawnPickup(this.player.x, this.player.y, 'relic', ARCHIVE_RELIC.color, 0, undefined, ARCHIVE_RELIC.id);
    } else if (room.voidVariant === 'sanctum') {
      this.spawnPickup(this.player.x, this.player.y, 'relic', VOID_RELIC.color, 0, undefined, VOID_RELIC.id);
    } else if (room.kind === 'combat') {
      const mods = this.runDirector.getWorldEvent()?.mods;
      if (mods?.roomHeal && this.player.hp > 0) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * mods.roomHeal));
      }
      const layout = this.alternateLayout();
      const chestChance = layout ? .55 : mods?.combatChestChance ?? 1;
      if (chestChance === 1 || runRandom.next('worldEvent') < chestChance) {
        const upgradeChance = mods?.rareChestChance;
        const chestId = layout?.chest ??
          (upgradeChance && runRandom.next('worldEvent') < upgradeChance ? 'chest_armory' : 'chest_street');
        this.spawnChest(chestId, room.bounds.x + room.bounds.w / 2, room.bounds.y + room.bounds.h / 2, room.id);
      }
      if (runRandom.next('loot') < 0.3) {
        const eq = this.directedEquipment('reward');
        this.spawnPickup(room.bounds.x + room.bounds.w / 2 + 30, room.bounds.y + room.bounds.h / 2 - 20, 'item', eq.color, 0, undefined, eq.genId);
      }
    }
    if (room.kind === 'event') {
      if (this.currentEvent?.combatRules && !this.challengeFailed) {
        this.spawnChest(this.currentEvent.combatRules.rewardChest, room.bounds.x + room.bounds.w / 2, room.bounds.y + room.bounds.h / 2, room.id);
      }
    }
    if (room.secretBoss) {
      if (!this.acquiredSkills.some(skill => skill.id === HOLLOW_SUN_RELIC.id)) {
        this.spawnPickup(this.player.x, this.player.y, 'relic', HOLLOW_SUN_RELIC.color, 0, undefined, HOLLOW_SUN_RELIC.id);
      }
    } else if (room.kind === 'boss') {
      const mods = this.runDirector.getWorldEvent()?.mods;
      const bonusChest = mods?.bossBonusChest;
      const chestX = room.bounds.x + room.bounds.w / 2;
      const layout = this.alternateLayout();
      const chestY = room.bounds.y + room.bounds.h / 2 - (layout ? 120 : mods?.grandHunt ? 104 : 40);
      this.spawnChest(layout?.bossChest ?? 'chest_boss', chestX - (bonusChest ? 48 : 0), chestY, room.id);
      if (bonusChest) this.spawnChest(bonusChest, chestX + 48, chestY, room.id);
      const eq = this.directedEquipment('reward');
      this.spawnPickup(room.bounds.x + room.bounds.w / 2 - 30, room.bounds.y + room.bounds.h / 2 - 60, 'item', eq.color, 0, undefined, eq.genId);
      const isFinal = this.mapNumber >= TOTAL_MAPS;
      this.portal = {
        x: room.bounds.x + room.bounds.w / 2,
        y: room.bounds.y + room.bounds.h / 2,
        active: true,
        kind: isFinal ? 'final' : 'descent',
      };
      if (isFinal && this.cycle === 1 && this.ascensionLevel === ABYSS_ASCENSION_LEVEL && this.canSaveRunProgress()) {
        this.abyssGate = { kind: 'abyss', origin: room };
        for (const cb of this.onAbyssCbs) cb('available');
      }
    }
    this.lootVacuum = true;
    this.placeArchiveGate(room);
    this.placeForgeGate(room);
    this.placeEchoGate(room);
  }

  private spawnEnemyInRoom(def: EnemyDef, isBoss = false) {
    const room = this.rooms.find((r) => r.id === this.currentRoomId) ?? this.rooms[0];
    const b = room.bounds;
    const margin = 70;
    let x = b.x + margin + runRandom.next('encounter') * (b.w - margin * 2);
    let y = b.y + margin + runRandom.next('encounter') * (b.h - margin * 2);
    if (Math.hypot(x - this.player.x, y - this.player.y) < 160) {
      x = this.player.x < b.x + b.w / 2 ? b.x + b.w - margin : b.x + margin;
      y = this.player.y < b.y + b.h / 2 ? b.y + b.h - margin : b.y + margin;
    }

    const voidCreature = VOID_ENEMIES.some(enemy => enemy.id === def.id);
    const creature = def.id === MINUTE_WARDEN.id || def.id === SUNKEN_WARDEN.id || voidCreature || def.tags.includes('dimension') || def.tags.includes('changed');
    const opponent = creature ? undefined : this.opposingRoster[this.nextOpponent++ % this.opposingRoster.length];
    const mods = this.runDirector.getWorldEvent()?.mods;
    const champion = def.champion ? CHAMPION_MUTATION : undefined;
    const hp = champion || mods?.enemyHp ? Math.round(def.hp * (mods?.enemyHp ?? 1) * (champion?.hp ?? 1)) : def.hp;
    this.enemies.push({
      id: this.nextId++,
      defId: def.id,
      characterId: opponent?.id ?? '',
      weaponId: getBaseWeapon(opponent?.startingWeapon ?? 'pulse_pistol').id,
      name: opponent?.name ?? def.name,
      x,
      y,
      hp,
      maxHp: hp,
      speed: def.speed * (mods?.enemySpeed ?? 1) * (champion?.speed ?? 1),
      damage: champion || mods?.enemyDamage ? Math.round(def.damage * (mods?.enemyDamage ?? 1) * (champion?.damage ?? 1)) : def.damage,
      size: def.size * (champion?.size ?? 1),
      color: def.color,
      glow: champion?.color ?? def.glow,
      shape: def.shape,
      score: def.score * (champion?.score ?? 1),
      xp: def.xp * (def.role === 'boss' ? mods?.bossXp ?? 1 : champion?.xp ?? 1),
      aiProfile: def.aiProfile,
      attackRange: def.attackRange,
      attackCooldown: def.attackCooldown,
      attackTimer: 0.5,
      detectionDelay: mods?.detectionDelay,
      evadePattern: def.evadePattern ?? (champion ? { distance: 64, cooldown: 4.5 } : undefined),
      aimSeconds: def.aimSeconds,
      projectile: def.projectile,
      explosionRadius: def.explosionRadius,
      hitFlash: 0,
      spawnAnim: 0.4,
      isBoss: isBoss || def.tags.includes('boss'),
      royalFury: def.role === 'boss' && mods?.bossFury ? false : undefined,
      champion: def.champion,
      currentPhase: 0,
      phaseInvuln: 0,
    });
  }

  private fireWeapon(p: PlayerState, dx: number, dy: number) {
    const w = getWeapon(p.weaponId);
    if (w.mythic && ABYSS_WEAPON_REMARKS[w.baseId]) this.lastAbyssNotableWeapon = w.baseId;
    this.firedLegacy = trackFiredLegacy(this.firedLegacy, w.baseId);
    p.fireCooldown = 1 / (w.fireRate * Math.max(0.1, p.fireRateMult));
    if (this.characterId === 'rayo' && this.ultimateRoom === this.currentRoomId) {
      this.daggerStrike();
      if (w.tags?.includes('melee')) p.fireCooldown /= 1.25;
    }
    const baseAngle = Math.atan2(dy, dx);
    const burstN = w.burstCount && w.burstCount > 1 ? w.burstCount : 1;
    const effectiveSpread = w.spread * p.spreadMult;

    this.spawnVolley(p, w, baseAngle, effectiveSpread);
    if (this.arcaneWeapons.size >= 5 && isArcaneWeapon(w.baseId)) {
      const ancestralEchoes = this.activeAncestralEchoes();
      if (ancestralEchoes) {
        ancestralEchoes.remaining--;
        this.spawnVolley(p, w, baseAngle, effectiveSpread, 'ancestral');
        this.burst(p.x, p.y, '#8af4ea', 10);
      } else if (runRandom.next('combat') < ARCANE_ECHO_CHANCE) {
        this.spawnVolley(p, w, baseAngle, effectiveSpread, 'normal');
        this.burst(p.x, p.y, ARCANE_COLOR, 8);
      }
    }
    if (this.dragonWeapons.size >= 5) {
      const x = Math.cos(baseAngle);
      const y = Math.sin(baseAngle);
      this.projectiles.push({
        id: this.nextId++, owner: 'player', sprite: 'flame_thrower',
        x: p.x + x * 18, y: p.y + y * 18, vx: x * 560, vy: y * 560,
        size: 6, damage: 7 * this.attackDamageMult(), life: .65, pierce: 1, pierced: new Set(),
        color: DRAGON_COLOR, _element: 'fire', _elementChance: 1,
      });
    }
    // Las ráfagas lanzan el resto de disparos con un retardo real entre ellos.
    for (let b = 1; b < burstN; b++) {
      this.pendingVolleys.push({ delay: b * BURST_INTERVAL, angle: baseAngle, spread: effectiveSpread, weaponId: p.weaponId });
    }
    if (w.baseId === ABYSS_WEAPON.id) {
      const hand = divineHandOrigin(p.x, p.y, baseAngle);
      this.muzzleFlash(hand.x, hand.y, baseAngle, w.projectileColor ?? w.color);
    } else {
      this.muzzleFlash(p.x, p.y, baseAngle, w.color);
      spriteAtlas.spawnEffect(`muzzle_${w.element ?? 'phys'}`, p.x + Math.cos(baseAngle) * 14, p.y + Math.sin(baseAngle) * 14, this.worldTime, baseAngle);
    }
    audio.play(w.sound);
  }

  private updatePendingVolleys(dt: number) {
    if (this.pendingVolleys.length === 0) return;
    const p = this.player;
    const due: typeof this.pendingVolleys = [];
    for (const v of this.pendingVolleys) {
      v.delay -= dt;
      if (v.delay <= 0) due.push(v);
    }
    if (due.length === 0) return;
    this.pendingVolleys = this.pendingVolleys.filter((v) => v.delay > 0);
    for (const v of due) {
      // Si el jugador cambió de arma entre disparos de la ráfaga, la ráfaga se descarta.
      if (v.weaponId !== p.weaponId) continue;
      this.spawnVolley(p, getWeapon(v.weaponId), v.angle, v.spread);
      audio.play(getWeapon(v.weaponId).sound);
    }
  }

  private spawnVolley(p: PlayerState, w: ReturnType<typeof getWeapon>, baseAngle: number, effectiveSpread: number, arcaneEcho?: Projectile['arcaneEcho']) {
    const count = w.count + p.countBonus;
    const ancestralDamage = this.ancestralResonance?.evolution.arcane?.echoDamageMult ?? ARCANE_ECHO_DAMAGE_MULT;
    const echoDamage = arcaneEcho === 'ancestral' ? ancestralDamage : arcaneEcho ? ARCANE_ECHO_DAMAGE_MULT : 1;
    const arcaneBonus = isArcaneWeapon(w.baseId) ? this.runDirector.getWorldEvent()?.mods.arcaneDamage ?? 1 : 1;
    const damageMult = this.attackDamageMult() * echoDamage * arcaneBonus;
    const offset = arcaneEcho ? 8 : 0;
    const fromHand = w.baseId === ABYSS_WEAPON.id;
    const origin = fromHand ? divineHandOrigin(p.x, p.y, baseAngle) : p;
    const originX = origin.x - Math.sin(baseAngle) * offset;
    const originY = origin.y + Math.cos(baseAngle) * offset;
    const muzzleDistance = fromHand ? 0 : 18;
    const half = (count - 1) / 2;
    const dragonBurn = !w.element && this.dragonWeapons.size >= 3 && isDragonWeapon(w.baseId);
    const voidRange = this.voidWeapons.size >= 2 && w.projectileSpeed > 0 && !w.tags.includes('melee') ? 1.2 : 1;
    const projectileColor = w.projectileColor ?? w.color;
    for (let i = 0; i < count; i++) {
      const spread =
        (i - half) * effectiveSpread +
        (runRandom.next('combat') - 0.5) * effectiveSpread * 0.3;
      const ang = baseAngle + spread;
      const crit = runRandom.next('combat') < p.critChance;
      const unstableMult = w.unstable ? 0.75 + runRandom.next('combat') : 1;
      const dmg = w.damage * damageMult * (crit ? p.critDamageMult : 1) * unstableMult;
      const size = (w.projectileSize + p.projectileSizeBonus + (crit ? 2 : 0)) * (w.sizeMult ?? 1);
      this.projectiles.push({
        id: this.nextId++,
        x: originX + Math.cos(ang) * muzzleDistance,
        y: originY + Math.sin(ang) * muzzleDistance,
        vx: Math.cos(ang) * w.projectileSpeed,
        vy: Math.sin(ang) * w.projectileSpeed,
        damage: dmg,
        // Si el arma ya es amarilla, el crítico se distingue con un blanco cálido.
        color: crit && !w.mythic ? (projectileColor.toLowerCase() === '#ffe14a' ? '#fffbe0' : '#ffe14a') : projectileColor,
        size,
        pierce: w.pierce + p.pierceBonus,
        pierced: new Set(),
        life: (w.lifetime ?? 1.8) * voidRange,
        owner: 'player',
        sprite: w.baseId,
        _bounceCount: (w.bounceCount ?? 0) + p.bounceBonus,
        _explosionRadius: (w.explosionRadius ?? 0) + p.explosionBonus,
        _lifesteal: w.lifesteal,
        _element: dragonBurn ? 'fire' : w.element,
        _elementChance: dragonBurn ? .18 : w.elementChance,
        _chain: w.chain,
        _chainChance: w.chainChance,
        _isCrit: crit,
        mythicPower: w.mythic?.power,
        arcaneEcho,
      });
    }
  }

  private updateProjectiles(dt: number) {
    const next: Projectile[] = [];
    for (const pr of this.projectiles) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      const walkables = this.getAccessibleWalkables();
      const containingRoom = walkables.find((b) => rectsOverlapPoint(b, pr.x, pr.y, 0));

      if (pr._bounceCount && pr._bounceCount > 0) {
        const bouncesBefore = pr._bounceCount;
        // Solo rebota si se dirige hacia la pared: así un disparo hecho junto a un muro, alejándose, no gasta rebotes.
        const bounds = walkables.find((b) => rectsOverlapPoint(b, pr.x, pr.y, pr.size + 40));
        if (bounds) {
          if ((pr.x < bounds.x + 30 && pr.vx < 0) || (pr.x > bounds.x + bounds.w - 30 && pr.vx > 0)) {
            pr.vx = -pr.vx;
            pr.x = Math.max(bounds.x + 30, Math.min(bounds.x + bounds.w - 30, pr.x));
            pr._bounceCount -= 1;
          }
          if ((pr.mythicPower !== 'orbit' || pr._bounceCount > 0) &&
              ((pr.y < bounds.y + 30 && pr.vy < 0) || (pr.y > bounds.y + bounds.h - 30 && pr.vy > 0))) {
            pr.vy = -pr.vy;
            pr.y = Math.max(bounds.y + 30, Math.min(bounds.y + bounds.h - 30, pr.y));
            pr._bounceCount -= 1;
          }
        }
        if (pr.mythicPower === 'orbit' && pr._bounceCount < bouncesBefore) {
          pr.damage *= 1.25 ** (bouncesBefore - pr._bounceCount);
          this.burst(pr.x, pr.y, pr.color, 4);
        }
      }

      if (pr.life <= 0) continue;
      if (pr.x < -200 || pr.y < -200 || pr.x > this.worldW + 200 || pr.y > this.worldH + 200) continue;
      const insideWalkable = containingRoom !== undefined || walkables.some((b) => rectsOverlapPoint(b, pr.x, pr.y, pr.size));
      if (!insideWalkable) {
        if (pr._explosionRadius && pr._explosionRadius > 0) {
          this.explodeAt(pr.x, pr.y, pr._explosionRadius, pr.damage * 0.5, pr.color, pr.mythicPower === 'musket');
        }
        continue;
      }
      next.push(pr);
    }
    this.projectiles = next;
  }

  private applyProjectileAffix(pr: Projectile, e: EnemyEntity) {
    if (pr._lifesteal && pr._lifesteal > 0) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + pr.damage * pr._lifesteal);
    }
    if (
      pr._element &&
      (pr._elementChance === undefined || runRandom.next('combat') < pr._elementChance)
    ) {
      const elemSyn = this.getElementSynergyMult(pr._element);
      const duration = elemSyn * this.arcaneEffectDurationMult();
      switch (pr._element) {
        case 'fire':
        case 'radiant':
          e.burnTimer = 3 * duration;
          e.burnDps = Math.max(2, pr.damage * 0.2 * elemSyn) * (1 + (this.player?.burnDpsMult ?? 1) - 1);
          break;
        case 'toxic':
        case 'dark':
          e.poisonTimer = 4 * duration;
          e.poisonDps = Math.max(2, pr.damage * 0.15 * elemSyn) * (1 + (this.player?.poisonDpsMult ?? 1) - 1);
          break;
        case 'bleed':
          e.bleedTimer = 3 * duration;
          e.bleedDps = Math.max(2, pr.damage * 0.12 * elemSyn);
          break;
        case 'ice':
          e.slowTimer = 2.5 * duration;
          break;
        case 'electric':
          break;
      }
    }
    if (pr._isCrit && this.acquiredSkills.some((s) => s.id === 'skill_bleed_crit')) {
      e.bleedTimer = 3 * this.arcaneEffectDurationMult();
      e.bleedDps = Math.max(2, pr.damage * 0.12);
    }
    if (
      pr._chain &&
      pr._chain > 0 &&
      (pr._chainChance === undefined || runRandom.next('combat') < pr._chainChance)
    ) {
      let remaining = pr._chain;
      const alreadyHit = new Set<number>([e.id]);
      let sourceX = e.x;
      let sourceY = e.y;
      while (remaining > 0) {
        let best: EnemyEntity | null = null;
        let bestD = 220;
        for (const other of this.enemies) {
          if (other.hp <= 0 || other.dead) continue;
          if (other.phaseInvuln && other.phaseInvuln > 0) continue;
          if (alreadyHit.has(other.id)) continue;
          const dd = Math.hypot(other.x - sourceX, other.y - sourceY);
          if (dd < bestD) { bestD = dd; best = other; }
        }
        if (!best) break;
        best.hp -= pr.damage * 0.5;
        best.hitFlash = 0.1;
        this.burst(best.x, best.y, '#6ef0ff', 4);
        spriteAtlas.spawnArc(sourceX, sourceY, best.x, best.y, this.worldTime);
        spriteAtlas.spawnEffect('tesla_node', best.x, best.y, this.worldTime);
        if (best.hp <= 0) this.killEnemy(best);
        alreadyHit.add(best.id);
        sourceX = best.x;
        sourceY = best.y;
        remaining -= 1;
      }
    }
  }

  private explodeAt(x: number, y: number, radius: number, damage: number, color: string, friendly = false) {
    audio.play('explosion');
    spriteAtlas.spawnExplosion(x, y, radius, this.worldTime);
    this.burst(x, y, color, 16);
    this.damageEnemiesInRadius(x, y, radius, damage);
    if (!friendly && Math.hypot(this.player.x - x, this.player.y - y) < radius + 14) {
      this.damagePlayer(damage * 0.3);
    }
  }

  private openVoidRift(x: number, y: number, effect: {
    seconds: number;
    radius: number;
    damage: number;
    interval: number;
    pullSpeed: number;
  }, durationMult = 1): VoidRift {
    const bounds = effect.pullSpeed > 0
      ? this.rooms.find(room => rectsOverlapPoint(room.bounds, x, y))?.bounds
      : undefined;
    return {
      x, y, next: this.worldTime, expires: this.worldTime + effect.seconds * durationMult,
      radius: effect.radius, damage: effect.damage, interval: effect.interval, pullSpeed: effect.pullSpeed, bounds,
    };
  }

  private updateVoidRift(rift: VoidRift | null, dt: number) {
    if (!rift || this.worldTime >= rift.expires) return null;
    const { x, y, radius, pullSpeed, bounds } = rift;
    if (bounds) {
      for (const enemy of this.enemies) {
        if (enemy.dead || enemy.hp <= 0 || enemy.isBoss || (enemy.phaseInvuln ?? 0) > 0 ||
            !rectsOverlapPoint(bounds, enemy.x, enemy.y)) continue;
        const dx = x - enemy.x;
        const dy = y - enemy.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= 12 || distance > radius) continue;
        const step = Math.min(pullSpeed * dt, distance - 12) / distance;
        enemy.x += dx * step;
        enemy.y += dy * step;
      }
    }
    if (this.worldTime >= rift.next) {
      rift.next = this.worldTime + rift.interval;
      this.damageEnemiesInRadius(x, y, radius, rift.damage * this.attackDamageMult(), bounds);
      this.burst(x, y, pullSpeed > 0 ? '#c6a5ff' : VOID_COLOR, 10);
    }
    return rift;
  }

  private damageEnemiesInRadius(x: number, y: number, radius: number, damage: number, bounds?: RoomBounds) {
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.dead) continue;
      if (e.phaseInvuln && e.phaseInvuln > 0) continue;
      if (bounds && !rectsOverlapPoint(bounds, e.x, e.y)) continue;
      if (Math.hypot(e.x - x, e.y - y) < radius + e.size) {
        e.hp -= damage;
        e.hitFlash = 0.1;
        if (e.hp <= 0) this.killEnemy(e);
      }
    }
  }

  private beginDivineAuthority() {
    const { x, y } = this.player;
    const room = this.rooms.find(candidate => candidate.id === this.currentRoomId);
    if (!room) return;
    const suspended = new Set<number>();
    const until = this.worldTime + DIVINE_AUTHORITY.suspension;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.hp <= 0 || enemy.isBoss || (enemy.phaseInvuln ?? 0) > 0 ||
          !rectsOverlapPoint(room.bounds, enemy.x, enemy.y) ||
          Math.hypot(enemy.x - x, enemy.y - y) >= DIVINE_AUTHORITY.radius + enemy.size) continue;
      suspended.add(enemy.id);
      this.stunUntil.set(enemy.id, Math.max(until, this.stunUntil.get(enemy.id) ?? 0));
    }
    this.divineAuthority = {
      x, y, started: this.worldTime, roomId: room.id, damage: DIVINE_AUTHORITY.damage * this.attackDamageMult(),
      released: false, suspended,
    };
  }

  private updateDivineAuthority() {
    const cast = this.divineAuthority;
    if (!cast) return;
    const elapsed = this.worldTime - cast.started;
    if (cast.roomId !== this.currentRoomId || elapsed >= DIVINE_AUTHORITY.suspension + DIVINE_AUTHORITY.fade) {
      this.divineAuthority = null;
      return;
    }
    if (cast.released || elapsed < DIVINE_AUTHORITY.suspension) return;
    const room = this.rooms.find(candidate => candidate.id === cast.roomId);
    if (!room) return;
    cast.released = true;
    audio.play('explosion');
    if (!this.reducedMotion.matches) this.camera.shake = Math.max(this.camera.shake, .23);
    const { x, y, damage } = cast;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.hp <= 0 || (enemy.phaseInvuln ?? 0) > 0 ||
          !rectsOverlapPoint(room.bounds, enemy.x, enemy.y)) continue;
      const dx = enemy.x - x, dy = enemy.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance >= DIVINE_AUTHORITY.radius + enemy.size) continue;
      enemy.hp -= damage;
      enemy.hitFlash = .15;
      if (enemy.hp <= 0) {
        this.killEnemy(enemy);
      } else if (enemy.isBoss) {
        if (!enemy.groundSlam && !enemy.tentacleStrike && !enemy.eyeSweep && !enemy.rangedAim && !enemy.evade) {
          this.stunUntil.set(enemy.id, Math.max(this.worldTime + DIVINE_AUTHORITY.stagger, this.stunUntil.get(enemy.id) ?? 0));
        }
      } else {
        const push = DIVINE_AUTHORITY.knockback / (distance || 1);
        const b = room.bounds;
        enemy.x = Math.max(b.x + enemy.size, Math.min(b.x + b.w - enemy.size, enemy.x + dx * push));
        enemy.y = Math.max(b.y + enemy.size, Math.min(b.y + b.h - enemy.size, enemy.y + dy * push));
      }
    }
  }

  private checkBossPhase(e: EnemyEntity): void {
    const phases = getBossPhases(e.defId);
    const hpPct = e.hp / e.maxHp;
    if (e.royalFury === false) {
      const fury = this.runDirector.getWorldEvent()?.mods.bossFury;
      if (fury && hpPct <= fury.hpThreshold) {
        e.royalFury = true;
        e.speed *= fury.speed;
        e.damage = Math.round(e.damage * fury.damage);
        this.burst(e.x, e.y, '#ffd687', 24);
      }
    }
    for (let i = phases.length - 1; i >= 0; i--) {
      const ph = phases[i];
      if ((ph.minAscensionLevel ?? 0) > this.ascensionLevel) continue;
      if (hpPct <= ph.hpThreshold && (e.currentPhase ?? 0) < i + 1) {
        e.currentPhase = i + 1;
        e.plasmaFan = ph.plasmaFan;
        e.neonBeat = ph.neonBeat;
        e.neonOffbeat = false;
        e.rangedAim = undefined;
        e.tentaclePattern = ph.tentacles;
        e.tentacleStrike = undefined;
        e.tentaclesNext = !!ph.tentacles;
        e.eyeSweepPattern = ph.eyeSweep;
        e.eyeSweep = undefined;
        e.eyeSweepReverse = false;
        e.groundSlamPattern = ph.groundSlam;
        e.groundSlam = undefined;
        if (ph.phaseInvuln) e.phaseInvuln = ph.phaseInvuln;
        if (ph.speedMult) e.speed *= ph.speedMult;
        if (ph.damageMult) e.damage = Math.floor(e.damage * ph.damageMult);
        if (ph.attackCooldownMult) e.attackCooldown *= ph.attackCooldownMult;
        if (ph.colorOverride) e.color = ph.colorOverride;
        if (ph.glowOverride) e.glow = ph.glowOverride;
        if (ph.extraProjectile && e.projectile) {
          e.projectile = {
            speed: e.projectile.speed * (ph.extraProjectile.speed ?? 1),
            size: e.projectile.size * (ph.extraProjectile.size ?? 1),
            color: ph.extraProjectile.color ?? e.projectile.color,
          };
        }
        this.burst(e.x, e.y, e.color, 20);
        this.camera.shake = Math.min(0.8, this.camera.shake + 0.4);
        audio.play('explosion');
        if (ph.adds) {
          for (const add of ph.adds) {
            const def = getEnemy(add.defId);
            if (!def) continue;
            for (let n = 0; n < add.count; n++) {
              this.spawnEnemyInRoom(def, def.tags.includes('boss') || def.tags.includes('miniboss'));
            }
          }
        }
        break;
      }
    }
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const room = this.rooms.find((r) => r.id === (this.activeCombatRoomId ?? this.currentRoomId));
    const targetInRoom = !!room && !this.inCorridor && rectsOverlapPoint(room.bounds, p.x, p.y);
    for (const e of this.enemies) {
      if (e.dead) continue;
      const spawnTime = Math.max(0, e.spawnAnim);
      if (e.spawnAnim > 0) e.spawnAnim -= dt;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackTimer > 0) e.attackTimer -= dt;
      if (e.evadeCooldown && e.evadeCooldown > 0) e.evadeCooldown -= dt;
      if (e.phaseInvuln && e.phaseInvuln > 0) e.phaseInvuln -= dt;
      if (e.groundSlamImpact && this.worldTime - e.groundSlamImpact.startedAt >= GROUND_SLAM_IMPACT_SECONDS) {
        e.groundSlamImpact = undefined;
      }

      if (e.isBoss) this.checkBossPhase(e);

      if (e.burnTimer && e.burnTimer > 0) {
        e.hp -= (e.burnDps ?? 0) * dt;
        if (e.hp <= 0) { this.killEnemy(e); continue; }
        e.burnTimer -= dt;
        if (runRandom.next('visual') < dt * 6) this.burst(e.x, e.y, '#ff6a00', 1);
      }
      if (e.poisonTimer && e.poisonTimer > 0) {
        e.poisonTimer -= dt;
        e.hp -= (e.poisonDps ?? 0) * dt;
        if (runRandom.next('visual') < dt * 6) this.burst(e.x, e.y, '#9dff00', 1);
      }
      if (e.bleedTimer && e.bleedTimer > 0) {
        e.bleedTimer -= dt;
        e.hp -= (e.bleedDps ?? 0) * dt;
        if (runRandom.next('visual') < dt * 6) this.burst(e.x, e.y, '#ff2a4b', 1);
      }
      let slowFactor = 1;
      if (e.slowTimer && e.slowTimer > 0) {
        e.slowTimer -= dt;
        slowFactor = 0.5;
      }
      if (e.hp <= 0) { this.killEnemy(e); continue; }

      if (this.stealth > 0 || (this.stunUntil.get(e.id) ?? 0) > this.worldTime) {
        e.rangedAim = undefined;
        e.groundSlam = undefined;
        e.tentacleStrike = undefined;
        e.eyeSweep = undefined;
        e.evade = undefined;
        continue;
      }
      if (e.detectionDelay && e.detectionDelay > 0) {
        if (targetInRoom) e.detectionDelay = Math.max(0, e.detectionDelay - Math.max(0, dt - spawnTime));
        if (e.detectionDelay > 0) continue;
      }
      if (e.evadePattern && !e.rangedAim && room && targetInRoom && e.spawnAnim <= 0 && slowFactor === 1 &&
          rectsOverlapPoint(room.bounds, e.x, e.y, -e.size)) {
        if (this.updateEnemyEvade(e, room.bounds, dt)) continue;
      } else {
        e.evade = undefined;
      }
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      const spd = e.speed * slowFactor;

      const slamPattern = e.groundSlamPattern;
      const tentaclePattern = e.tentaclePattern;
      const eyePattern = e.eyeSweepPattern;
      const canAim = (slamPattern || e.aiProfile === 'ranged_kiter') &&
        targetInRoom && !!room && rectsOverlapPoint(room.bounds, e.x, e.y) &&
        e.spawnAnim <= 0 && (e.phaseInvuln ?? 0) <= 0;
      if (slamPattern) {
        if (!canAim) e.groundSlam = undefined;
        else if (this.updateGroundSlam(e, slamPattern, dist, dt)) continue;
      }
      if (tentaclePattern) {
        if (!canAim || !room) {
          e.tentacleStrike = undefined;
        } else if (e.tentacleStrike || (e.tentaclesNext && e.attackTimer <= 0 && dist <= e.attackRange)) {
          this.updateTentacleStrike(e, room.bounds, tentaclePattern, dt);
          continue;
        }
      }
      if (eyePattern) {
        if (!canAim) e.eyeSweep = undefined;
        else if (e.eyeSweep || (e.attackTimer <= 0 && dist <= e.attackRange)) {
          this.updateEyeSweep(e, eyePattern, dt);
          continue;
        }
      }

      if (e.aiProfile === 'chaser') {
        e.x += nx * spd * dt;
        e.y += ny * spd * dt;
      } else if (e.aiProfile === 'ranged_kiter') {
        if (!eyePattern && canAim && e.projectile && (e.rangedAim || (dist <= e.attackRange && e.attackTimer <= 0))) {
          this.chargeEnemyShot(e, e.projectile, dt, Math.atan2(ny, nx), dist);
        } else {
          e.rangedAim = undefined;
          const pos = rangedStep(e, { x: nx, y: ny }, dist, spd * dt, room?.bounds);
          e.x = pos.x;
          e.y = pos.y;
        }
      } else if (e.aiProfile === 'bomber_rush') {
        e.x += nx * spd * 1.3 * dt;
        e.y += ny * spd * 1.3 * dt;
        if (dist < (e.explosionRadius ?? 50) * 0.5) {
          this.explodeEnemy(e);
          // Cuenta como baja (XP, puntuación, bestiario y botín), no desaparece sin más.
          this.killEnemy(e);
        }
      }

      const minDist = e.size + 14;
      const sepDx = e.x - p.x;
      const sepDy = e.y - p.y;
      const sepDist = Math.hypot(sepDx, sepDy);
      if (sepDist > 0 && sepDist < minDist) {
        const push = minDist - sepDist;
        e.x += (sepDx / sepDist) * push;
        e.y += (sepDy / sepDist) * push;
      }

      if (dist < e.size + 14 && e.attackTimer <= 0 && e.aiProfile === 'chaser' && !slamPattern) {
        e.attackTimer = e.attackCooldown;
        this.damagePlayer(e.damage);
      }

      if (room) {
        const b = room.bounds;
        e.x = Math.max(b.x + e.size, Math.min(b.x + b.w - e.size, e.x));
        e.y = Math.max(b.y + e.size, Math.min(b.y + b.h - e.size, e.y));
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0 && !e.dead);
  }

  private updateGroundSlam(enemy: EnemyEntity, pattern: GroundSlamPattern, distance: number, dt: number) {
    const slam = enemy.groundSlam;
    if (!slam) {
      if (enemy.attackTimer > 0 || distance > pattern.radius * .85) return false;
      enemy.groundSlam = beginGroundSlam(enemy, pattern);
      return true;
    }

    slam.remaining -= dt;
    if (slam.remaining <= 0) {
      const { x, y } = slam;
      enemy.groundSlam = undefined;
      enemy.attackTimer = slam.pattern.recovery;
      enemy.groundSlamImpact = { x, y, radius: slam.pattern.radius, startedAt: this.worldTime };
      this.burstJuice(x, y, '#db8e53', 18, 1.2, .22);
      audio.play('explosion');
      if (groundSlamContains(slam, this.player)) this.damagePlayer(enemy.damage);
    }
    return true;
  }

  private updateEnemyEvade(enemy: EnemyEntity, bounds: RoomBounds, dt: number) {
    if (enemy.evade) {
      const step = advanceEnemyEvade(enemy.evade, dt);
      enemy.x = Math.max(bounds.x + enemy.size, Math.min(bounds.x + bounds.w - enemy.size, enemy.x + step.x));
      enemy.y = Math.max(bounds.y + enemy.size, Math.min(bounds.y + bounds.h - enemy.size, enemy.y + step.y));
      if (enemy.evade.elapsed >= EVADE_TOTAL) enemy.evade = undefined;
      return true;
    }

    if (!enemy.evadePattern || (enemy.evadeCooldown ?? 0) > 0) return false;
    const evade = planEnemyEvade(enemy, this.player, this.projectiles, bounds, enemy.evadePattern);
    if (!evade) return false;
    enemy.evade = evade;
    enemy.evadeCooldown = enemy.evadePattern.cooldown;
    return true;
  }

  private updateTentacleStrike(enemy: EnemyEntity, bounds: RoomBounds, pattern: TentaclePattern, dt: number) {
    const strike = enemy.tentacleStrike;
    if (!strike) {
      enemy.tentacleStrike = beginTentacleStrike(this.player, bounds, pattern);
      return;
    }

    strike.elapsed += dt;
    while (strike.nextImpact < strike.spots.length) {
      const spot = strike.spots[strike.nextImpact];
      if (strike.elapsed < spot.strikesAt) break;
      if (strike.nextImpact === 0) audio.play('explosion');
      strike.nextImpact++;
      this.burstJuice(spot.x, spot.y, '#67dfd7', 10, 1.1, .10);
      if (!strike.hitPlayer && !this.player.isDashing &&
          Math.hypot(this.player.x - spot.x, this.player.y - spot.y) <= strike.pattern.radius) {
        strike.hitPlayer = true;
        this.damagePlayer(enemy.damage);
      }
    }

    if (strike.elapsed >= strike.spots[strike.spots.length - 1].strikesAt + TENTACLE_LINGER) {
      enemy.tentacleStrike = undefined;
      enemy.tentaclesNext = false;
      enemy.attackTimer = strike.pattern.recovery;
    }
  }

  private updateEyeSweep(enemy: EnemyEntity, pattern: EyeSweepPattern, dt: number) {
    const sweep = enemy.eyeSweep;
    if (!sweep) {
      enemy.eyeSweep = beginEyeSweep(enemy, this.player, pattern, enemy.size * .72, enemy.attackRange, !!enemy.eyeSweepReverse);
      return;
    }
    const previous = sweep.elapsed;
    sweep.elapsed += dt;
    if (previous < pattern.windup && sweep.elapsed >= pattern.windup) audio.play('shoot_heavy');
    if (!sweep.hitPlayer && !this.player.isDashing && eyeSweepHits(sweep, this.player, previous, sweep.elapsed, 12)) {
      sweep.hitPlayer = true;
      this.damagePlayer(enemy.damage);
    }
    if (sweep.elapsed >= pattern.windup + pattern.duration) {
      enemy.eyeSweep = undefined;
      enemy.eyeSweepReverse = !enemy.eyeSweepReverse;
      enemy.attackTimer = pattern.recovery;
    }
  }

  private chargeEnemyShot(e: EnemyEntity, projectile: NonNullable<EnemyEntity['projectile']>, dt: number, angle: number, distance: number) {
    const aim = e.rangedAim;
    const pattern = e.neonBeat ?? e.plasmaFan;
    if (!aim) {
      e.rangedAim = pattern
        ? { angle, remaining: pattern.windup, duration: pattern.windup }
        : beginRangedAim(angle, e.attackCooldown, e.aimSeconds);
      return;
    }
    if (!advanceRangedAim(aim, dt, angle)) return;
    e.rangedAim = undefined;
    if (e.tentaclePattern) e.tentaclesNext = true;
    e.attackTimer = pattern?.recovery ?? Math.max(.12, e.attackCooldown - aim.duration);
    const muzzle = pattern ? 0 : Math.min(e.size, distance * .45);
    const angles = bossVolleyAngles(e, aim.angle);
    if (e.neonBeat) e.neonOffbeat = !e.neonOffbeat;
    const enemyVolley = pattern ? { hitPlayer: false } : undefined;
    for (const heading of angles) {
      const nx = Math.cos(heading);
      const ny = Math.sin(heading);
      this.projectiles.push({
        id: this.nextId++,
        x: e.x + nx * muzzle,
        y: e.y + ny * muzzle,
        vx: nx * projectile.speed,
        vy: ny * projectile.speed,
        damage: e.damage,
        color: projectile.color,
        size: projectile.size,
        pierce: 0,
        pierced: new Set(),
        life: pattern ? e.attackRange / projectile.speed : 3,
        owner: 'enemy',
        enemyVolley,
      });
    }
    const flashOffset = pattern ? e.size : muzzle;
    const flashAngle = e.neonBeat ? angles[0] : aim.angle;
    this.muzzleFlash(e.x + Math.cos(flashAngle) * flashOffset, e.y + Math.sin(flashAngle) * flashOffset, flashAngle, projectile.color);
  }

  private explodeEnemy(e: EnemyEntity) {
    const r = e.explosionRadius ?? 60;
    audio.play('explosion');
    this.camera.shake = 0.4;
    spriteAtlas.spawnExplosion(e.x, e.y, r, this.worldTime);
    this.burst(e.x, e.y, e.color, 20);
    const d = Math.hypot(this.player.x - e.x, this.player.y - e.y);
    if (d < r + 14) this.damagePlayer(e.damage);
  }

  private beginDamageBatch() {
    const p = this.player;
    this.damageBatchActive = true;
    this.damageBatchAcceptsHits =
      !this.ended &&
      !this.inCorridor &&
      !this.isPlayerInCorridor() &&
      p.invuln <= 0 &&
      !p.isDashing;
    this.pendingDamageInvuln = 0;
  }

  private endDamageBatch() {
    if (this.pendingDamageInvuln > 0) {
      this.player.invuln = Math.max(this.player.invuln, this.pendingDamageInvuln);
    }
    this.damageBatchActive = false;
    this.damageBatchAcceptsHits = false;
    this.pendingDamageInvuln = 0;
  }

  private activateDamageInvulnerability(duration: number) {
    if (this.damageBatchActive) {
      this.pendingDamageInvuln = Math.max(this.pendingDamageInvuln, duration);
      return;
    }
    this.player.invuln = Math.max(this.player.invuln, duration);
  }

  private damagePlayer(amount: number) {
    const p = this.player;
    if (this.ended) return;
    if (this.inCorridor || this.isPlayerInCorridor()) return;
    if (p.isDashing) return;
    const immune = this.damageBatchActive
      ? !this.damageBatchAcceptsHits
      : p.invuln > 0;
    if (immune) return;
    if (this.ultimateShield > 0) {
      this.ultimateShield--;
      this.activateDamageInvulnerability(0.4);
      this.burst(p.x,p.y,'#00f0ff',10);
      return;
    }
    if (p.shield > 0) {
      p.shield -= 1;
      this.activateDamageInvulnerability(0.4);
      audio.play('hit');
      this.burstJuice(p.x, p.y, '#00f0ff', 10, 1.2, 0.1);
      this.camera.shake = Math.max(this.camera.shake, 0.2);
      return;
    }
    if (this.blockColossusHit()) return;

    const ascDmgMult = this.runDirector.getAscensionState()?.enemyDamageMult ?? 1;
    const rampart = this.activeAncestralRampart();
    const colossus = rampart ? this.ancestralResonance?.evolution.colossus : undefined;
    const dmg = Math.max(1, amount * ascDmgMult - p.armor) * (this.assistMode ? .75 : 1) * (colossus?.damageTakenMult ?? 1);
    // "Intocable": solo falla si pierdes vida; un golpe absorbido por el escudo no cuenta.
    if (this.currentEvent?.combatRules?.noDamage) {
      this.challengeFailed = true;
    }
    const heavy = dmg > 18;
    const lowThreshold = p.maxHp * 0.25;
    const wasAboveLow = p.hp >= lowThreshold;
    p.hp -= dmg;
    this.damageTakenTotal += dmg;
    this.activateDamageInvulnerability(0.5);
    this.camera.shake = heavy ? 0.55 : 0.35;
    audio.play('hurt');
    this.enemyDirector.onDamageTaken(dmg);
    if (heavy) {
      this.burstJuice(p.x, p.y, '#ff2a4b', 18, 1.3, 0.15);
    } else {
      this.burst(p.x, p.y, '#ff2a4b', 10);
    }
    if (p.hp > 0 && p.hp < lowThreshold) {
      // Solo cuenta como "casi-muerte" al cruzar el umbral, no en cada golpe mientras sigues con poca vida.
      if (wasAboveLow) this.enemyDirector.onNearDeath();
      this.burstJuice(p.x, p.y, '#ff2a4b', 14, 1.8, 0.2);
      this.camera.shake = 0.6;
    }
    if (p.hp <= 0) {
      p.hp = 0;
      this.endRun('defeat');
    } else if (colossus && rampart?.counterReady) {
      rampart.counterReady = false;
      const room = this.rooms.find(room => rectsOverlapPoint(room.bounds, p.x, p.y));
      if (room) {
        this.colossusCounter = { x: p.x, y: p.y, start: this.worldTime, radius: colossus.counterRadius };
        this.burstJuice(p.x, p.y, COLOSSUS_COLOR, 14, 1.2, .15);
        this.damageEnemiesInRadius(p.x, p.y, colossus.counterRadius, colossus.counterDamage * this.attackDamageMult(), room.bounds);
      }
    }
  }

  private colossusShieldReady() {
    return this.colossusWeapons.size >= 4 && this.colossusShieldCooldown <= 0;
  }

  private colossusGuardReady() {
    return this.colossusWeapons.size >= 5 && this.colossusGuardCooldown <= 0;
  }

  private blockColossusHit() {
    const shield = this.colossusShieldReady();
    if (shield) {
      this.colossusShieldCooldown = COLOSSUS_SHIELD_RECHARGE;
    } else if (this.colossusGuardReady()) {
      this.colossusGuardCooldown = COLOSSUS_GUARD_RECHARGE;
    } else {
      return false;
    }
    const { x, y } = this.player;
    this.activateDamageInvulnerability(.4);
    audio.play('hit');
    this.burstJuice(x, y, shield ? COLOSSUS_COLOR : '#ffe1a3', 12, 1.2, .15);
    this.camera.shake = Math.max(this.camera.shake, .2);
    return true;
  }

  private advanceMythicImpact(power?: MythicPower): boolean {
    if (!power || !(power in MYTHIC_IMPACT_CYCLES)) return false;
    const period = MYTHIC_IMPACT_CYCLES[power as keyof typeof MYTHIC_IMPACT_CYCLES];
    const next = ((this.mythicImpacts.get(power) ?? 0) + 1) % period;
    this.mythicImpacts.set(power, next);
    return next === 0;
  }

  private applyMythicImpact(projectile: Projectile, enemy: EnemyEntity, triggered: boolean) {
    switch (projectile.mythicPower) {
      case 'paralysis':
        if (triggered) {
          const expires = this.worldTime + MYTHIC_PARALYSIS_SECONDS;
          enemy.mythicParalysisUntil = expires;
          this.stunUntil.set(enemy.id, Math.max(expires, this.stunUntil.get(enemy.id) ?? 0));
          this.burst(enemy.x, enemy.y, '#87deff', 16);
        }
        break;
      case 'shrapnel':
        if (triggered) this.explodeAt(enemy.x, enemy.y, 56, projectile.damage * .55, projectile.color, true);
        break;
      case 'sequence':
        if (triggered) this.burst(enemy.x, enemy.y, projectile.color, 16);
        break;
      case 'frost':
        enemy.slowTimer = Math.max(enemy.slowTimer ?? 0, 1.2);
        break;
      case 'pulse':
        if (triggered) {
          this.energy = Math.min(getCharacter(this.characterId).energy, this.energy + 3);
          this.burst(this.player.x, this.player.y, '#ffffff', 10);
        }
        break;
      case 'firewall':
        if (triggered) {
          for (const shot of this.projectiles) {
            if (shot.owner !== 'enemy' || shot.life <= 0 || Math.hypot(shot.x - enemy.x, shot.y - enemy.y) > 115) continue;
            shot.life = 0;
            this.burst(shot.x, shot.y, projectile.color, 3);
          }
          this.burst(enemy.x, enemy.y, projectile.color, 12);
        }
        break;
      case 'venom':
        enemy.poisonTimer = Math.max(enemy.poisonTimer ?? 0, 3);
        enemy.poisonDps = Math.max(enemy.poisonDps ?? 0, projectile.damage * .24);
        break;
    }
  }

  private handleCombat() {
    const followUps: Projectile[] = [];
    for (const pr of this.projectiles) {
      if (pr.owner !== 'player') continue;
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.dead) continue;
        if (pr.pierced.has(e.id)) continue;
        const d = Math.hypot(pr.x - e.x, pr.y - e.y);
        if (d < e.size + pr.size) {
          if (e.phaseInvuln && e.phaseInvuln > 0) continue;
          const isCrit = pr._isCrit === true;
          const mark = this.ancestralResonance?.evolution.hunter;
          const consumesMark = isCrit && mark && (this.hunterMarks.get(e.id) ?? 0) > this.worldTime;
          const triggered = this.advanceMythicImpact(pr.mythicPower);
          const breaker = pr.mythicPower === 'breaker' && (e.isBoss || e.champion || isEliteEnemy(getEnemy(e.defId)));
          const mythicDamage = pr.mythicPower === 'sequence' && triggered ? 2 : breaker ? 1.35 : 1;
          e.hp -= pr.damage * mythicDamage * (consumesMark ? mark.criticalDamageMult : 1);
          if (consumesMark) {
            this.hunterMarks.delete(e.id);
            this.burstJuice(e.x, e.y, HUNTER_COLOR, 14, 1.2, .2);
          }
          e.hitFlash = 0.1;
          pr.pierced.add(e.id);
          audio.play('hit');
          if (isCrit) {
            this.burstJuice(pr.x, pr.y, '#ffe14a', 10, 1.3, 0.15);
            this.camera.shake = Math.max(this.camera.shake, 0.15);
            if (this.hunterWeapons.size >= 5) {
              const { x, y, facingX, facingY } = this.player;
              const dx = e.x - x, dy = e.y - y;
              const angle = dx || dy ? Math.atan2(dy, dx) : Math.atan2(facingY, facingX);
              followUps.push({
                id: this.nextId++, owner: 'player', hunterFollowUp: true,
                x, y, vx: Math.cos(angle) * 900, vy: Math.sin(angle) * 900,
                damage: pr.damage * .35, color: HUNTER_COLOR, size: 4,
                pierce: 0, pierced: new Set(), life: .65,
              });
            }
          } else {
            this.burst(pr.x, pr.y, pr.color, 4);
          }
          spriteAtlas.spawnEffect(isCrit || pr._isCrit ? 'impact_crit' : `impact_${pr._element ?? 'hit'}`, pr.x, pr.y, this.worldTime);
          this.applyProjectileAffix(pr, e);
          if (pr.mythicPower) this.applyMythicImpact(pr, e, triggered);
          if (e.hp <= 0) this.killEnemy(e);
          if (pr._explosionRadius && pr._explosionRadius > 0) {
            this.explodeAt(pr.x, pr.y, pr._explosionRadius, pr.damage * 0.6, pr.color, pr.mythicPower === 'musket');
            pr.life = 0;
            break;
          }
          if (pr.pierced.size > pr.pierce) {
            pr.life = 0;
            break;
          }
        }
      }
    }

    const p = this.player;
    for (const pr of this.projectiles) {
      if (pr.owner !== 'enemy' || pr.life <= 0) continue;
      const d = Math.hypot(pr.x - p.x, pr.y - p.y);
      if (d < 14 + pr.size) {
        const volley = pr.enemyVolley;
        if (!volley?.hitPlayer) {
          if (volley) volley.hitPlayer = true;
          this.damagePlayer(pr.damage);
        }
        pr.life = 0;
      }
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0).concat(followUps);
    this.enemies = this.enemies.filter((e) => e.hp > 0 && !e.dead);
  }

  private killEnemy(e: EnemyEntity) {
    if (e.dead) return;
    this.stunUntil.delete(e.id);
    this.hunterMarks.delete(e.id);
    e.dead = true;
    e.hp = 0;
    this.kills += 1;
    this.combo += 1;
    this.comboTimer = 3;
    this.enemyDirector.onKill();
    const def = getEnemy(e.defId);
    if (this.hunterWeapons.size >= 4 && this.ultimateCooldown > 0) {
      if (e.champion || def?.tags.includes('elite') || def?.role === 'miniboss') {
        this.ultimateCooldown = Math.max(0, this.ultimateCooldown - HUNTER_ULTIMATE_REFUND);
        this.burst(e.x, e.y, HUNTER_COLOR, 12);
      }
    }
    if (e.isBoss) {
      if (e.defId === HOLLOW_SUN.id) this.secretSunDefeated = true;
      if (def?.role === 'boss') this.checkMinuteTrial();
      this.bossesDefeated += 1;
      this.enemyDirector.onBossDefeated();
      this.runDirector.onBossDefeated(e.defId);
      this.defeatedResonanceBosses.add(e.defId);
      if (this.mapNumber === TOTAL_MAPS && this.roomWave >= this.roomWaveTotal && def?.role === 'boss' &&
          this.rooms.some(room => room.id === this.activeCombatRoomId && room.kind === 'boss') &&
          hasCompleteLegacyBuild(getWeapon(this.player.weaponId).baseId, kind => this.getLegacyWeapons(kind).size, this.collectedLegacyRelics)) {
        this.finalBossWithCompleteBuild = true;
      }
    }
    const gain = Math.floor(e.score * this.comboMultiplier());
    this.score += gain;
    const eventMods = this.runDirector.getWorldEvent()?.mods;
    const eventGold = eventMods?.killGold ?? 1;
    const goldDrop = Math.max(1, Math.floor((e.score / 8) * this.petGoldMult() * this.player.goldMult * eventGold * (this.characterId === 'hechicera_lola' && this.ultimateRoom === this.currentRoomId ? 1.25 : 1)));
    this.goldEarned += goldDrop;
    this.goldGross += goldDrop;
    this.grantXp(Math.round(e.xp * this.petXpMult()));

    audio.play('kill');
    if (e.isBoss) {
      this.burstJuice(e.x, e.y, e.color, 30, 1.5, 0.25);
      this.camera.shake = 0.7;
    } else {
      this.burstJuice(e.x, e.y, e.color, 18, 1.2, 0.1);
    }
    if (this.combo > 0 && this.combo % 5 === 0) {
      this.burstJuice(this.player.x, this.player.y, '#ffe14a', 12, 1.6, 0.2);
      this.camera.shake = Math.max(this.camera.shake, 0.25);
    }
    for (const cb of this.onKillCbs) cb(e.defId, e.characterId);

    if (this.player.lifesteal > 0) {
      this.player.hp = Math.min(
        this.player.maxHp,
        this.player.hp + e.maxHp * this.player.lifesteal * 0.15,
      );
    }

    const luck = 1 + this.petLootLuck();

    if (e.isBoss) {
      const eq = this.directedEquipment('enemy_boss');
      this.spawnPickup(e.x + 20, e.y - 20, 'item', eq.color, 0, undefined, eq.genId);
      const w = this.directedWeapon('enemy_boss');
      this.spawnPickup(e.x, e.y - 12, 'weapon', w.color, 0, w.genId);
      for (const cb of this.onWeaponDiscoverCbs) cb(w.baseId);
      if (def?.role !== 'miniboss' || runRandom.next('healing') < .35) {
        this.spawnPickup(e.x, e.y, 'heal', '#39ff88', 20);
      }
      this.spawnPickup(e.x - 10, e.y + 8, 'shield', '#00f0ff', 1);
      const relic = this.directedItem('enemy_boss');
      this.spawnPickup(e.x - 20, e.y - 20, 'relic', relic.color, 0, undefined, relic.id);
    } else {
      const eliteTable = isEliteEnemy(def) ? eventMods?.eliteLootTable : undefined;
      const tableId = e.champion ? 'enemy_champion' : def?.tags.includes('miniboss') ? 'enemy_miniboss' : eliteTable ?? 'enemy_normal';
      const table = getLootTable(tableId);
      const cat = rollLootCategory(table, this.runDirector);
      switch (cat) {
        case 'gold':
          // El oro de la baja ya se abonó al jugador.
          break;
        case 'heal':
          if (runRandom.next('loot') < Math.min(.52, .38 * luck)) {
            this.spawnPickup(e.x, e.y, 'heal', '#39ff88', 18);
          }
          break;
        case 'shield':
          this.spawnPickup(e.x - 10, e.y + 8, 'shield', '#00f0ff', 1);
          break;
        case 'weapon': {
          const w = this.directedWeapon(table.id);
          this.spawnPickup(e.x, e.y - 12, 'weapon', w.color, 0, w.genId);
          for (const cb of this.onWeaponDiscoverCbs) cb(w.baseId);
          break;
        }
        case 'equipment': {
          const eq = this.directedEquipment(table.id);
          this.spawnPickup(e.x + 12, e.y - 12, 'item', eq.color, 0, undefined, eq.genId);
          break;
        }
        case 'relic': {
          const it = this.directedItem(table.id);
          this.spawnPickup(e.x - 12, e.y - 12, 'relic', it.color, 0, undefined, it.id);
          break;
        }
        default:
          break;
      }
      if (runRandom.next('loot') < 0.12 * luck) {
        this.spawnPickup(e.x + 10, e.y, 'score', '#ffe14a', 50);
      }
    }
    if (this.dragonWeapons.size >= 3 && (e.burnTimer ?? 0) > 0) {
      this.explodeAt(e.x, e.y, 52, 15 * this.attackDamageMult(), DRAGON_COLOR, true);
    }
  }

  private getLegacyWeapons(kind: keyof typeof WEAPON_LEGACIES) {
    if (kind === 'dragon') return this.dragonWeapons;
    if (kind === 'void') return this.voidWeapons;
    if (kind === 'hunter') return this.hunterWeapons;
    if (kind === 'berserker') return this.berserkerWeapons;
    if (kind === 'arcane') return this.arcaneWeapons;
    return this.colossusWeapons;
  }

  private weaponPickupLabel(id?: string) {
    const weapon = getWeapon(id ?? 'pulse_pistol');
    const kind = getWeaponLegacyKind(weapon.baseId);
    return kind ? `${weapon.name} · ${WEAPON_LEGACIES[kind].shortName}` : weapon.name;
  }

  private grantXp(amount: number) {
    const p = this.player;
    const xpMult = this.runDirector.getAscensionState()?.xpMult ?? 1;
    p.xp += amount * xpMult;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level += 1;
      p.xpToNext = Math.floor(55 + p.level * 38);
      const heal = Math.floor(p.maxHp * 0.15);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      const lvGold = Math.max(1, Math.floor((p.level * 8) * this.petGoldMult() * this.player.goldMult));
      this.goldEarned += lvGold;
      this.goldGross += lvGold;
      audio.play('levelup');
      this.burstJuice(p.x, p.y, '#ffe14a', 16, 1.5, 0.15);
      this.burstJuice(p.x, p.y, '#b04dff', 10, 1.8, 0.1);
      this.camera.shake = Math.max(this.camera.shake, 0.3);
    }
  }

  private skillModToGeneric(m: { stat: string; op: string; value: number }): { stat: string; op: string; val: number } {
    const op = m.op === 'add_pct' ? 'mult' : m.op;
    return { stat: m.stat, op, val: m.value };
  }

  private spawnPickup(
    x: number, y: number, kind: PickupEntity['kind'],
    color: string, value: number, weaponId?: string, itemId?: string,
  ) {
    const life = kind === 'item' || kind === 'weapon' || kind === 'relic' ? Number.POSITIVE_INFINITY : 25;
    this.pickups.push({
      id: this.nextId++, x, y, kind, color, value,
      weaponId, itemId,
      bob: runRandom.next('visual') * Math.PI * 2, life,
    });
  }

  private spawnChest(defId: string, x: number, y: number, roomId: number) {
    const def = getChest(defId);
    if (this.chests.some((c) => !c.opened && Math.hypot(c.x - x, c.y - y) < 30)) return;
    this.chests.push({
      id: this.nextId++,
      defId: def.id,
      x,
      y,
      opened: false,
      color: def.color,
      glow: def.glow,
      name: def.name,
      roomId,
    });
  }

  private openChest(chest: ChestEntity) {
    if (chest.opened) return;
    chest.opened = true;
    if (this.characterId === KRONOS_ID && !this.reducedMotion.matches) {
      chest.abyssSealStartedAt = this.worldTime;
    }
    this.chestsOpenedThisRun++;
    const def = getChest(chest.defId);
    audio.play('pickup');
    this.burst(chest.x, chest.y, chest.color, 16);

    def.basicLoot.forEach((kind, i) => {
      const ox = (i - 1) * 18;
      if (kind === 'heal' && runRandom.next('loot') < (def.id === 'chest_boss' ? .30 : .14)) {
        this.spawnPickup(chest.x + ox, chest.y + 20, 'heal', '#39ff88', 20);
      }
      if (kind === 'score') this.spawnPickup(chest.x + ox, chest.y + 24, 'score', '#ffe14a', 75);
      if (kind === 'shield') this.spawnPickup(chest.x + ox, chest.y + 28, 'shield', '#00f0ff', 1);
    });

    const chestTable =
      chest.defId === 'chest_boss' || chest.defId === this.alternateLayout()?.bossChest ? 'chest_legendary'
        : chest.defId === 'chest_armory' ? 'chest_rare'
          : 'chest_common';

    if (runRandom.next('loot') < def.weaponChance) {
      const w = this.directedWeapon(chestTable);
      this.spawnPickup(chest.x, chest.y - 18, 'weapon', w.color, 0, w.genId);
      for (const cb of this.onWeaponDiscoverCbs) cb(w.baseId);
    }
    if (runRandom.next('loot') < (def.highTier ? 0.8 : 0.35)) {
      const eq = this.directedEquipment(chestTable);
      this.spawnPickup(chest.x + 18, chest.y - 6, 'item', eq.color, 0, undefined, eq.genId);
    }
    if (runRandom.next('loot') < (def.highTier ? 0.45 : 0.2)) {
      const relic = this.directedItem(chestTable);
      this.spawnPickup(chest.x - 18, chest.y - 6, 'relic', relic.color, 0, undefined, relic.id);
    }
    this.placeArchiveGate(this.rooms.find(room => room.id === chest.roomId));
  }

  private collectConsumable(pk: PickupEntity) {
    const p = this.player;
    if (pk.kind === 'heal') {
      this.healsUsed += 1;
      p.hp = Math.min(p.maxHp, p.hp + pk.value);
      this.burst(pk.x, pk.y, '#39ff88', 6);
      this.camera.shake = Math.max(this.camera.shake, 0.06);
    } else if (pk.kind === 'score') {
      this.score += pk.value;
      this.goldEarned += 5;
      this.goldGross += 5;
      this.burst(pk.x, pk.y, '#ffe14a', 6);
      this.camera.shake = Math.max(this.camera.shake, 0.06);
    } else if (pk.kind === 'shield') {
      if (p.maxShield > 0) p.shield = Math.min(p.maxShield, p.shield + pk.value);
    } else if (pk.kind === 'relic' && pk.itemId) {
      const legacyRelic = getLegacyRelic(pk.itemId);
      if (legacyRelic) {
        if (this.collectedLegacyRelics.has(legacyRelic.id) || this.getLegacyWeapons(legacyRelic.legacy).size === 0) {
          pk.life = 0;
          return;
        }
        this.collectedLegacyRelics.add(legacyRelic.id);
      }
      const item = legacyRelic ?? getItem(pk.itemId);
      this.trackEchoRelic(item);
      const prevMax = p.maxHp;
      this.acquiredSkills.push({
        id: item.id, name: item.name, description: item.description, icon: item.icon, rarity: item.rarity,
        mods: item.mods.map((m) => ({ stat: m.stat, op: m.op, value: m.value })),
      });
      this.recalcStats();
      for (const cb of this.onRelicDiscoverCbs) cb(item.id);
      const gained = p.maxHp - prevMax;
      if (gained > 0) p.hp = Math.min(p.maxHp, p.hp + gained);
      this.camera.shake = Math.max(this.camera.shake, 0.1);
    }
    pk.life = 0;
    audio.play('pickup');
    this.burst(pk.x, pk.y, pk.color, 6);
  }

  private isConsumable(pk: PickupEntity): boolean {
    return pk.kind === 'heal' || pk.kind === 'score' || pk.kind === 'shield' || pk.kind === 'relic';
  }

  private updatePickups(dt: number) {
    const p = this.player;
    for (const pk of this.pickups) {
      pk.bob += dt * 3;
      if (Number.isFinite(pk.life)) pk.life -= dt;

      if (this.lootVacuum && this.isConsumable(pk) && pk.life > 0) {
        const dx = p.x - pk.x;
        const dy = p.y - pk.y;
        const d = Math.hypot(dx, dy) || 1;
        const vacuumSpeed = Math.min(1900, 650 + d * 1.6);
        pk.x += (dx / d) * vacuumSpeed * dt;
        pk.y += (dy / d) * vacuumSpeed * dt;
        if (d < 30) this.collectConsumable(pk);
      }
    }
    this.pickups = this.pickups.filter((pk) => pk.life > 0);

    if (this.lootVacuum && !this.pickups.some((pk) => this.isConsumable(pk))) {
      this.lootVacuum = false;
    }
  }

  private placeArchiveGate(room?: RoomNode) {
    if (this.secretGate || this.archiveVisited || this.alternateWorld() ||
        this.chestsOpenedThisRun < ARCHIVE_CHEST_THRESHOLD || room?.status !== 'cleared' ||
        (room.kind !== 'treasure' && room.kind !== 'combat')) return;
    this.secretGate = { kind: 'archive', origin: room };
  }

  private placeForgeGate(room?: RoomNode) {
    if (!this.forgeLegacy || this.forgeGate || this.forgeVisited || this.alternateWorld() ||
        room?.status !== 'cleared' || (room.id !== 0 && room.connections.length === 0)) return;
    this.forgeGate = { kind: 'forge', origin: room };
  }

  private trackEchoRelic(relic: ItemDef) {
    if (this.echoFamily || this.alternateWorld()) return;
    const family = getRelicFamily(relic);
    if (!family) return;
    const found = this.echoRelics.get(family) ?? new Set<string>();
    found.add(relic.id);
    this.echoRelics.set(family, found);
    if (found.size !== 3) return;
    this.echoFamily = family;
    this.placeEchoGate(this.rooms.find(room => room.id === this.currentRoomId));
  }

  private placeEchoGate(room?: RoomNode) {
    if (!this.echoFamily || this.echoGate || this.echoVisited || this.alternateWorld() ||
        room?.status !== 'cleared' || (room.id !== 0 && room.connections.length === 0)) return;
    this.echoGate = { kind: 'echo', origin: room };
  }

  private secretGates(): SecretGate[] {
    return [this.secretGate, this.minuteGate, this.gardenGate, this.forgeGate, this.echoGate, this.sunkenGate, this.abyssGate].filter(gate => !!gate);
  }

  private revealNearbySecretGates() {
    const unveiled = this.secretGates().filter(gate => gate.revealedAt === undefined &&
      gate.origin.id === this.currentRoomId && gate.origin.status === 'cleared');
    if (!unveiled.length) return;
    unveiled.forEach(gate => { gate.revealedAt = this.worldTime; });
    this.secretQuakeUntil = this.worldTime + SECRET_QUAKE_SECONDS;
    audio.play('secret_reveal');
  }

  private secretGatePosition({ x, y, w, h }: RoomBounds, kind: SecretGate['kind'], returning: boolean) {
    if (kind === 'archive' && !returning) return { x: x + w - 42, y: y + Math.floor(h * .29) };
    if ((kind === 'sunken' || kind === 'abyss') && !returning) return { x: x + Math.floor(w / 2), y: y + Math.floor(h * .25) };
    const column = returning ? .5 : kind === 'forge' ? .25 : kind === 'echo' ? .75 : .5;
    return { x: x + Math.floor(w * column), y: y + h / 2 + 124 };
  }

  private visibleSecretGates() {
    return this.secretGates().flatMap(gate => {
      const returning = this.currentRoomId === gate.chamber?.id;
      const room = returning ? gate.chamber : gate.origin;
      if (room?.id !== this.currentRoomId || room.status !== 'cleared') return [];
      return [{
        ...this.secretGatePosition(room.bounds, gate.kind, returning),
        label: SECRET_GATE_LABELS[gate.kind][returning ? 1 : 0],
        returning,
        kind: gate.kind,
        gate,
      }];
    });
  }

  private visibleSecretGate(gates = this.visibleSecretGates()) {
    const { x, y } = this.player;
    return gates.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
  }

  private checkMinuteTrial() {
    if (this.minuteGate || this.minuteVisited || this.alternateWorld() ||
        this.mapNumber < MINUTE_TRIAL_MIN_MAP || this.roomWave < this.roomWaveTotal) return;
    const room = this.rooms.find(candidate => candidate.id === this.activeCombatRoomId);
    if (room?.kind === 'boss' && room.status === 'active' && room.activatedAt !== undefined &&
        this.worldTime - room.activatedAt <= MINUTE_TRIAL_SECONDS) {
      this.minuteGate = { kind: 'minute', origin: room };
    }
  }

  private crossSecretGate(gate: SecretGate, returning: boolean) {
    if (gate.kind === 'abyss' && returning && (this.abyssVisit || this.audienceComplete)) {
      if (this.abyssVisit) {
        this.pause();
        for (const cb of this.onAbyssCbs) cb('return');
      } else {
        this.endRun('victory');
      }
      return;
    }
    if (!gate.chamber) {
      const lighthouse = gate.kind === 'lighthouse';
      const archive = gate.kind === 'archive';
      const minuteTrial = gate.kind === 'minute';
      const quietGarden = gate.kind === 'garden';
      const forgeLegacy = gate.kind === 'forge' ? this.forgeLegacy : undefined;
      const echoFamily = gate.kind === 'echo' ? this.echoFamily : undefined;
      const sunkenVault = gate.kind === 'sunken';
      const trueAbyss = gate.kind === 'abyss';
      if (archive) this.archiveVisited = true;
      if (minuteTrial) this.minuteVisited = true;
      if (forgeLegacy) this.forgeVisited = true;
      if (echoFamily) this.echoVisited = true;
      gate.chamber = {
        id: Math.max(...this.rooms.map(room => room.id)) + 1,
        kind: quietGarden || trueAbyss ? 'portal' : lighthouse ? 'boss' : 'combat',
        label: trueAbyss ? 'El verdadero Abismo' : sunkenVault ? 'Cripta de Bajamar' : echoFamily ? 'Cámara de los Tres Ecos' : forgeLegacy ? 'Fragua de los Seis' : quietGarden ? 'Invernadero Sellado' : minuteTrial ? 'Andén del Minuto Perdido'
          : archive ? 'Archivo del Último Inventario' : lighthouse ? 'Cámara del Meridiano' : 'Cámara de la Fisura',
        status: 'locked', discovered: false,
        bounds: { x: this.worldW + 1400, y: 120, w: 680, h: 480 },
        connections: [], voidVariant: gate.kind === 'void' ? 'sanctum' : undefined,
        secretBoss: lighthouse, archive, minuteTrial, quietGarden, forgeLegacy, echoFamily, sunkenVault, trueAbyss,
      };
      this.rooms.push(gate.chamber);
      this.worldW = gate.chamber.bounds.x + gate.chamber.bounds.w + 80;
    }
    const destination = returning ? gate.origin : gate.chamber;
    const { x, y, w, h } = destination.bounds;
    const p = this.player;
    if (returning) {
      const entrance = this.secretGatePosition(destination.bounds, gate.kind, false);
      p.x = entrance.x - (gate.kind === 'archive' ? 81 : 0);
      p.y = entrance.y + (gate.kind === 'archive' ? 0 : 83);
    } else {
      p.x = x + w / 2;
      p.y = y + h / 2 - 90;
    }
    p.isDashing = false;
    this.inCorridor = false;
    this.ultimateRoom = -1;
    this.projectiles = [];
    this.currentRoomId = destination.id;
    this.divineAuthority = null;
    this.markKronosEntrance();
    this.camera = { x: p.x, y: p.y, shake: 0 };
    if (this.pet) {
      this.pet.x = p.x;
      this.pet.y = p.y;
      this.pet.trail = [];
    }
    this.nearestChest = this.nearestEvent = null;
    this.closestPickup = this.nearestWeapon = null;
    this.stackedPickupCount = 0;
    if (destination.status === 'locked') this.activateRoom(destination);
    if (gate.kind === 'abyss' && !returning) {
      this.pendingVolleys = [];
      this.pause();
      for (const cb of this.onAbyssCbs) cb('entered');
    }
  }

  resumeAbyssVisit(progress: AbyssProgress) {
    if (progress === 'unseen') return;
    this.abyssVisit = true;
    this.abyssRevealed = progress === 'revealed';
    const gate: SecretGate = { kind: 'abyss', origin: this.rooms[0] };
    this.abyssGate = gate;
    this.crossSecretGate(gate, false);
  }

  abyssAudienceContext() {
    return {
      asKronos: this.characterId === KRONOS_ID,
      revealed: this.abyssRevealed,
      lastNotableWeapon: this.lastAbyssNotableWeapon,
      clearedOcasoFinal: !this.abyssVisit && !!this.abyssRoom(),
    };
  }

  revealAbyssSpeaker() {
    if (this.abyssRoom()) this.abyssRevealed = true;
  }

  completeAbyssAudience() {
    if (!this.abyssRoom() || !this.abyssRevealed) return false;
    this.audienceComplete = true;
    this.resume();
    return true;
  }

  private abyssRoom() {
    const room = this.abyssGate?.chamber;
    return room?.id === this.currentRoomId ? room : undefined;
  }

  private nearbyAbyssThrone() {
    const room = this.abyssRoom();
    if (!room || this.audienceComplete) return;
    const throne = abyssThronePosition(room.bounds);
    if (Math.hypot(this.player.x - throne.x, this.player.y - throne.y) < 70) return throne;
  }

  private markKronosEntrance() {
    if (this.characterId !== KRONOS_ID || this.reducedMotion.matches) return;
    const { x, y } = this.player;
    this.kronosEntrance = { x, y, start: this.worldTime };
  }

  private drawKronosEntrance(ctx: CanvasRenderingContext2D) {
    const entrance = this.kronosEntrance;
    if (!entrance || this.reducedMotion.matches) return;
    const age = (this.worldTime - entrance.start) / .46;
    if (age >= 1) return;
    const step = Math.floor(age * 11);
    const x = Math.round(entrance.x);
    const y = Math.round(entrance.y + 9);
    const halfWidth = 12 + step * 2;
    ctx.save();
    ctx.globalAlpha *= 1 - age;
    ctx.fillStyle = '#1b1028';
    ctx.fillRect(x - halfWidth, y - 3, halfWidth * 2, 6);
    ctx.fillRect(x - halfWidth + 4, y - 6, halfWidth * 2 - 8, 12);
    ctx.fillStyle = '#8946cc';
    ctx.fillRect(x - halfWidth + 2, y + 3, halfWidth * 2 - 4, 2);
    ctx.fillRect(x - halfWidth + 6, y - 5, halfWidth * 2 - 12, 2);
    for (let fragment = 0; fragment < 8; fragment++) {
      const direction = fragment % 2 === 0 ? -1 : 1;
      const offsetX = 7 + fragment * 3 + step * 2;
      const offsetY = 4 + (fragment % 4) * 4 + step * (fragment % 3 + 1);
      ctx.fillStyle = fragment % 3 === 0 ? '#e5c4ff' : '#aa6bed';
      ctx.fillRect(x + direction * offsetX, y - offsetY, 2, 3);
    }
    ctx.restore();
  }

  private nearbyGardenSite() {
    const chamber = this.gardenGate?.chamber;
    if (!chamber || chamber.id !== this.currentRoomId || this.gardenCompleted) return undefined;
    const close = ({ x, y }: { x: number; y: number }) => Math.hypot(this.player.x - x, this.player.y - y) < 41;
    const clue = gardenCluePositions(chamber.bounds).find(close);
    if (clue) return { ...clue, kind: 'clue' as const, label: `Leer placa ${clue.index + 1}` };
    const guide = gardenGuidePosition(chamber.bounds);
    if (this.gardenReadClues.size && close(guide)) return { ...guide, label: 'Hablar con ???', kind: 'guide' as const };
    const desk = gardenConsolePosition(chamber.bounds);
    if (close(desk)) {
      return { ...desk, kind: 'desk' as const, label: `Comprobar sellos (${this.gardenSequence.length}/5)` };
    }
    const seal = gardenPedestals(chamber.bounds).find(close);
    if (seal) {
      const active = this.gardenSequence.includes(seal.seal);
      return { ...seal, kind: 'seal' as const, label: `${active ? 'Quitar' : 'Encender'} ${seal.seal}` };
    }
  }

  private showGardenMessage(message: { title: string; text: string }) {
    if (!this.onGardenMessageCbs.size) return;
    this.pause();
    for (const cb of this.onGardenMessageCbs) cb(message);
  }

  private checkGardenDesk(x: number, y: number) {
    if (this.gardenReadClues.size < GARDEN_CLUES.length) {
      this.showGardenMessage({ title: 'Atril de los sellos',
        text: `Has leído ${this.gardenReadClues.size} de las cuatro placas. Encuentra las demás para poder comprobar la secuencia.` });
      return;
    }
    if (this.gardenSequence.length < 5) {
      this.showGardenMessage({ title: 'Atril de los sellos', text: 'Enciende los cinco sellos en el orden que indican las placas y vuelve al atril.' });
      return;
    }
    if (!isGardenSequenceCorrect(this.gardenSequence)) {
      this.gardenSequence = [];
      this.gardenFailedUntil = this.worldTime + .8;
      audio.play('hit');
      this.showGardenMessage({ title: 'El atril rechaza la secuencia',
        text: 'Los cinco sellos se han apagado. Vuelve a leer las placas si necesitas repasar las pistas.' });
      return;
    }
    this.gardenCompleted = true;
    this.burst(x, y, GARDEN_RELIC.color, 16);
    audio.play('levelup');
    this.spawnPickup(this.player.x, this.player.y, 'relic', GARDEN_RELIC.color, 0, undefined, GARDEN_RELIC.id);
  }

  private gardenDiplomaCase() {
    const chamber = this.gardenGate?.chamber;
    if (!chamber || chamber.id !== this.currentRoomId || this.ownedPetIds.has(GARDEN_PET_ID)) return;
    return gardenDiplomaPosition(chamber.bounds);
  }

  private nearbyGardenDiploma(displayCase = this.gardenDiplomaCase()) {
    if (!this.gardenCompleted || !displayCase) return;
    if (Math.hypot(this.player.x - displayCase.x, this.player.y - displayCase.y) < 52) return displayCase;
  }

  private currentMonument() {
    const room = this.rooms.find(node => node.id === this.currentRoomId);
    if (room?.status !== 'cleared' || !room.monumentId) return;
    const monument = getMonument(room.monumentId);
    if (monument) return { ...monumentPosition(room.bounds, room.kind === 'start'), monument };
  }

  private nearbyMonument(site = this.currentMonument()) {
    if (site && distanceToMonument(this.player, monumentFootprint(site)) < 58) return site;
  }

  private handleInteractables(input: InputState) {
    const p = this.player;
    if (this.abyssRoom()) {
      if (!input.interact) return;
      if (this.nearbyAbyssThrone() && this.onAbyssCbs.size) {
        this.pause();
        for (const cb of this.onAbyssCbs) cb('audience');
      } else {
        const exit = this.visibleSecretGate();
        if (exit && Math.hypot(exit.x - p.x, exit.y - p.y) < 60) this.crossSecretGate(exit.gate, true);
      }
      return;
    }

    // 1) Consumables (auto-recogida, no requieren [E])
    for (const pk of this.pickups) {
      if (pk.life <= 0) continue;
      if (pk.kind !== 'weapon' && pk.kind !== 'item') {
        if (Math.hypot(pk.x - p.x, pk.y - p.y) < 28) {
          this.collectConsumable(pk);
        }
      }
    }

    // 2) Cofres, eventos y portal más cercanos en este mismo tick
    let bestChest: ChestEntity | null = null;
    let bestChestDist = 52;
    for (const c of this.chests) {
      if (c.opened) continue;
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bestChestDist) {
        bestChestDist = d;
        bestChest = c;
      }
    }
    this.nearestChest = bestChest;

    let bestEvent: InteractiveEventEntity | null = null;
    let bestEventDist = 60;
    for (const ev of this.eventEntities) {
      if (!ev.active) continue;
      const d = Math.hypot(ev.x - p.x, ev.y - p.y);
      if (d < bestEventDist) {
        bestEventDist = d;
        bestEvent = ev;
      }
    }
    this.nearestEvent = bestEvent;

    const portalInRange = !!(
      this.portal?.active &&
      Math.hypot(this.portal.x - p.x, this.portal.y - p.y) < 60
    );

    // 3) Armas y piezas de equipo en rango (48 px para ambos tipos)
    const nearby: Array<{ pk: PickupEntity; dist: number }> = [];
    for (const pk of this.pickups) {
      if (pk.life <= 0) continue;
      if (pk.kind !== 'weapon' && pk.kind !== 'item') continue;
      const d = Math.hypot(pk.x - p.x, pk.y - p.y);
      if (d < PICKUP_INTERACT_RADIUS) {
        nearby.push({ pk, dist: d });
      }
    }
    nearby.sort((a, b) => a.dist - b.dist);

    this.stackedPickupCount = nearby.length;
    this.nearestWeapon = nearby.find((n) => n.pk.kind === 'weapon')?.pk ?? null;
    this.closestPickup = nearby[0]?.pk ?? null;
    this.closestChestWins = !!(bestChest && (!nearby[0] || bestChestDist <= nearby[0].dist));

    if (!input.interact) return;
    if (touchDiagnosticsEnabled && this.touchActions.has('interact')) {
      traceTouch('alcance', {
        action: 'interact', chest: bestChest?.id, chestDistance: bestChest ? bestChestDist : null,
        pickup: nearby[0]?.pk.kind, pickupDistance: nearby[0]?.dist ?? null,
        event: bestEvent?.instance.id, portal: portalInRange,
        pending: !!(this.pendingItemPickup || this.pendingPickupChoice),
      });
    }

    // 4) Una única acción por pulsación de [E]
    const gardenSite = this.nearbyGardenSite();
    if (gardenSite) {
      if (gardenSite.kind === 'clue') {
        this.gardenReadClues.add(gardenSite.index);
        audio.play('button');
        this.showGardenMessage(gardenSite);
      } else if (gardenSite.kind === 'guide') {
        this.showGardenMessage(GARDEN_GUIDE);
      } else if (gardenSite.kind === 'desk') {
        this.checkGardenDesk(gardenSite.x, gardenSite.y);
      } else {
        this.gardenSequence = toggleGardenSeal(this.gardenSequence, gardenSite.seal);
        this.burst(gardenSite.x, gardenSite.y, GARDEN_RELIC.color, 6);
        audio.play('button');
      }
      return;
    }
    const diploma = this.nearbyGardenDiploma();
    if (diploma) {
      this.ownedPetIds.add(GARDEN_PET_ID);
      this.burst(diploma.x, diploma.y, '#f4c989', 18);
      audio.play('levelup');
      for (const cb of this.onPetRescueCbs) cb(GARDEN_PET_ID);
      return;
    }
    const inscription = this.nearbyMonument();
    if (inscription && this.onMonumentReadCbs.size) {
      this.readMonuments.add(inscription.monument.id);
      this.pause();
      audio.play('button');
      const comment = this.characterId === KRONOS_ID ? KRONOS_MONUMENT_NOTES[inscription.monument.id] : undefined;
      for (const cb of this.onMonumentReadCbs) cb(inscription.monument, comment);
      return;
    }
    const secretGate = this.visibleSecretGate();
    if (secretGate && Math.hypot(secretGate.x - p.x, secretGate.y - p.y) < 60) {
      this.crossSecretGate(secretGate.gate, secretGate.returning);
      return;
    }
    if (portalInRange && this.portal?.active) {
      this.advanceToNextMap();
      this.nearestChest = null;
      this.nearestEvent = null;
      return;
    }

    if (this.nearestEvent) {
      const ev = this.nearestEvent;
      this.running = false;
      for (const cb of this.onEventInteractCbs) {
        cb(ev.instance, (idx) => this.resolveEventOption(ev.id, idx));
      }
      return;
    }

    if (this.nearestChest && this.closestChestWins) {
      this.openChest(this.nearestChest);
      this.nearestChest = null;
      return;
    }

    if (nearby.length === 0 || this.pendingItemPickup || this.pendingPickupChoice) return;

    if (nearby.length >= 2) {
      const entries: NearbyPickupEntry[] = nearby.map(({ pk }) => {
        if (pk.kind === 'weapon') {
          const w = getWeapon(pk.weaponId ?? 'pulse_pistol');
          return {
            id: pk.id,
            kind: 'weapon',
            name: this.weaponPickupLabel(pk.weaponId),
            color: w.color,
            rarity: w.quality,
            description: `Daño ${w.damage} · ${w.fireRate}/s · Proy ${w.count}${w.mythic ? ` · ${w.mythic.description}` : ''}`,
          };
        }
        const eq = getEquipment(pk.itemId ?? EQUIP_SLOTS[0]);
        return {
          id: pk.id,
          kind: 'item',
          name: eq.name,
          color: eq.color,
          rarity: eq.rarity,
          slot: eq.slot,
          setId: eq.setId,
          description: eq.description,
        };
      });
      this.pendingPickupChoice = true;
      this.running = false;
      for (const cb of this.onPickupChoiceCbs) {
        cb(entries, (chosenId) => this.resolvePickupChoice(chosenId));
      }
      return;
    }

    this.interactSinglePickup(nearby[0].pk);
  }

  resolvePickupChoice(pickupId: number | null) {
    this.pendingPickupChoice = false;
    if (pickupId === null) {
      audio.play('button');
      if (!this.ended) {
        this.running = true;
        this.last = performance.now();
      }
      return;
    }
    const pk = this.pickups.find((x) => x.id === pickupId && x.life > 0);
    if (!pk) {
      if (!this.ended) {
        this.running = true;
        this.last = performance.now();
      }
      return;
    }
    this.interactSinglePickup(pk);
    if (!this.pendingItemPickup && !this.ended) {
      this.running = true;
      this.last = performance.now();
    }
  }

  private interactSinglePickup(pk: PickupEntity) {
    const p = this.player;
    if (pk.kind === 'item') {
      const equipId = pk.itemId ?? EQUIP_SLOTS[0];
      const eq = getEquipment(equipId);
      const equipped = this.buildEquippedItemEntries();
      this.pendingItemPickup = { pk };
      this.running = false;
      const lb = this.statLabelMap();
      for (const cb of this.onItemPickupCbs) {
        cb(
          {
            id: equipId, name: eq.name, icon: eq.icon,
            description: eq.description, color: eq.color, rarity: eq.rarity,
            slot: eq.slot, setId: eq.setId,
            mods: eq.mods.map((m) => ({
              stat: m.stat, op: m.op, value: m.value,
              label: `${lb[m.stat] ?? m.stat} ${m.op === 'add' ? (m.value >= 0 ? '+' : '') + m.value : (m.value >= 0 ? '+' : '') + Math.round(m.value * 100) + '%'}`,
            })),
          },
          equipped,
          (slot: EquipSlot | null) => this.resolveItemPickup(equipId, slot),
        );
      }
      return;
    }

    if (pk.kind === 'weapon') {
      const old = p.weaponId;
      const genId = pk.weaponId;
      if (!genId) return;
      const baseId = getWeapon(genId).baseId ?? genId;
      const kind = getWeaponLegacyKind(baseId);
      const ledger = kind ? this.getLegacyWeapons(kind) : null;
      const previousPieces = ledger?.size ?? 0;
      const previousMaxHp = p.maxHp;
      ledger?.add(baseId);
      p.weaponId = genId;
      this.pendingVolleys = [];
      if (!p.reserveWeaponId) p.reserveWeaponId = old;
      else this.dropHeldWeapon(old);
      pk.life = 0;
      this.pickups = this.pickups.filter((x) => x.life > 0);
      this.nearestWeapon = null;
      audio.play('pickup');
      if (kind && ledger && ledger.size > previousPieces && ledger.size <= 5) {
        this.burst(p.x, p.y, WEAPON_LEGACIES[kind].color, 12);
        const effect = kind === 'colossus' ? 'impact_hit' : kind === 'arcane' ? 'impact_ice' : kind === 'void' ? 'impact_dark' : kind === 'hunter' ? 'impact_crit' : 'impact_fire';
        spriteAtlas.spawnEffect(effect, p.x, p.y, this.worldTime);
        if (ledger.size >= 2) audio.play('levelup');
        if (ledger.size === 5 && !this.forgeLegacy && !this.alternateWorld()) {
          this.forgeLegacy = kind;
          this.placeForgeGate(this.rooms.find(room => room.id === this.currentRoomId));
        }
      }
      this.recalcStats();
      if (kind === 'colossus' && previousPieces === 1 && ledger?.size === 2) {
        p.hp = Math.min(p.maxHp, p.hp + Math.max(0, p.maxHp - previousMaxHp));
      }
      for (const cb of this.onWeaponDiscoverCbs) cb(baseId);
    }
  }

  private dropHeldWeapon(weaponId: string) {
    const weapon = getWeapon(weaponId);
    if (weapon.baseId === ABYSS_WEAPON.id) return;
    const { x, y } = this.player;
    const position = clampToWalkable(x - 20, y, 14, this.getAccessibleWalkables());
    this.spawnPickup(position.x, position.y, 'weapon', weapon.color, 0, weaponId);
  }

  private canRestoreDivineHand() {
    const { weaponId, reserveWeaponId } = this.player;
    return this.characterId === KRONOS_ID && !!reserveWeaponId &&
      getWeapon(weaponId).baseId !== ABYSS_WEAPON.id &&
      getWeapon(reserveWeaponId).baseId !== ABYSS_WEAPON.id;
  }

  restoreDivineHand() {
    if (!this.running || this.ended || this.abyssRoom() || !this.canRestoreDivineHand()) return false;
    this.dropHeldWeapon(this.player.weaponId);
    this.player.weaponId = ABYSS_WEAPON.id;
    this.pendingVolleys = [];
    this.recalcStats();
    audio.play('button');
    this.pushStats();
    return true;
  }

  private swapWeapon() {
    const player = this.player;
    if (!player.reserveWeaponId) return;
    [player.weaponId, player.reserveWeaponId] = [player.reserveWeaponId, player.weaponId];
    this.pendingVolleys = [];
    this.recalcStats();
    audio.play('button');
    this.pushStats();
  }

  resolveItemPickup(itemId: string, slot: EquipSlot | null) {
    const pending = this.pendingItemPickup;
    this.pendingItemPickup = null;

    if (slot === null) {
      audio.play('button');
    } else {
      const previousId = this.player.equipment[slot];
      this.equipItem(itemId, slot);
      audio.play('pickup');
      if (pending) {
        if (previousId) {
          const prevDef = getEquipment(previousId);
          pending.pk.itemId = previousId;
          pending.pk.color = prevDef.color;
          this.pickupSlotCache.delete(pending.pk);
        } else {
          pending.pk.life = 0;
        }
      }
    }

    if (!this.ended) {
      this.running = true;
      this.last = performance.now();
    }
  }

  private resolveEventOption(eventEntId: number, optionIndex: number | null) {
    const ent = this.eventEntities.find((e) => e.id === eventEntId);
    if (!ent) {
      if (!this.ended) {
        this.running = true;
        this.last = performance.now();
      }
      return;
    }
    this.runDirector.onEventCompleted(ent.instance.id);

    if (optionIndex === null) {
      audio.play('button');
    } else {
      const opt = ent.instance.options![optionIndex];
      if (opt.costGold && this.goldEarned < opt.costGold) {
        audio.play('hurt');
        if (!this.ended) {
          this.running = true;
          this.last = performance.now();
        }
        return;
      }
      if (opt.costHpPct && this.player.hp <= this.player.maxHp * opt.costHpPct) {
        audio.play('hurt');
        if (!this.ended) {
          this.running = true;
          this.last = performance.now();
        }
        return;
      }

      audio.play('levelup');
      ent.active = false;
      if (!ent.instance.presentation && getEventNpc(ent.instance.id)) ent.departedAt = this.worldTime;

      for (const a of opt.actions) {
        if (a.kind === 'stat_mod') {
          const prevMax = this.player.maxHp;
          this.acquiredSkills.push({
            id: 'event_mod', name: opt.label, description: '', icon: '', rarity: 'common',
            mods: [{ stat: a.stat, op: a.op, value: a.val }],
          });
          this.recalcStats();
          if (a.stat === 'maxHp') {
            const gained = this.player.maxHp - prevMax;
            if (gained > 0) this.player.hp = Math.min(this.player.maxHp, this.player.hp + gained);
          }
        }
        if (a.kind === 'add_gold') { this.goldEarned += a.value; this.goldGross += a.value; }
        if (a.kind === 'lose_gold') this.goldEarned -= a.value;
        if (a.kind === 'heal') {
          this.healsUsed += 1;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + a.value);
        }
        if (a.kind === 'lose_hp_pct') this.player.hp -= this.player.maxHp * a.value;
        if (a.kind === 'spawn_chest') this.spawnChest(a.chestId, ent.x, ent.y + 40, this.currentRoomId);
        if (a.kind === 'drop_weapon') this.spawnPickup(ent.x - 20, ent.y + 20, 'weapon', a.color, 0, a.weaponGenId);
        if (a.kind === 'drop_equipment') this.spawnPickup(ent.x + 20, ent.y + 20, 'item', a.color, 0, undefined, a.equipGenId);
      }
    }

    if (!this.ended) {
      this.running = true;
      this.last = performance.now();
    }
  }

  private updateParticles(dt: number) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = runRandom.next('visual') * Math.PI * 2;
      const s = 40 + runRandom.next('visual') * 120;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.25 + runRandom.next('visual') * 0.4,
        maxLife: 0.6,
        color,
        size: 2 + runRandom.next('visual') * 3,
      });
    }
  }

  private muzzleFlash(x: number, y: number, angle: number, color: string) {
    for (let i = 0; i < 4; i++) {
      const a = angle + (runRandom.next('visual') - 0.5) * 0.7;
      const s = 80 + runRandom.next('visual') * 60;
      this.particles.push({
        x: x + Math.cos(angle) * 6,
        y: y + Math.sin(angle) * 6,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.06 + runRandom.next('visual') * 0.04,
        maxLife: 0.12,
        color,
        size: 4 + runRandom.next('visual') * 3,
      });
    }
  }

  private burstJuice(x: number, y: number, color: string, n: number, speedMult = 1, lifeBonus = 0) {
    for (let i = 0; i < n; i++) {
      const a = runRandom.next('visual') * Math.PI * 2;
      const s = (40 + runRandom.next('visual') * 120) * speedMult;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.25 + runRandom.next('visual') * 0.4 + lifeBonus,
        maxLife: 0.6 + lifeBonus,
        color,
        size: 2.5 + runRandom.next('visual') * 3.5,
      });
    }
  }

  private updateCamera(dt: number) {
    this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 8);
    this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 8);
  }

  private updatePet(dt: number) {
    const def = this.getEquippedPetDef();
    if (!def || !this.pet) return;
    const pet = this.pet;

    const { x, y } = this.player;
    const last = pet.trail[pet.trail.length - 1];
    const moved = last ? Math.hypot(last.x - x, last.y - y) : Infinity;
    if (moved > 220) {
      pet.trail.length = 0;
      pet.x = x;
      pet.y = y + 24;
    }
    if (moved >= 7) {
      pet.trail.push({ x, y });
      if (pet.trail.length > 20) pet.trail.shift();
    }
    let target = { x, y };
    let followDistance = def.stats.followDistance;
    for (let i = pet.trail.length - 1; i >= 0; i--) {
      const point = pet.trail[i];
      const segment = Math.hypot(point.x - target.x, point.y - target.y);
      if (segment >= followDistance) {
        const ratio = followDistance / segment;
        target = { x: target.x + (point.x - target.x) * ratio, y: target.y + (point.y - target.y) * ratio };
        break;
      }
      target = point;
      followDistance -= segment;
    }
    if (pet.trail.length <= 2) target = { x, y: y + 24 };
    pet.x += (target.x - pet.x) * Math.min(1, dt * 12);
    pet.y += (target.y - pet.y) * Math.min(1, dt * 12);

    const inCorridor = this.inCorridor;

    for (const eff of def.effects) {
      const tk = eff.kind + (eff.key ?? '');
      switch (eff.kind) {
        case 'coin_magnet': {
          const radius = eff.radius ?? 220;
          for (const pk of this.pickups) {
            if (pk.kind !== 'score' && pk.kind !== 'heal' && pk.kind !== 'shield') continue;
            const dx = this.player.x - pk.x;
            const dy = this.player.y - pk.y;
            const d = Math.hypot(dx, dy);
            if (d < radius && d > 1) {
              pk.x += (dx / d) * 260 * dt;
              pk.y += (dy / d) * 260 * dt;
            }
          }
          break;
        }
        case 'regen': {
          pet.timers[tk] -= dt;
          if (pet.timers[tk] <= 0) {
            pet.timers[tk] = eff.interval ?? 1;
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + (eff.value ?? 1));
          }
          break;
        }
        case 'auto_fire': {
          if (inCorridor) break;
          pet.timers[tk] -= dt;
          if (pet.timers[tk] <= 0) {
            const target = this.findNearestEnemy(pet.x, pet.y, eff.radius ?? 420);
            if (target) {
              pet.timers[tk] = eff.interval ?? 0.7;
              const dx = target.x - pet.x;
              const dy = target.y - pet.y;
              const d = Math.hypot(dx, dy) || 1;
              this.projectiles.push({
                id: this.nextId++, x: pet.x, y: pet.y,
                vx: (dx / d) * 640, vy: (dy / d) * 640,
                // Escala con el mapa efectivo (también en Endless) y con la mitad de tu bonus de daño: la mascota no se queda atrás.
                damage: (eff.value ?? 8) * (1 + (this.effectiveMapNumber() - 1) * 0.1) * (1 + (this.player.damageMult - 1) * 0.5),
                color: def.color, size: 4, pierce: 0, pierced: new Set(),
                life: 1.4, owner: 'player',
              });
              audio.play('shoot');
            }
          }
          break;
        }
        case 'slow_aura': {
          if (inCorridor) break;
          pet.timers[tk] -= dt;
          if (pet.timers[tk] <= 0) {
            pet.timers[tk] = eff.interval ?? 0.4;
            const radius = eff.radius ?? 160;
            const elemSyn = this.getElementSynergyMult('ice');
            for (const e of this.enemies) {
              if (Math.hypot(e.x - pet.x, e.y - pet.y) < radius) e.slowTimer = Math.max(e.slowTimer ?? 0, 0.8 * elemSyn);
            }
          }
          break;
        }
        case 'apply_status': {
          if (inCorridor) break;
          pet.timers[tk] -= dt;
          if (pet.timers[tk] <= 0) {
            pet.timers[tk] = eff.interval ?? 0.9;
            const radius = eff.radius ?? 150;
            const dps = eff.value ?? 6;
            const elemSyn = eff.key ? this.getElementSynergyMult(eff.key) : 1;
            for (const e of this.enemies) {
              if (Math.hypot(e.x - pet.x, e.y - pet.y) >= radius) continue;
              const elemColor = eff.key === 'fire' ? '#ff6a00' : eff.key === 'toxic' ? '#9dff00' : '#6ef0ff';
              // Nunca se sustituye un efecto más fuerte (p. ej. del arma del jugador) por uno más débil de la mascota.
              if (eff.key === 'fire') {
                e.burnTimer = Math.max(e.burnTimer ?? 0, 3 * elemSyn);
                e.burnDps = Math.max(e.burnDps ?? 0, dps * elemSyn);
              } else if (eff.key === 'toxic') {
                e.poisonTimer = Math.max(e.poisonTimer ?? 0, 4 * elemSyn);
                e.poisonDps = Math.max(e.poisonDps ?? 0, dps * elemSyn);
              } else if (eff.key === 'ice') {
                e.slowTimer = Math.max(e.slowTimer ?? 0, 2 * elemSyn);
              }
              this.burst(e.x, e.y, elemColor, 3);
            }
          }
          break;
        }
        case 'block_projectiles': {
          if (inCorridor) break;
          pet.timers[tk] -= dt;
          if (pet.timers[tk] <= 0) {
            pet.timers[tk] = eff.interval ?? 0.5;
            const radius = eff.radius ?? 90;
            let blocked = false;
            this.projectiles = this.projectiles.filter((pr) => {
              if (pr.owner !== 'enemy') return true;
              if (Math.hypot(pr.x - pet.x, pr.y - pet.y) < radius) { blocked = true; return false; }
              return true;
            });
            if (blocked) this.burst(pet.x, pet.y, def.color, 5);
          }
          break;
        }
        default:
          break;
      }
    }
  }

  private petXpMult(): number {
    const def = this.getEquippedPetDef();
    if (!def) return 1;
    let m = 1;
    for (const e of def.effects) if (e.kind === 'xp_boost') m += e.value ?? 0;
    return m;
  }

  private petGoldMult(): number {
    const def = this.getEquippedPetDef();
    if (!def) return 1;
    let m = 1;
    for (const e of def.effects) if (e.kind === 'gold_boost') m += e.value ?? 0;
    return m;
  }

  private petLootLuck(): number {
    const def = this.getEquippedPetDef();
    if (!def) return 0;
    let b = 0;
    for (const e of def.effects) if (e.kind === 'loot_luck') b += e.value ?? 0;
    return b;
  }

  private petRevealBonus(): number {
    const def = this.getEquippedPetDef();
    if (!def) return 0;
    let b = 0;
    for (const e of def.effects) if (e.kind === 'reveal_map') b += e.value ?? 0;
    return b;
  }

  private findNearestEnemy(x: number, y: number, maxDist: number) {
    let best: EnemyEntity | null = null;
    let bestD = maxDist;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.dead) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private endRun(result: 'victory' | 'defeat', silent = false) {
    if (this.ended) return;
    this.ended = result;
    this.divineAuthority = null;
    this.running = false;
    const scoreMult = this.runDirector.getAscensionState()?.scoreMult ?? 1;
    // El multiplicador se aplica solo a lo ganado desde el último final (Endless: no se compone ni se pierde).
    const gainedSinceLastEnd = this.score - this.scoreMultBaseline;
    this.score = this.scoreMultBaseline + Math.round(gainedSinceLastEnd * scoreMult);
    this.scoreMultBaseline = this.score;
    const bonusRate = result === 'victory' ? this.runDirector.getWorldEvent()?.mods.grandHunt?.victoryGoldBonus ?? 0 : 0;
    this.victoryGoldBonus = Math.floor(Math.max(0, this.goldGross - this.goldCycleBaseline) * bonusRate);
    this.goldGross += this.victoryGoldBonus;
    this.goldEarned += this.victoryGoldBonus;
    this.goldCycleBaseline = this.goldGross;
    if (!silent) audio.play(result === 'victory' ? 'levelup' : 'death');
    const stats = this.getStats();
    const snapshot: RunSnapshot = {
      origin: this.runOrigin,
      playedMs: Math.round(this.playedSeconds * 1000),
      kills: this.kills,
      bosses: this.bossesDefeated,
      gold: this.goldGross,
      cycle: this.cycle,
      won: result === 'victory',
      milestones: {
        completedLegacies: LEGACY_KINDS.filter(kind => this.getLegacyWeapons(kind).size >= 5),
        monoLegacyVictory: result === 'victory' && typeof this.firedLegacy === 'string',
        finalBossWithCompleteBuild: this.finalBossWithCompleteBuild,
        secretSunDefeated: this.secretSunDefeated,
      },
      legacyMs: Object.fromEntries(LEGACY_KINDS.flatMap(kind => {
        const seconds = this.legacySeconds[kind];
        return seconds ? [[kind, Math.round(seconds * 1000)]] : [];
      })),
    };
    for (const cb of this.onEndCbs) cb(result, stats, snapshot);
  }

  private pushStats() {
    const s = this.getStats();
    for (const cb of this.onStatsCbs) cb(s);
  }

  private pickupWeaponBase(pk: PickupEntity): string {
    let b = this.pickupWeaponCache.get(pk);
    if (b === undefined) {
      b = pk.weaponId ? getWeapon(pk.weaponId).baseId : '';
      this.pickupWeaponCache.set(pk, b);
    }
    return b;
  }

  private pickupSpriteKey(pk: PickupEntity): string | null {
    switch (pk.kind) {
      case 'heal': return 'pickup_heal';
      case 'shield': return 'pickup_shield';
      case 'score': return 'pickup_score';
      case 'weapon': return 'pickup_weapon';
      case 'relic': {
        const key = pk.itemId;
        return key && spriteAtlas.hasObject(key) ? key : 'pickup_relic';
      }
      case 'item': {
        let key = this.pickupSlotCache.get(pk);
        if (!key) {
          const eq = getEquipment(pk.itemId ?? EQUIP_SLOTS[0]);
          const specific = `equip_${eq.setId ?? 'generic'}_${eq.slot}`;
          key = spriteAtlas.hasObject(specific) ? specific : `pickup_item_${eq.slot}`;
          this.pickupSlotCache.set(pk, key);
        }
        return key;
      }
      default: return null;
    }
  }

  private render() {
    const ctx = this.ctx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const shakeX = this.camera.shake > 0
      ? (runRandom.next('visual') - 0.5) * this.camera.shake * 14
      : 0;
    const shakeY = this.camera.shake > 0
      ? (runRandom.next('visual') - 0.5) * this.camera.shake * 14
      : 0;
    const quake = this.reducedMotion.matches ? 0 : Math.max(0, this.secretQuakeUntil - this.worldTime) / SECRET_QUAKE_SECONDS;
    const camX = this.camera.x - w / 2 + shakeX + Math.sin(this.worldTime * 94) * quake * 8;
    const camY = this.camera.y - h / 2 + shakeY + Math.cos(this.worldTime * 75) * quake * 5;

    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-camX, -camY);

    this.drawWorld(ctx);
    const event = this.runDirector.getWorldEvent();
    if (event) {
      ctx.save();
      ctx.globalAlpha = event.tintAlpha;
      ctx.fillStyle = event.tint;
      ctx.fillRect(camX, camY, w, h);
      ctx.restore();
    }
    this.drawGroundAttacks(ctx);
    const authority = this.divineAuthority;
    const authorityAge = authority ? this.worldTime - authority.started : 0;
    if (authority) drawDivineAuthority(ctx, authority.x, authority.y, authorityAge, this.reducedMotion.matches);
    if (this.voidRift) drawVoidRift(ctx, this.voidRift.x, this.voidRift.y, this.worldTime, this.voidRift.pullSpeed > 0);
    if (this.voidDashRift) drawVoidRift(ctx, this.voidDashRift.x, this.voidDashRift.y, this.worldTime, true, true);
    if (this.voidWave) drawVoidWave(ctx, this.voidWave.x, this.voidWave.y, this.worldTime - this.voidWave.time);

    for (const c of this.chests) {
      this.drawChest(ctx, c);
      if (c.abyssSealStartedAt !== undefined && !this.reducedMotion.matches) {
        drawAbyssChestSeal(ctx, c.x, c.y, this.worldTime - c.abyssSealStartedAt);
      }
    }

    for (const ev of this.eventEntities) {
      if (!ev.active && (ev.departedAt === undefined || this.worldTime - ev.departedAt >= EVENT_NPC_DEPARTURE_DURATION)) continue;
      if (ev.instance.presentation === 'kronos-stock') {
        drawEventNpcFigure(ctx, ev.instance.presentation, ev.x, ev.y + 10, 29);
        continue;
      }
      if (drawEventNpc(ctx, ev.instance.id, ev.x, ev.y, this.worldTime, ev.departedAt)) continue;
      ctx.save();
      ctx.translate(ev.x, ev.y);
      ctx.shadowColor = ev.instance.color;
      ctx.shadowBlur = 18 + Math.sin(this.worldTime * 4) * 6;
      ctx.fillStyle = ev.instance.color;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = '16px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ev.instance.icon, 0, 0);
      ctx.restore();
    }

    for (const pk of this.pickups) {
      const by = pk.y + Math.sin(pk.bob) * 4;
      if (pk.kind === 'weapon') {
        const wb = this.pickupWeaponBase(pk);
        if (wb && spriteAtlas.hasWeapon(wb)) {
          spriteAtlas.drawGroundPad(ctx, pk.x, pk.y + 12, pk.color);
          spriteAtlas.drawWeaponIcon(ctx, wb, pk.x, by);
          continue;
        }
      }
      const spriteKey = this.pickupSpriteKey(pk);
      if (spriteKey && spriteAtlas.hasObject(spriteKey)) {
        spriteAtlas.drawGroundPad(ctx, pk.x, pk.y + 12, pk.color);
        spriteAtlas.drawObject(ctx, spriteKey, pk.x, by, this.worldTime + pk.bob * 0.3);
        continue;
      }
      ctx.shadowColor = pk.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = pk.color;
      if (pk.kind === 'weapon') {
        ctx.beginPath();
        ctx.rect(pk.x - 8, by - 8, 16, 16);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pk.x, by, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    for (const e of this.enemies) {
      const scale = e.spawnAnim > 0 ? 1 - e.spawnAnim * 1.5 : 1;
      const actorScale = e.isBoss ? 1.65 : e.champion ? CHAMPION_MUTATION.size : 1;
      ctx.save();
      const suspended = authority && !authority.released && authority.suspended.has(e.id);
      if (suspended) drawAuthorityShackles(ctx, e.x, e.y, e.size);
      const lift = suspended && !this.reducedMotion.matches ? Math.min(15, Math.floor(authorityAge * 70)) : 0;
      ctx.translate(e.x, e.y - lift);
      ctx.scale(Math.max(0.2, scale), Math.max(0.2, scale));
      ctx.save();
      ctx.scale(actorScale, actorScale);
      const faceX = this.player.x - e.x;
      const faceY = this.player.y - e.y;
      const creatureSprite = drawVoidCreature(ctx, e.defId, this.worldTime, e.hitFlash > 0) ||
        drawDimensionActor(ctx, e.defId, this.worldTime, e.hitFlash > 0) ||
        drawChangedActor(ctx, e.defId, this.worldTime, e.hitFlash > 0) ||
        (e.defId === MINUTE_WARDEN.id && drawMinuteWarden(ctx, this.worldTime)) ||
        (e.defId === SUNKEN_WARDEN.id && drawSunkenWarden(ctx, this.worldTime, e.currentPhase ?? 0, e.hitFlash > 0));
      const enemySprite = !creatureSprite && spriteAtlas.drawCharacter(ctx, e.characterId, e, 0, 0, {
        now: this.worldTime,
        faceX,
        faceY,
        hp: e.hp,
        dead: e.hp <= 0,
        flash: e.hitFlash > 0,
        footOffset: e.size * 0.8 / actorScale,
        trackX: e.x,
        trackY: e.y,
        weaponId: e.weaponId,
        aimAngle: e.rangedAim?.angle ?? Math.atan2(faceY, faceX),
      });
      ctx.restore();
      if (!enemySprite && !creatureSprite) {
        ctx.shadowColor = e.glow;
        ctx.shadowBlur = e.isBoss ? 28 : 14;
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
        this.drawShape(ctx, e.shape, e.size);
        ctx.shadowBlur = 0;
      }
      if (e.rangedAim && e.projectile) {
        const room = this.rooms.find(room => room.id === this.activeCombatRoomId);
        if (room) {
          const { x, y, w, h } = room.bounds;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x - e.x, y - e.y, w, h);
          ctx.clip();
          if (e.plasmaFan || e.neonBeat) {
            drawSpreadAim(ctx, e.rangedAim, e.size, e.attackRange, bossVolleyAngles(e, e.rangedAim.angle), !!e.neonBeat);
          } else {
            drawEnemyAim(ctx, e.rangedAim, e.size, e.attackRange, e.projectile.color);
          }
          ctx.restore();
        }
      }
      if (e.evade) drawEnemyEvade(ctx, e.evade, e.color);
      if ((e.mythicParalysisUntil ?? 0) > this.worldTime) drawMythicParalysis(ctx, e.size, this.worldTime);
      {
        const baseOff = e.id * 0.37;
        const count = e.size >= 30 ? 3 : 1;
        for (let k = 0; k < count; k++) {
          const ox = count === 1 ? 0 : (k - 1) * e.size * 0.7;
          if (e.burnTimer && e.burnTimer > 0) spriteAtlas.drawStatus(ctx, 'fire', ox, e.size * 0.45, this.worldTime, baseOff + k * 0.21);
          if (e.poisonTimer && e.poisonTimer > 0) spriteAtlas.drawStatus(ctx, 'poison', ox, e.size * 0.55, this.worldTime, baseOff + k * 0.33);
          if (e.slowTimer && e.slowTimer > 0) spriteAtlas.drawStatus(ctx, 'ice', ox, e.size * 0.8, this.worldTime, baseOff + k * 0.17);
        }
      }
      if ((this.hunterMarks.get(e.id) ?? 0) > this.worldTime) {
        drawHunterMark(ctx, Math.max(14, e.size + 3), this.worldTime);
      }
      if (e.hp < e.maxHp || e.isBoss || e.champion) {
        const bw = e.size * 2;
        const barY = enemySprite ? e.size * 0.8 - 64 * actorScale - 6 : -e.size - 12;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-bw / 2, barY, bw, 4);
        ctx.fillStyle = e.isBoss || e.champion ? '#ffe14a' : '#ff2a4b';
        ctx.fillRect(-bw / 2, barY, bw * (e.hp / e.maxHp), 4);
        if (e.champion) {
          ctx.fillStyle = '#211614';
          ctx.fillRect(-bw / 2 - 15, barY - 5, 13, 14);
          ctx.fillStyle = CHAMPION_MUTATION.color;
          ctx.fillRect(-bw / 2 - 13, barY - 1, 9, 6);
          ctx.fillRect(-bw / 2 - 10, barY - 4, 3, 12);
          ctx.fillStyle = '#fff4bd';
          ctx.fillRect(-bw / 2 - 10, barY, 3, 3);
        }
        if (e.royalFury !== undefined) {
          const x = -bw / 2 - 17;
          ctx.fillStyle = '#211614';
          ctx.fillRect(x - 2, barY - 5, 15, 11);
          ctx.fillStyle = e.royalFury ? '#ffd687' : '#a58552';
          ctx.fillRect(x, barY - 1, 11, 5);
          ctx.fillRect(x, barY - 3, 2, 2);
          ctx.fillRect(x + 4, barY - 4, 3, 3);
          ctx.fillRect(x + 9, barY - 3, 2, 2);
        }
      }
      ctx.restore();
    }

    if (event?.visionRadius) {
      drawGhostFog(ctx, this.player, { x: camX, y: camY, w, h }, event.visionRadius, event.tint);
    }

    for (const pr of this.projectiles) {
      if (pr.owner === 'enemy') {
        drawHostileShot(ctx, pr.x, pr.y, pr.size, pr.color);
        continue;
      }
      if (pr.arcaneEcho) {
        const x = Math.round(pr.x);
        const y = Math.round(pr.y);
        ctx.fillStyle = '#214653';
        ctx.fillRect(x - 4, y - 2, 9, 5);
        ctx.fillRect(x - 2, y - 4, 5, 9);
        ctx.fillStyle = pr.arcaneEcho === 'ancestral' ? '#8af4ea' : ARCANE_COLOR;
        ctx.fillRect(x - 3, y - 1, 7, 3);
        if (pr.arcaneEcho === 'ancestral') {
          ctx.fillRect(x - 5, y - 5, 2, 2);
          ctx.fillRect(x + 4, y + 4, 2, 2);
        }
        ctx.fillRect(x - 1, y - 3, 3, 7);
        ctx.fillStyle = pr._isCrit ? '#fff1ac' : '#e7fff3';
        ctx.fillRect(x - 1, y - 1, 3, 3);
        continue;
      }
      if (pr.hunterFollowUp) {
        ctx.save();
        ctx.translate(Math.round(pr.x), Math.round(pr.y));
        ctx.rotate(Math.atan2(pr.vy, pr.vx));
        ctx.fillStyle = '#394a34';
        ctx.fillRect(-9, -3, 15, 6);
        ctx.fillStyle = HUNTER_COLOR;
        ctx.fillRect(-7, -2, 12, 4);
        ctx.fillStyle = '#f0eecc';
        ctx.fillRect(2, -1, 5, 2);
        ctx.restore();
        continue;
      }
      if (pr.mythicPower) {
        drawMythicShot(ctx, pr);
        continue;
      }
      if (spriteAtlas.drawProjectile(ctx, pr.sprite, pr.x, pr.y, Math.atan2(pr.vy, pr.vx), this.worldTime)) continue;
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    const p = this.player;
    this.drawKronosEntrance(ctx);
    const blink = p.invuln > 0 && Math.floor(this.worldTime * 20) % 2 === 0;
    if (this.visWeaponId !== p.weaponId) {
      this.visWeaponId = p.weaponId;
      this.visWeaponBase = getWeapon(p.weaponId).baseId;
    }
    const dragonForm = this.dragonWeapons.size >= 5 && p.hp > 0 && !blink;
    if (this.voidWeapons.size >= 5 && p.hp > 0 && !blink) {
      drawVoidMantle(ctx, p.x, p.y, this.worldTime, !!this.ancestralResonance?.evolution.void);
    }
    const ancestral = !!this.ancestralResonance?.evolution.dragon;
    if (this.ancestralBurst) {
      const { x, y, start, radius } = this.ancestralBurst;
      drawAncestralBurst(ctx, x, y, this.worldTime - start, radius);
    }
    if (dragonForm) drawDragonWings(ctx, p.x, p.y, this.worldTime, ancestral);
    if (p.hp > 0 && (this.hasBerserkerLowHp() || this.worldTime < this.berserkerFrenzyUntil)) {
      for (let i = 0; i < 6; i++) {
        const rise = Math.floor((this.worldTime * 26 + i * 9) % 24);
        const x = Math.round(p.x + (i % 2 ? 1 : -1) * (14 + (i % 3) * 4));
        const y = Math.round(p.y + 13 - rise);
        ctx.fillStyle = rise < 14 ? BERSERKER_COLOR : '#fbd391';
        ctx.fillRect(x, y, 3, 3);
      }
    }
    const playerSprite = spriteAtlas.hasCharacter(this.characterId) && spriteAtlas.drawCharacter(ctx, this.characterId, p, p.x, p.y, {
      now: this.worldTime,
      faceX: p.facingX,
      faceY: p.facingY,
      hp: p.hp + p.shield,
      rolling: p.isDashing,
      dead: p.hp <= 0,
      alpha: blink ? 0.4 : 1,
      footOffset: 14,
      weaponId: this.visWeaponBase,
      aimAngle: Math.atan2(p.facingY, p.facingX),
    });
    if (!playerSprite) {
      ctx.save();
      ctx.translate(p.x, p.y);
      const ang = Math.atan2(p.facingY, p.facingX);
      ctx.rotate(ang);
      if (blink) ctx.globalAlpha = 0.4;
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = p.isDashing ? 30 : 16;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-12, 10);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.restore();
      spriteAtlas.drawHeldWeapon(ctx, this.visWeaponBase, p.x, p.y, Math.atan2(p.facingY, p.facingX), blink ? 0.4 : 1);
    }
    if (authority && !authority.released && !p.isDashing && p.hp > 0) drawAuthorityGesture(ctx, p.x, p.y, p.facingX);
    if (dragonForm) drawDragonHorns(ctx, p.x, p.y, ancestral);
    if (this.ancestralResonance?.evolution.hunter && p.hp > 0 && !blink) {
      drawHunterCrest(ctx, p.x, p.y, this.worldTime);
    }
    if (this.ancestralResonance?.evolution.berserker && p.hp > 0 && !blink) {
      drawBerserkerFury(ctx, p.x, p.y, this.worldTime, !!this.ancestralFury());
    }
    if (this.ancestralResonance?.evolution.arcane && p.hp > 0 && !blink) {
      const count = this.activeAncestralEchoes()?.remaining ?? 0;
      ctx.fillStyle = '#8af4ea';
      for (let i = 0; i < count; i++) {
        const angle = this.worldTime * 3 + i * Math.PI * 2 / 3;
        ctx.fillRect(Math.round(p.x + Math.cos(angle) * 23), Math.round(p.y - 20 + Math.sin(angle) * 12), 3, 3);
      }
    }

    if (p.hp > 0 && !blink) {
      const x = Math.round(p.x);
      const y = Math.round(p.y + 8);
      if (this.colossusShieldReady()) {
        ctx.fillStyle = '#53422f';
        ctx.fillRect(x - 21, y - 3, 5, 12);
        ctx.fillRect(x + 17, y - 3, 5, 12);
        ctx.fillStyle = COLOSSUS_COLOR;
        ctx.fillRect(x - 20, y - 2, 3, 9);
        ctx.fillRect(x + 18, y - 2, 3, 9);
      }
      if (this.colossusGuardReady()) {
        ctx.fillStyle = '#ffe1a3';
        ctx.fillRect(x - 13, y + 10, 5, 3);
        ctx.fillRect(x + 9, y + 10, 5, 3);
      }
    }

    if (this.colossusCounter) {
      const { x, y, start, radius } = this.colossusCounter;
      drawColossusCounter(ctx, x, y, this.worldTime - start, radius);
    }
    const rampart = this.activeAncestralRampart();
    if (this.ancestralResonance?.evolution.colossus && p.hp > 0 && !blink) {
      drawColossusRampart(ctx, p.x, p.y, this.worldTime, !!rampart, rampart?.counterReady ?? false);
    }

    if (p.shield > 0) {
      ctx.strokeStyle = 'rgba(0,240,255,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 22 + Math.sin(this.worldTime * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    const petDef = this.getEquippedPetDef();
    if (petDef && this.pet) {
      drawPetSprite(ctx, petDef, this.pet.x, this.pet.y, this.worldTime);
    }

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    spriteAtlas.drawEffects(ctx, this.worldTime);

    const theme = this.currentBiome?.theme;
    if (theme && this.biomeParticles.length > 0 && !this.worldArtId()) {
      ctx.fillStyle = theme.particleColor;
      for (const bp of this.biomeParticles) {
        ctx.globalAlpha = bp.alpha;
        ctx.fillRect(bp.x, bp.y, bp.size, bp.size);
      }
      ctx.globalAlpha = 1;
    }

    if (this.portal?.active && spriteAtlas.drawObject(ctx, `portal_${this.portal.kind}`, this.portal.x, this.portal.y, this.worldTime)) {
      // dibujado con sprite
    } else if (this.portal?.active) {
      const pt = this.portal;
      const pulse = Math.sin(this.worldTime * 3) * 4;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.shadowColor = pt.kind === 'final' ? '#ffe14a' : '#00f0ff';
      ctx.shadowBlur = 24 + pulse;
      ctx.fillStyle = pt.kind === 'final' ? 'rgba(255,225,74,0.7)' : 'rgba(0,240,255,0.6)';
      ctx.beginPath();
      ctx.arc(0, 0, 28 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#07090e';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = this.worldTime * 2 + (i / 8) * Math.PI * 2;
        ctx.fillStyle = pt.kind === 'final' ? '#ffe14a' : '#00f0ff';
        ctx.globalAlpha = 0.5 + Math.sin(this.worldTime * 5 + i) * 0.3;
        ctx.fillRect(Math.cos(a) * 12, Math.sin(a) * 12, 3, 3);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    const gates = this.visibleSecretGates();
    for (const { kind, x, y, returning, gate } of gates) {
      drawSecretThreshold(ctx, kind, x, y);
      if (kind === 'lighthouse') drawLighthouseDoor(ctx, x, y, this.worldTime);
      else if (kind === 'minute') drawMinutePortal(ctx, x, y, this.worldTime);
      else if (kind === 'garden') drawGardenDoor(ctx, x, y);
      else if (kind === 'archive') drawArchiveSeam(ctx, x, y, returning);
      else if (kind === 'forge') drawForgeDoor(ctx, x, y, this.forgeLegacy ? WEAPON_LEGACIES[this.forgeLegacy].color : FORGE_RELIC.color);
      else if (kind === 'echo' && this.echoFamily) drawEchoDoor(ctx, x, y, this.echoFamily);
      else if (kind === 'sunken') drawSunkenPortal(ctx, x, y, this.worldTime);
      else if (kind === 'abyss') drawAbyssGate(ctx, x, y, this.worldTime);
      else drawVoidPortal(ctx, x, y, this.worldTime);
      if (!returning && gate.revealedAt !== undefined && !this.reducedMotion.matches) {
        drawSecretDust(ctx, kind, x, y, this.worldTime - gate.revealedAt);
      }
    }
    const secretGate = this.visibleSecretGate(gates);
    const displayCase = this.gardenDiplomaCase();
    if (displayCase) drawGardenDiplomaCase(ctx, displayCase.x, displayCase.y, this.gardenCompleted, this.worldTime);
    const site = this.currentMonument();
    if (site) drawMonument(ctx, site.monument, site.x, site.y);

    ctx.fillStyle = '#ffe14a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    const interactHint = this.touchLayout.matches ? '' : `[${codeLabel(this.bindings.interact)}] `;
    const gardenSite = this.nearbyGardenSite();
    const diploma = this.nearbyGardenDiploma(displayCase);
    const inscription = this.nearbyMonument(site);
    const throne = this.nearbyAbyssThrone();
    if (throne) {
      ctx.fillStyle = '#d6a5ff';
      ctx.fillText(`${interactHint}HABLAR`, throne.x, throne.y - 77);
    } else if (gardenSite) {
      ctx.fillStyle = GARDEN_RELIC.color;
      ctx.fillText(interactHint + gardenSite.label.toUpperCase(), gardenSite.x, gardenSite.y - 35);
    } else if (diploma) {
      ctx.fillStyle = '#f4c989';
      ctx.fillText(`${interactHint}RECOGER EL TÍTULO`, diploma.x, diploma.y - 26);
    } else if (inscription) {
      ctx.fillStyle = '#e5c183';
      ctx.fillText(`${interactHint}LEER INSCRIPCIÓN`, inscription.x, inscription.y - 118);
    } else if (secretGate && Math.hypot(secretGate.x - p.x, secretGate.y - p.y) < 60) {
      ctx.fillStyle = '#dfb7ff';
      ctx.fillText(interactHint + secretGate.label.toUpperCase(), secretGate.x, secretGate.y - 48);
    } else if (this.portal?.active && Math.hypot(this.portal.x - p.x, this.portal.y - p.y) < 60) {
      const lbl = this.portal.kind === 'final' ? 'PORTAL FINAL' : 'DESCENDER';
      ctx.fillText(interactHint + lbl, this.portal.x, this.portal.y - 42);
    } else if (this.nearestEvent) {
      ctx.fillText(interactHint + this.nearestEvent.instance.name.toUpperCase(), this.nearestEvent.x, this.nearestEvent.y - 28);
    } else if (this.nearestChest && this.closestChestWins) {
      ctx.fillText(`${interactHint}ABRIR ${this.nearestChest.name.toUpperCase()}`, this.nearestChest.x, this.nearestChest.y - 28);
    } else if (this.stackedPickupCount >= 2) {
      const targetY = (this.closestPickup?.y ?? p.y) - 22;
      const targetX = this.closestPickup?.x ?? p.x;
      ctx.fillText(`${interactHint}ELEGIR OBJETO (${this.stackedPickupCount})`, targetX, targetY);
    } else if (this.closestPickup?.kind === 'weapon') {
      const weapon = getWeapon(this.closestPickup.weaponId ?? 'pulse_pistol');
      const action = p.reserveWeaponId ? 'SUSTITUIR ACTIVA' : 'RECOGER ARMA';
      const kind = getWeaponLegacyKind(weapon.baseId);
      const label = kind ? `${action} · ${WEAPON_LEGACIES[kind].shortName.toUpperCase()}` : action;
      ctx.fillText(interactHint + label, this.closestPickup.x, this.closestPickup.y - 22);
    } else if (this.closestPickup?.kind === 'item') {
      ctx.fillText(interactHint + 'EQUIPAR OBJETO', this.closestPickup.x, this.closestPickup.y - 22);
    }

    const room = this.rooms.find((r) => r.id === this.currentRoomId);
    if (room?.status === 'cleared' && room.kind !== 'boss') {
      ctx.fillStyle = 'rgba(0,200,255,0.7)';
      for (const c of this.corridors) {
        if (c.from !== room.id && c.to !== room.id) continue;
        const otherId = c.from === room.id ? c.to : c.from;
        const other = this.rooms.find((r) => r.id === otherId);
        if (!other || other.status === 'active') continue;
        const cx = c.bounds.x + c.bounds.w / 2;
        const cy = c.bounds.y + c.bounds.h / 2;
        const lx = Math.max(room.bounds.x + 40, Math.min(room.bounds.x + room.bounds.w - 40, cx));
        const ly = Math.max(room.bounds.y + 40, Math.min(room.bounds.y + room.bounds.h - 40, cy));
        ctx.fillText('↕ PASILLO', lx, ly);
      }
    }

    ctx.restore();

  }

  private drawGroundAttacks(ctx: CanvasRenderingContext2D) {
    if (!this.enemies.some(enemy => !enemy.dead && (enemy.groundSlam || enemy.groundSlamImpact || enemy.tentacleStrike || enemy.eyeSweep))) return;
    const room = this.rooms.find(room => room.id === this.activeCombatRoomId);
    if (!room) return;
    const { x, y, w, h } = room.bounds;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      if (enemy.groundSlam) drawGroundSlamWarning(ctx, enemy.groundSlam);
      if (enemy.groundSlamImpact) drawGroundSlamImpact(ctx, enemy.groundSlamImpact, this.worldTime);
      if (enemy.tentacleStrike) drawTentacleStrike(ctx, enemy.tentacleStrike);
      if (enemy.eyeSweep) drawEyeSweep(ctx, enemy.eyeSweep);
    }
    ctx.restore();
  }

  private drawChest(ctx: CanvasRenderingContext2D, c: ChestEntity) {
    if (c.defId === this.alternateLayout()?.chest || c.defId === this.alternateLayout()?.bossChest) {
      drawDimensionCache(ctx, c);
      return;
    }
    const spriteIds: Record<string, string> = {
      chest_street: 'chest_common',
      chest_armory: 'chest_rare',
      chest_boss: 'chest_legendary',
      chest_common: 'chest_common',
      chest_rare: 'chest_rare',
      chest_legendary: 'chest_legendary',
    };
    const spriteId = spriteIds[c.defId] ?? c.defId;

    if (
      spriteId &&
      spriteAtlas.drawObject(
        ctx,
        `${spriteId}_${c.opened ? 'open' : 'closed'}`,
        c.x,
        c.y + 12,
        this.worldTime,
      )
    ) {
      return;
    }

    ctx.save();
    ctx.translate(c.x, c.y);
    if (!c.opened) {
      ctx.shadowColor = c.glow;
      ctx.shadowBlur = 16;
      ctx.fillStyle = c.color;
      ctx.fillRect(-16, -12, 32, 24);
      ctx.fillStyle = '#0a0c10';
      ctx.fillRect(-16, -2, 32, 4);
      ctx.fillStyle = '#ffe14a';
      ctx.fillRect(-3, -6, 6, 10);
      ctx.shadowBlur = 0;
    } else {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#555';
      ctx.fillRect(-16, -4, 32, 16);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  private worldPresentation() {
    return this.alternateWorld() ? this.currentBiome : getWorldPresentation(this.mapNumber);
  }

  private alternateWorld() {
    return getAlternateWorld(this.runDirector.getWorldEvent());
  }

  private alternateLayout() {
    const world = this.alternateWorld();
    return world ? ALTERNATE_LAYOUTS[world] : undefined;
  }

  private worldArtId(): string | null {
    const wp = this.worldPresentation();
    return spriteAtlas.hasWorld(wp.id) ? wp.id : null;
  }

  private drawWorldArt(ctx: CanvasRenderingContext2D, worldId: string): boolean {
    if (!spriteAtlas.drawWorldSea(ctx, worldId)) return false;
    for (const r of this.rooms) {
      const b = r.bounds;
      const lit = r.discovered || r.status !== 'locked';
      if (lit && (r.archive || r.minuteTrial || r.quietGarden || r.forgeLegacy || r.echoFamily || r.sunkenVault)) {
        if (r.sunkenVault) drawSunkenVault(ctx, b, this.worldTime);
        else if (r.echoFamily) drawEchoRoom(ctx, b, r.echoFamily);
        else if (r.forgeLegacy) drawForgeRoom(ctx, b, r.forgeLegacy);
        else if (r.quietGarden) this.drawGardenPuzzle(ctx, b);
        else if (r.minuteTrial) drawMinuteRoom(ctx, b);
        else drawArchiveRoom(ctx, b);
        continue;
      }
      if (lit && r.voidVariant) {
        drawCorruptedRoom(ctx, r);
        continue;
      }
      if (!spriteAtlas.drawWorldIsland(ctx, worldId, b, r.id)) return false;
      if (lit && r.kind !== 'portal' && r.kind !== 'boss') {
        spriteAtlas.drawWorldProps(ctx, worldId, b, r.id);
      }
      if (!lit) {
        const isl = spriteAtlas.worldIslandRect(worldId, b);
        if (isl) {
          ctx.fillStyle = 'rgba(7,9,14,0.86)';
          ctx.fillRect(isl.x + 22, isl.y + 22, isl.w - 44, isl.h - 44);
        }
      }
    }
    const allBounds = [...this.rooms.map((r) => r.bounds), ...this.corridors.map((c) => c.bounds)];
    for (const c of this.corridors) {
      const b = c.bounds;
      const others = allBounds.filter((x) => x !== b);
      spriteAtlas.drawWorldBridge(ctx, worldId, b, others);
    }
    for (const r of this.rooms) {
      const b = r.bounds;
      const lit = r.discovered || r.status !== 'locked';
      if (lit && r.kind !== 'portal') {
        ctx.fillStyle = 'rgba(226,232,240,0.35)';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(r.label.toUpperCase(), b.x + 16, b.y + 28);
      }
    }
    return true;
  }

  private drawDoors(ctx: CanvasRenderingContext2D) {
    const doors = new Map<string, RoomDoor>();
    for (const corridor of this.corridors) {
      const from = this.rooms.find(room => room.id === corridor.from)!;
      const to = this.rooms.find(room => room.id === corridor.to)!;
      const open = this.isConnectionOpen(from, to);
      for (const room of [from, to]) {
        for (const door of getRoomDoors(corridor.bounds, room.bounds, open)) {
          const key = `${room.id}:${door.vertical}:${door.edge}:${door.center}`;
          doors.set(key, mergeRoomDoor(doors.get(key), door));
        }
      }
    }
    for (const door of doors.values()) drawRoomDoor(ctx, door);
  }

  private drawGardenPuzzle(ctx: CanvasRenderingContext2D, bounds: RoomBounds) {
    drawQuietGarden(ctx, bounds, this.gardenSequence, this.gardenReadClues, this.gardenCompleted,
      this.gardenFailedUntil > this.worldTime, this.reducedMotion.matches ? 0 : this.worldTime);
  }

  private drawWorld(ctx: CanvasRenderingContext2D) {
    const abyss = this.abyssRoom();
    if (abyss) {
      drawTrueAbyss(ctx, abyss.bounds, this.worldTime, this.abyssRevealed, this.characterId === KRONOS_ID);
      return;
    }
    const world = this.alternateWorld();
    if (world) {
      const drawTerrain = world === 'world_changed' ? drawChangedTerrain : drawDimensionTerrain;
      drawTerrain(ctx, this.currentBiome.theme, this.rooms, this.corridors, {
        x: this.camera.x - window.innerWidth / 2 - 24, y: this.camera.y - window.innerHeight / 2 - 24,
        w: window.innerWidth + 48, h: window.innerHeight + 48,
      });
      this.drawDoors(ctx);
      return;
    }
    const artId = this.worldArtId();
    if (artId && this.drawWorldArt(ctx, artId)) {
      this.drawDoors(ctx);
      return;
    }

    const bt = this.currentBiome?.theme;
    ctx.fillStyle = '#07090e';
    ctx.fillRect(-200, -200, this.worldW + 400, this.worldH + 400);

    for (const c of this.corridors) {
      const from = this.rooms.find((r) => r.id === c.from)!;
      const to = this.rooms.find((r) => r.id === c.to)!;
      const open = this.isConnectionOpen(from, to);
      const b = c.bounds;
      const vertical = b.h > b.w;
      ctx.fillStyle = open ? (bt?.corridorColor ?? '#12161f') : '#0b0d12';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = open ? (bt?.wallColor ?? 'rgba(255,204,0,0.35)') : 'rgba(80,80,90,0.4)';
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      if (open) {
        ctx.strokeStyle = bt?.primaryColor ?? 'rgba(255,204,0,0.25)';
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        if (vertical) {
          ctx.moveTo(b.x + b.w / 2, b.y + 8);
          ctx.lineTo(b.x + b.w / 2, b.y + b.h - 8);
        } else {
          ctx.moveTo(b.x + 8, b.y + b.h / 2);
          ctx.lineTo(b.x + b.w - 8, b.y + b.h / 2);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    for (const room of this.rooms) {
      const b = room.bounds;
      const lit = room.discovered || room.status !== 'locked';
      ctx.fillStyle = lit ? (bt?.floorColor ?? '#141722') : '#0c0e14';
      ctx.fillRect(b.x, b.y, b.w, b.h);

      if (lit) {
        ctx.strokeStyle = bt?.primaryColor ?? 'rgba(255,204,0,0.07)';
        ctx.lineWidth = 1;
        for (let gx = b.x; gx < b.x + b.w; gx += 80) {
          ctx.beginPath();
          ctx.moveTo(gx, b.y);
          ctx.lineTo(gx, b.y + b.h);
          ctx.stroke();
        }
        for (let gy = b.y; gy < b.y + b.h; gy += 80) {
          ctx.beginPath();
          ctx.moveTo(b.x, gy);
          ctx.lineTo(b.x + b.w, gy);
          ctx.stroke();
        }
      }

      if (lit && room.kind !== 'portal' && room.kind !== 'boss') {
        ctx.fillStyle = bt?.wallFillColor ?? '#1a1e2e';
        const blocks = [
          [b.x + 40, b.y + 40, 90, 60],
          [b.x + b.w - 140, b.y + 40, 100, 70],
          [b.x + 40, b.y + b.h - 110, 110, 70],
          [b.x + b.w - 150, b.y + b.h - 120, 100, 80],
        ];
        for (const [bx, by, bw, bh] of blocks) {
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = bt?.primaryColor ?? 'rgba(0,200,255,0.12)';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, bh);
        }
      }

      if (lit && room.sunkenVault) drawSunkenVault(ctx, b, this.worldTime);
      else if (lit && room.echoFamily) drawEchoRoom(ctx, b, room.echoFamily);
      else if (lit && room.forgeLegacy) drawForgeRoom(ctx, b, room.forgeLegacy);
      else if (lit && room.quietGarden) this.drawGardenPuzzle(ctx, b);
      else if (lit && room.minuteTrial) drawMinuteRoom(ctx, b);
      else if (lit && room.archive) drawArchiveRoom(ctx, b);
      else if (lit && room.voidVariant) drawCorruptedRoom(ctx, room);
      if (lit && room.kind !== 'portal') {
        ctx.fillStyle = 'rgba(226,232,240,0.35)';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(room.label.toUpperCase(), b.x + 16, b.y + 28);
      }
    }
    this.drawDoors(ctx);
  }

  private drawShape(ctx: CanvasRenderingContext2D, shape: string, size: number) {
    ctx.beginPath();
    switch (shape) {
      case 'triangle':
        ctx.moveTo(size, 0);
        ctx.lineTo(-size * 0.7, size * 0.7);
        ctx.lineTo(-size * 0.7, -size * 0.7);
        break;
      case 'square':
        ctx.rect(-size * 0.75, -size * 0.75, size * 1.5, size * 1.5);
        break;
      case 'diamond':
        ctx.moveTo(0, -size);
        ctx.lineTo(size, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size, 0);
        break;
      case 'hexagon': {
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const x = Math.cos(a) * size;
          const y = Math.sin(a) * size;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        break;
      }
      case 'circle_pulse':
      case 'circle':
      default:
        ctx.arc(0, 0, size * 0.85, 0, Math.PI * 2);
        break;
    }
    ctx.closePath();
    ctx.fill();
  }
}

export type { CharacterDef, GeneratedWeapon, ChestDef };

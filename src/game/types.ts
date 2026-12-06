import type { NeonBeatPattern, PlasmaFanPattern, RangedAim } from './rangedCombat';
import type { GroundSlam, GroundSlamImpact, GroundSlamPattern } from './groundSlam';
import type { TentaclePattern, TentacleStrike } from './tentacleStrike';
import type { EyeSweep, EyeSweepPattern } from './eyeSweep';
import type { EnemyEvade, EvadePattern } from './enemyEvade';
import type { WorldEventDef } from '../content/worldEvents';
import type { MythicPower } from '../content/mythicWeapons';
import type { WeaponLegacyKind } from '../content/weaponLegacies';
import type { RelicFamily } from '../content/relicFamilies';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  color: string;
  size: number;
  pierce: number;
  pierced: Set<number>;
  life: number;
  owner: 'player' | 'enemy';
  /** Shared by the pellets of a boss attack so the wave can only hit once. */
  enemyVolley?: { hitPlayer: boolean };
  /** Solo visual: clave del sprite de proyectil (baseId del arma o id de enemigo). */
  sprite?: string;
  _bounceCount?: number;
  _explosionRadius?: number;
  /** Affix carry-over so hit resolution can apply effects generically. */
  _lifesteal?: number;
  _element?: 'fire' | 'ice' | 'electric' | 'toxic' | 'radiant' | 'dark' | 'bleed';
  _elementChance?: number;
  _chain?: number;
  _chainChance?: number;
  /** Set when this projectile is a critical hit — used by the bleed skill. */
  _isCrit?: boolean;
  mythicPower?: MythicPower;
  hunterFollowUp?: boolean;
  arcaneEcho?: 'normal' | 'ancestral';
}

export interface EnemyEntity {
  id: number;
  defId: string;
  characterId: string;
  weaponId: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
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
  attackTimer: number;
  detectionDelay?: number;
  mythicParalysisUntil?: number;
  evadePattern?: EvadePattern;
  evadeCooldown?: number;
  evade?: EnemyEvade;
  aimSeconds?: number;
  rangedAim?: RangedAim;
  plasmaFan?: PlasmaFanPattern;
  neonBeat?: NeonBeatPattern;
  neonOffbeat?: boolean;
  tentaclePattern?: TentaclePattern;
  tentacleStrike?: TentacleStrike;
  tentaclesNext?: boolean;
  eyeSweepPattern?: EyeSweepPattern;
  eyeSweep?: EyeSweep;
  eyeSweepReverse?: boolean;
  groundSlamPattern?: GroundSlamPattern;
  groundSlam?: GroundSlam;
  groundSlamImpact?: GroundSlamImpact;
  projectile?: { speed: number; color: string; size: number };
  explosionRadius?: number;
  hitFlash: number;
  spawnAnim: number;
  isBoss: boolean;
  royalFury?: boolean;
  champion?: boolean;
  dead?: boolean;
  /** Affix-driven status effects (generic, engine-handled). */
  burnTimer?: number;
  burnDps?: number;
  poisonTimer?: number;
  poisonDps?: number;
  bleedTimer?: number;
  bleedDps?: number;
  slowTimer?: number;
  /** Boss phase tracking (set by engine, data-driven). */
  currentPhase?: number;
  phaseInvuln?: number;
}

export interface PickupEntity {
  id: number;
  x: number;
  y: number;
  kind: 'heal' | 'score' | 'weapon' | 'shield' | 'item' | 'relic';
  color: string;
  value: number;
  weaponId?: string;
  itemId?: string;
  bob: number;
  life: number;
}

export interface NearbyPickupEntry {
  id: number;
  kind: 'weapon' | 'item';
  name: string;
  color: string;
  rarity: string;
  slot?: EquipSlot;
  setId?: string;
  description?: string;
}

export interface ChestEntity {
  id: number;
  defId: string;
  x: number;
  y: number;
  opened: boolean;
  abyssSealStartedAt?: number;
  color: string;
  glow: string;
  name: string;
  roomId: number;
}

export interface RoomBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type RoomKind = 'start' | 'combat' | 'treasure' | 'boss' | 'portal' | 'event';

export interface RoomNode {
  id: number;
  kind: RoomKind;
  bounds: RoomBounds;
  status: 'locked' | 'active' | 'cleared';
  discovered: boolean;
  connections: number[];
  label: string;
  eventId?: string;
  voidVariant?: 'corrupted' | 'sanctum';
  secretBoss?: boolean;
  archive?: boolean;
  minuteTrial?: boolean;
  quietGarden?: boolean;
  forgeLegacy?: WeaponLegacyKind;
  echoFamily?: RelicFamily;
  sunkenVault?: boolean;
  monumentId?: string;
  trueAbyss?: boolean;
  activatedAt?: number;
}

export interface CorridorNode {
  id: number;
  from: number;
  to: number;
  bounds: RoomBounds;
}

export interface MinimapData {
  rooms: Array<{
    id: number;
    kind: RoomKind;
    bounds: RoomBounds;
    status: RoomNode['status'];
    discovered: boolean;
    label: string;
    pendingInscription: boolean;
    revealedSecretEntrance: boolean;
  }>;
  corridors: Array<{
    from: number;
    to: number;
    bounds: RoomBounds;
    discovered: boolean;
  }>;
  currentRoomId: number;
  player: { x: number; y: number };
  biomeBg?: string;
  biomeRoomColor?: string;
}

export type EventAction =
  | { kind: 'stat_mod'; stat: string; op: 'add' | 'mult'; val: number }
  | { kind: 'add_gold'; value: number }
  | { kind: 'lose_gold'; value: number }
  | { kind: 'heal'; value: number }
  | { kind: 'lose_hp_pct'; value: number }
  | { kind: 'spawn_chest'; chestId: string }
  | { kind: 'drop_weapon'; weaponGenId: string; baseId: string; color: string }
  | { kind: 'drop_equipment'; equipGenId: string; color: string };

export interface EventOption {
  label: string;
  description: string;
  color: string;
  actions: EventAction[];
  costGold?: number;
  costHpPct?: number;
}

export interface EventInstance {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  type: string;
  presentation?: 'kronos-stock';
  options?: EventOption[];
  combatRules?: {
    isCursed: boolean;
    timeLimit?: number;
    noDamage?: boolean;
    rewardChest: string;
    waveCount: number;
  };
}

export interface InteractiveEventEntity {
  id: number;
  x: number;
  y: number;
  instance: EventInstance;
  active: boolean;
  departedAt?: number;
}

export type InputAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'interact'
  | 'attack'
  | 'ultimate'
  | 'dash'
  | 'swapWeapon'
  | 'pause'
  | 'openBuild'
  | 'openMap';

export type KeyBindings = Record<InputAction, string>;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export type EquipSlot = 'helm' | 'chest' | 'pants' | 'boots';

export interface PlayerState {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  speed: number;
  armor: number;
  critChance: number;
  facingX: number;
  facingY: number;
  isDashing: boolean;
  dashTime: number;
  dashCooldown: number;
  dashCooldownMax: number;
  xp: number;
  level: number;
  xpToNext: number;
  weaponId: string;
  reserveWeaponId: string | null;
  fireCooldown: number;
  invuln: number;
  color: string;
  glow: string;
  name: string;
  damageMult: number;
  speedMult: number;
  spreadMult: number;
  goldMult: number;
  pierceBonus: number;
  countBonus: number;
  lifesteal: number;
  fireRateMult: number;
  projectileSizeBonus: number;
  bounceBonus: number;
  explosionBonus: number;
  /** One item id per slot, null = empty */
  equipment: Record<EquipSlot, string | null>;
  /** Crit damage multiplier (default 2, can be boosted by sets) */
  critDamageMult: number;
  /** Multiplies the DPS of burn/poison applied by weapons with those
   *  elemental affixes (set by skills like "+30% burn damage"). */
  energyRegenBonus: number;
  burnDpsMult: number;
  poisonDpsMult: number;
}

export interface PortalEntity {
  x: number;
  y: number;
  active: boolean;
  kind: 'descent' | 'final';
}

export interface GameStats {
  inAbyss?: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  level: number;
  xp: number;
  xpToNext: number;
  dashPct: number;
  ultimateCooldown?: number;
  ultimateEnergyCost?: number;
  ultimatePositionBlock?: 'dash' | 'corridor';
  energy?: number;
  maxEnergy?: number;
  ultimateShield?: number;
  score: number;
  wave: number;
  kills: number;
  combo: number;
  multiplier: number;
  weaponName: string;
  weaponColor: string;
  stackedPickupCount: number;
  boss?: { name: string; hp: number; maxHp: number; phase?: string } | null;
  weaponPrompt?: { name: string; color: string } | null;
  itemPrompt?: { name: string; color: string } | null;
  chestPrompt?: { name: string; color: string } | null;
  portalPrompt?: { kind: string } | null;
  ended: 'victory' | 'defeat' | null;
  /** Monedero actual de la partida (baja al gastar en mercaderes). */
  goldEarned: number;
  /** Oro acumulado ganado en la partida; es la base del premio de monedas roguelite. */
  goldGross?: number;
  victoryGoldBonus?: number;
  bossSequence?: { current: number; total: number; nextIn?: number };
  currentRoomLabel: string;
  roomsCleared: number;
  roomsTotal: number;
  mapNumber: number;
  totalMaps: number;
  /** Endless cycle (1 = first pass through the maps). */
  cycle?: number;
  biomeName: string;
  biomeIcon: string;
  biomeColor: string;
  worldEvent?: Pick<WorldEventDef, 'id' | 'name' | 'description' | 'color'>;
  minimap: MinimapData | null;
  build: BuildStats | null;
  eventPrompt?: { name: string; color: string } | null;
  activeChallenge?: { desc: string; failed: boolean; time?: number } | null;
}

export interface BuildItemEntry {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  rarity: string;
  slot: EquipSlot;
  mods: Array<{ stat: string; op: string; value: number; label: string }>;
  setId?: string;
}

export interface ActiveSetInfo {
  setId: string;
  name: string;
  color: string;
  equipped: number;
  bonuses: Array<{
    pieces: number;
    description: string;
    active: boolean;
    special?: string;
  }>;
  synergyDescription?: string;
  synergyActive?: boolean;
  playstyle: string;
  strengths: string[];
  weaknesses: string[];
  counterSynergy?: {
    weaponTags?: string[];
    affixIds?: string[];
    element?: string;
    damageMult?: number;
    description: string;
  };
  counterSynergyActive?: boolean;
}

export interface BuildStats {
  name: string;
  color: string;
  hp: number;
  maxHp: number;
  shield: number;
  speed: number;
  armor: number;
  critChance: number;
  critDamageMult: number;
  damageMult: number;
  speedMult: number;
  pierceBonus: number;
  countBonus: number;
  lifesteal: number;
  fireRateMult: number;
  projectileSizeBonus: number;
  bounceBonus: number;
  explosionBonus: number;
  level: number;
  xp: number;
  xpToNext: number;
  weaponId: string;
  weaponName: string;
  weaponColor: string;
  weaponRarity: string;
  reserveWeaponName: string | null;
  reserveWeaponBaseId: string | null;
  canRestoreDivineHand: boolean;
  weaponAffixName?: string;
  weaponAffixColor?: string;
  weaponAffixDescription?: string;
  weaponDamage: number;
  weaponFireRate: number;
  weaponCount: number;
  weaponPierce: number;
  weaponSpread: number;
  weaponTags: string[];
  weaponBurst?: number;
  weaponBounce?: number;
  weaponExplosion?: number;
  weaponLifetime?: number;
  weaponSizeMult?: number;
  hasNearbyWeapon: boolean;
  nearbyWeaponName?: string;
  equippedItems: BuildItemEntry[];
  maxItemSlots: number;
  activeSets: ActiveSetInfo[];
  dragonWeapons: string[];
  voidWeapons: string[];
  hunterWeapons: string[];
  berserkerWeapons: string[];
  arcaneWeapons: string[];
  colossusWeapons: string[];
  colossusShieldCooldown: number | null;
  colossusGuardCooldown: number | null;
  berserkerRage: boolean;
  legacyRelics: string[];
  collectedRelicIds: string[];
  ancestralResonanceId: string | null;
  ancestralFuryRemaining: number;
  ancestralArcaneEchoes: number;
  ancestralRampartRemaining: number;
  resonanceBosses: string[];
  resonanceOwnedPets: string[];
  availableResonanceIds: string[];
  upgrades: string[];
}

export interface ItemPickupData {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  rarity: string;
  slot: EquipSlot;
  mods: Array<{ stat: string; op: string; value: number; label: string }>;
  setId?: string;
}

export interface SkillChoice {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: string;
}

export type GameScreen =
  | 'menu'
  | 'chars'
  | 'bus'
  | 'credits'
  | 'chronicles'
  | 'hispania-history'
  | 'faction'
  | 'armory'
  | 'bestiary'
  | 'museum'
  | 'shop'
  | 'casino'
  | 'pets'
  | 'gacha'
  | 'controls'
  | 'scores'
  | 'options'
  | 'ascension'
  | 'playing'
  | 'paused'
  | 'build'
  | 'map'
  | 'levelup'
  | 'gameover'
  | 'victory'
  | 'itempickup'
  | 'pickupchoice'
  | 'event'
  | 'audience'
  | 'garden-note'
  | 'monument';


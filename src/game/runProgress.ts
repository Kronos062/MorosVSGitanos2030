import { WEAPON_LEGACIES, type WeaponLegacyKind } from '../content/weaponLegacies';
import { checkAchievements, type AchievementFlags, type RunAchievementMilestones } from './achievements';

export const LEGACY_KINDS = Object.keys(WEAPON_LEGACIES) as WeaponLegacyKind[];
export const LEGACY_LEVEL_MS = 5 * 60 * 1000;

export function formatPlaytime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${hours.toLocaleString('es-ES')} h ${minutes} min` : `${minutes} min ${seconds % 60} s`;
}

export type RunOrigin = 'public' | 'manual-seed' | 'debug';

export type LegacyPlaytime = Partial<Record<WeaponLegacyKind, number>>;

/** Cumulative values since departure, including any previous Endless cycles. */
export interface RunSnapshot {
  /** Absent in snapshots stored before runs recorded their origin. */
  origin?: RunOrigin;
  playedMs: number;
  kills: number;
  bosses: number;
  gold: number;
  cycle: number;
  won: boolean;
  legacyMs: LegacyPlaytime;
  milestones?: RunAchievementMilestones;
}

export interface RunProgress {
  runs: number;
  wins: number;
  playedMs: number;
  kills: number;
  bosses: number;
  gold: number;
  bestCycle: number;
  legacyMs: LegacyPlaytime;
  characterRuns: Record<string, number>;
  achievements: AchievementFlags;
  /** Only the latest run can resume into Endless. Its checkpoint prevents double awards. */
  latest: { id: string; snapshot: RunSnapshot } | null;
}

export function newRunProgress(): RunProgress {
  return { runs: 0, wins: 0, playedMs: 0, kills: 0, bosses: 0, gold: 0, bestCycle: 0, legacyMs: {}, characterRuns: {}, achievements: {}, latest: null };
}

const delta = (current: number, previous = 0) => Math.max(0, current - previous);
const total = (prior: number, increase: number) => Math.min(Number.MAX_SAFE_INTEGER, prior + increase);

export function registerRunSnapshot(progress: RunProgress, id: string, characterId: string, snapshot: RunSnapshot) {
  const previous = progress.latest?.id === id ? progress.latest.snapshot : undefined;
  const goldDelta = delta(snapshot.gold, previous?.gold);
  const wonNow = snapshot.won && !previous?.won;
  const legacyMs: LegacyPlaytime = { ...progress.legacyMs };
  const checkpointLegacy: LegacyPlaytime = { ...previous?.legacyMs };
  for (const kind of LEGACY_KINDS) {
    const time = snapshot.legacyMs[kind] ?? 0;
    if (time <= (checkpointLegacy[kind] ?? 0)) continue;
    legacyMs[kind] = total(legacyMs[kind] ?? 0, delta(time, checkpointLegacy[kind]));
    checkpointLegacy[kind] = time;
  }
  const wins = total(progress.wins, wonNow ? 1 : 0);
  const bestCycle = Math.max(progress.bestCycle, snapshot.cycle);
  const next: RunProgress = {
    runs: total(progress.runs, previous ? 0 : 1),
    wins,
    playedMs: total(progress.playedMs, delta(snapshot.playedMs, previous?.playedMs)),
    kills: total(progress.kills, delta(snapshot.kills, previous?.kills)),
    bosses: total(progress.bosses, delta(snapshot.bosses, previous?.bosses)),
    gold: total(progress.gold, goldDelta),
    bestCycle,
    legacyMs,
    characterRuns: previous ? progress.characterRuns : {
      ...progress.characterRuns, [characterId]: total(progress.characterRuns[characterId] ?? 0, 1),
    },
    achievements: checkAchievements(progress.achievements, wins, bestCycle, snapshot.milestones),
    latest: {
      id,
      snapshot: {
        playedMs: Math.max(snapshot.playedMs, previous?.playedMs ?? 0),
        kills: Math.max(snapshot.kills, previous?.kills ?? 0),
        bosses: Math.max(snapshot.bosses, previous?.bosses ?? 0),
        gold: Math.max(snapshot.gold, previous?.gold ?? 0),
        cycle: Math.max(snapshot.cycle, previous?.cycle ?? 0),
        won: snapshot.won || previous?.won === true,
        legacyMs: checkpointLegacy,
      },
    },
  };
  return { next, goldDelta };
}

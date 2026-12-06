import { LEGACY_RELICS } from '../content/items';
import { SECRET_DISCOVERIES } from '../content/secretDiscoveries';
import { NARRATIVE_ACHIEVEMENTS, type NarrativeAchievementId } from '../content/narrativeAchievements';
import { getWeaponLegacyKind, WEAPON_LEGACIES, type WeaponLegacyKind } from '../content/weaponLegacies';

export type AchievementId =
  | 'first_victory' | 'endless_cycle' | 'single_legacy' | 'complete_build' | 'all_legacies' | 'quiet_sun'
  | 'secret_first_find' | 'secret_collection'
  | NarrativeAchievementId | 'abyss_open' | 'abyss_revealed' | 'abyss_first_win' | 'abyss_homecoming'
  | `legacy_${WeaponLegacyKind}`;

export type AchievementFlags = Partial<Record<AchievementId, true>>;

export interface RunAchievementMilestones {
  completedLegacies: WeaponLegacyKind[];
  monoLegacyVictory: boolean;
  finalBossWithCompleteBuild: boolean;
  secretSunDefeated?: boolean;
}

interface AchievementDef {
  id: AchievementId;
  name: string;
  description: string;
  legacy?: WeaponLegacyKind;
  hidden?: boolean;
}

const LEGACY_ACHIEVEMENTS = (Object.keys(WEAPON_LEGACIES) as WeaponLegacyKind[]).map((legacy) => ({
  id: `legacy_${legacy}` as const,
  name: WEAPON_LEGACIES[legacy].name,
  description: 'Reúne cinco armas distintas de este legado en una partida.',
  legacy,
}));

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first_victory', name: 'Última parada', description: 'Consigue tu primera victoria.' },
  { id: 'endless_cycle', name: 'Una vuelta más', description: 'Llega al segundo ciclo de Endless y registra el resultado.' },
  ...LEGACY_ACHIEVEMENTS,
  { id: 'all_legacies', name: 'Maestría de los seis', description: 'Completa los seis legados a lo largo de tus partidas.' },
  { id: 'single_legacy', name: 'Fiel a un legado', description: 'Gana una partida atacando únicamente con armas de un mismo legado.' },
  { id: 'complete_build', name: 'Build completa', description: 'Derrota al jefe del último mapa con un arma de un legado en mano, cinco armas distintas de ese legado registradas y su reliquia activa.' },
  { id: 'quiet_sun', name: 'El sol también se apaga', description: 'Derrota al Sol Hueco tras la última puerta del Faro.', hidden: true },
  { id: 'secret_first_find', name: 'Tras la pared', description: 'Registra tu primera reliquia de las salas secretas de la ruta normal.' },
  { id: 'secret_collection', name: 'Cartógrafo de lo oculto', description: 'Registra las seis reliquias de las salas secretas de la ruta normal.', hidden: true },
  ...NARRATIVE_ACHIEVEMENTS,
  { id: 'abyss_open', name: 'Más allá de lo imposible', description: 'Supera Ocaso Final, la décima dificultad.' },
  { id: 'abyss_revealed', name: 'El Dios sin Corona', description: 'Descubre quién ha estado escribiendo tu historia.', hidden: true },
  { id: 'abyss_first_win', name: 'El poder del Abismo', description: 'Gana una partida jugando con Kronos.', hidden: true },
  { id: 'abyss_homecoming', name: 'Desde el otro lado', description: 'Regresa al verdadero Abismo jugando con Kronos.', hidden: true },
];

export function checkNarrativeAchievements(existing: AchievementFlags, monuments: Readonly<Record<string, boolean>>) {
  const next = { ...existing };
  const count = Object.values(monuments).filter(Boolean).length;
  for (const achievement of NARRATIVE_ACHIEVEMENTS) {
    const earned = 'count' in achievement ? count >= achievement.count : achievement.entries.every(id => monuments[id]);
    if (earned) next[achievement.id] = true;
  }
  return next;
}

export function checkSecretDiscoveries(existing: AchievementFlags, relics: Readonly<Record<string, boolean>>): AchievementFlags {
  const found = SECRET_DISCOVERIES.filter(({ relic }) => relics[relic.id] === true).length;
  if (!found) return existing;
  return {
    ...existing,
    secret_first_find: true,
    ...(found === SECRET_DISCOVERIES.length ? { secret_collection: true as const } : {}),
  };
}

/** Records the legacy of the weapons actually fired. False means this run used mixed or unaligned weapons. */
export function trackFiredLegacy(previous: WeaponLegacyKind | false | null, baseWeaponId: string): WeaponLegacyKind | false {
  if (previous === false) return false;
  const legacy = getWeaponLegacyKind(baseWeaponId);
  return legacy && (previous === null || previous === legacy) ? legacy : false;
}

export function hasCompleteLegacyBuild(baseWeaponId: string, weapons: (kind: WeaponLegacyKind) => number, relics: ReadonlySet<string>) {
  const legacy = getWeaponLegacyKind(baseWeaponId);
  return legacy !== undefined && weapons(legacy) >= 5 &&
    LEGACY_RELICS.some(relic => relic.legacy === legacy && relics.has(relic.id));
}

export function checkAchievements(
  existing: AchievementFlags, wins: number, bestCycle: number, milestones?: RunAchievementMilestones,
): AchievementFlags {
  const next = { ...existing };
  if (wins > 0) next.first_victory = true;
  if (bestCycle >= 2) next.endless_cycle = true;
  if (milestones?.monoLegacyVictory) next.single_legacy = true;
  if (milestones?.finalBossWithCompleteBuild) next.complete_build = true;
  if (milestones?.secretSunDefeated) next.quiet_sun = true;
  for (const kind of milestones?.completedLegacies ?? []) next[`legacy_${kind}`] = true;
  if (LEGACY_ACHIEVEMENTS.every(({ id }) => next[id])) next.all_legacies = true;
  return next;
}

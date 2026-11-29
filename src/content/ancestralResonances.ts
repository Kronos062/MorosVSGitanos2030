import data from './ancestralResonances.json';
import { WEAPON_LEGACIES, type WeaponLegacyKind } from './weaponLegacies';

export const ANCESTRAL_RESONANCES = data
  .filter(entry => Object.prototype.hasOwnProperty.call(WEAPON_LEGACIES, entry.requires.legacy))
  .map(entry => ({ ...entry, requires: { ...entry.requires, legacy: entry.requires.legacy as WeaponLegacyKind } }));
export type AncestralResonance = (typeof ANCESTRAL_RESONANCES)[number];

export function findAncestralResonance(
  weaponCount: (legacy: WeaponLegacyKind) => number,
  relicIds: ReadonlySet<string>,
  petId: string | null,
  defeatedBosses: ReadonlySet<string>,
) {
  return ANCESTRAL_RESONANCES.find(({ requires }) =>
    weaponCount(requires.legacy) >= requires.pieces &&
    relicIds.has(requires.relicId) &&
    petId === requires.petId &&
    defeatedBosses.has(requires.bossId)
  );
}

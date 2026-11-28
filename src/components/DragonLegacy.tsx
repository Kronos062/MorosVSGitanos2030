import { getBaseWeapon } from '../content/weapons';
import { WEAPON_LEGACIES, type WeaponLegacyKind } from '../content/weaponLegacies';
import '../styles/dragon-legacy.css';

export function DragonMark() {
  return <span className="dragon-mark" aria-hidden="true" />;
}

export function VoidMark() {
  return <span className="void-mark" aria-hidden="true" />;
}

export function LegacyMark({ kind }: { kind: WeaponLegacyKind }) {
  if (kind === 'dragon') return <DragonMark />;
  if (kind === 'void') return <VoidMark />;
  return <span className="hunter-mark" aria-hidden="true" />;
}

export function LegacyProgress({ weapons, kind }: { weapons: string[]; kind: WeaponLegacyKind }) {
  const pieces = Math.min(weapons.length, 5);
  const { name, bonuses } = WEAPON_LEGACIES[kind];
  return <section className="dragon-legacy" data-kind={kind} aria-label={name}>
    <h3><LegacyMark kind={kind} /> {name} · {pieces}/5</h3>
    <p>{weapons.length ? weapons.map(id => getBaseWeapon(id).name).join(' · ') : 'Recoge armas distintas de este legado durante la partida.'}</p>
    <ul>
      {bonuses.map(bonus => <li key={bonus.pieces} data-active={pieces >= bonus.pieces}>
        <strong>{bonus.pieces} armas</strong> · {bonus.name}
      </li>)}
    </ul>
  </section>;
}

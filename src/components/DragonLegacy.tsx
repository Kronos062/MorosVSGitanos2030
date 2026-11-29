import { LEGACY_RELICS } from '../content/items';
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
  return <span className={kind + '-mark'} aria-hidden="true" />;
}

export function LegacyProgress({ weapons, kind, ownedRelics }: {
  weapons: string[];
  kind: WeaponLegacyKind;
  ownedRelics: string[];
}) {
  const pieces = Math.min(weapons.length, 5);
  const { name, bonuses } = WEAPON_LEGACIES[kind];
  const relic = LEGACY_RELICS.find(item => item.legacy === kind);
  const relicState = relic && ownedRelics.includes(relic.id) ? 'Recogida' : pieces > 0 ? 'Puede aparecer' : 'Requiere un arma del legado';
  return <section className="dragon-legacy" data-kind={kind} aria-label={name}>
    <h3><LegacyMark kind={kind} /> {name} · {pieces}/5</h3>
    <p>{weapons.length ? weapons.map(id => getBaseWeapon(id).name).join(' · ') : 'Recoge armas distintas de este legado durante la partida.'}</p>
    <ul>
      {bonuses.map(bonus => <li key={bonus.pieces} data-active={pieces >= bonus.pieces}>
        <strong>{bonus.pieces} armas</strong> · {bonus.name}
      </li>)}
    </ul>
    {relic && <div className="legacy-relic">
      <img src={import.meta.env.BASE_URL + 'assets/sprites/objects/' + relic.id + '.png'} alt="" width={36} height={36} />
      <div>
        <strong>{relic.name}</strong> <small>{relicState}</small>
        <p>{relic.description}</p>
      </div>
    </div>}
  </section>;
}

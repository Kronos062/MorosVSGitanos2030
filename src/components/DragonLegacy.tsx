import { getBaseWeapon } from '../content/weapons';
import { DRAGON_BONUSES, DRAGON_NAME, VOID_BONUSES, VOID_NAME } from '../content/weaponLegacies';
import '../styles/dragon-legacy.css';

export function DragonMark() {
  return <span className="dragon-mark" aria-hidden="true" />;
}

export function VoidMark() {
  return <span className="void-mark" aria-hidden="true" />;
}

export function LegacyProgress({ weapons, kind }: { weapons: string[]; kind: 'dragon' | 'void' }) {
  const pieces = Math.min(weapons.length, 5);
  const dragon = kind === 'dragon';
  const name = dragon ? DRAGON_NAME : VOID_NAME;
  return <section className="dragon-legacy" data-kind={kind} aria-label={name}>
    <h3>{dragon ? <DragonMark /> : <VoidMark />} {name} · {pieces}/5</h3>
    <p>{weapons.length ? weapons.map(id => getBaseWeapon(id).name).join(' · ') : 'Recoge armas distintas de este legado durante la partida.'}</p>
    <ul>
      {(dragon ? DRAGON_BONUSES : VOID_BONUSES).map(bonus => <li key={bonus.pieces} data-active={pieces >= bonus.pieces}>
        <strong>{bonus.pieces} armas</strong> · {bonus.name}
      </li>)}
    </ul>
  </section>;
}

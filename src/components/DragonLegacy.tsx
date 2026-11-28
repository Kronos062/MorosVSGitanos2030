import { getBaseWeapon } from '../content/weapons';
import { DRAGON_BONUSES, DRAGON_NAME } from '../content/weaponLegacies';
import '../styles/dragon-legacy.css';

export function DragonMark() {
  return <span className="dragon-mark" aria-hidden="true" />;
}

export function DragonLegacy({ weapons }: { weapons: string[] }) {
  const pieces = Math.min(weapons.length, 5);
  return <section className="dragon-legacy" aria-label={DRAGON_NAME}>
    <h3><DragonMark /> {DRAGON_NAME} · {pieces}/5</h3>
    <p>{weapons.length ? weapons.map(id => getBaseWeapon(id).name).join(' · ') : 'Recoge armas del Dragón distintas en esta partida.'}</p>
    <ul>
      {DRAGON_BONUSES.map(bonus => <li key={bonus.pieces} data-active={pieces >= bonus.pieces}>
        <strong>{bonus.pieces} armas</strong> · {bonus.name}
      </li>)}
    </ul>
  </section>;
}

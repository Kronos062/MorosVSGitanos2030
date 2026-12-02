import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PET_RARITY_COLORS, PET_RARITY_NAMES, type PetDef } from '../content/pets';
import { audio } from '../game/audio';
import { PET_DUPLICATE_REFUND, PET_GACHA_POOL, PET_GACHA_TOTAL, PET_ROLL_PRICE } from '../game/lobbyEconomy';
import { PetPortrait } from './PetPortrait';
import '../styles/lobby-economy.css';
import '../styles/gacha.css';

type PetDraw = { pet: PetDef; refund: number };
type Props = {
  gold: number;
  ownedPets: Readonly<Record<string, boolean>>;
  onDraw: () => PetDraw | null;
  onClose: () => void;
};

const REVEAL_MS = 1950;
const percent = new Intl.NumberFormat('es', { style: 'percent', maximumFractionDigits: 3 });
const displayCoins = (value: number) => value.toLocaleString('es');

export function BusGacha({ gold, ownedPets, onDraw, onClose }: Props) {
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<PetDraw | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const dialog = modal.current;
    if (result && dialog && !dialog.open) dialog.showModal();
  }, [result]);

  const draw = () => {
    if (timer.current !== undefined || result) return;
    const next = onDraw();
    if (!next) return;

    const reveal = () => {
      timer.current = undefined;
      setRolling(false);
      setResult(next);
      audio.play('pickup');
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
      return;
    }

    audio.play('button');
    setRolling(true);
    timer.current = window.setTimeout(reveal, REVEAL_MS);
  };

  return (
    <div className="screen">
      <div className="screen-content economy-screen gacha-screen">
        <header className="economy-header">
          <h2 className="section-title">Gacha de mascotas</h2>
          <span className="economy-balance"><span className="economy-coin" aria-hidden="true" /> {displayCoins(gold)} monedas</span>
        </header>

        <div className="gacha-station">
          <div className="gacha-machine" data-rolling={rolling} aria-hidden="true">
            <div className="gacha-machine-cap"><i /><i /><i /></div>
            <div className="gacha-glass">
              <div className="gacha-drum">
                <i className="gacha-stock" /><i className="gacha-stock" /><i className="gacha-stock" />
                <i className="gacha-stock" /><i className="gacha-stock" /><i className="gacha-stock" />
              </div>
            </div>
            <div className="gacha-face">
              <i className="gacha-slot" />
              <i className="gacha-crank-base"><span className="gacha-crank" /></i>
              <i className="gacha-tray" />
            </div>
            <div className="gacha-capsule" />
            <div className="gacha-machine-foot" />
          </div>

          <div className="gacha-controls">
            <button ref={trigger} className="menu-btn primary" type="button" disabled={rolling || gold < PET_ROLL_PRICE} onClick={draw}>
              {rolling ? 'Girando…' : <>Girar · {displayCoins(PET_ROLL_PRICE)} monedas</>}
            </button>
            <small>{gold < PET_ROLL_PRICE && !rolling ? 'Saldo insuficiente' : `Repetida · recuperas ${PET_DUPLICATE_REFUND} monedas (50 %)`}</small>
            <span className="gacha-status" role="status">{rolling ? 'La máquina está dispensando una cápsula.' : ''}</span>
          </div>
        </div>

        <details className="gacha-catalog">
          <summary>Mascotas y probabilidades por tirada</summary>
          {PET_GACHA_POOL.map(({ rarity, label, odds, pets }) => (
            <section key={rarity}>
              <h3 style={{ color: PET_RARITY_COLORS[rarity] }}>{label} · {percent.format(odds / PET_GACHA_TOTAL)}</h3>
              <ul>{pets.map(pet => {
                const hidden = rarity === 'secret' && !ownedPets[pet.id];
                return (
                  <li key={pet.id}>
                    {hidden ? <span className="gacha-unknown" aria-hidden="true">?</span> : <PetPortrait pet={pet} />}
                    <span>{hidden ? 'Mascota desconocida' : pet.name}</span>
                    <strong>{percent.format(odds / pets.length / PET_GACHA_TOTAL)}</strong>
                  </li>
                );
              })}</ul>
            </section>
          ))}
        </details>

        <button type="button" className="menu-btn full-width" disabled={rolling} onClick={onClose}>Volver al autobús</button>
      </div>

      {result && (
        <dialog ref={modal} className="gacha-reveal" aria-labelledby="gacha-pet-name" onClose={() => {
          setResult(null);
          if (!trigger.current?.disabled) trigger.current?.focus();
        }}>
          <div className="gacha-reveal-art" style={{ color: PET_RARITY_COLORS[result.pet.rarity] }}>
            <PetPortrait pet={result.pet} />
          </div>
          <div className="gacha-reveal-copy">
            <span className="gacha-reveal-quality" style={{ color: PET_RARITY_COLORS[result.pet.rarity] }}>
              {PET_RARITY_NAMES[result.pet.rarity]}
            </span>
            <h2 id="gacha-pet-name" style={{ color: PET_RARITY_COLORS[result.pet.rarity] }}>{result.pet.name}</h2>
            <p>{result.pet.ability}</p>
            <small>{result.refund ? `Repetida · +${result.refund} monedas` : 'Añadida a tu colección'}</small>
            <form method="dialog">
              <button type="submit" className="menu-btn primary">Continuar</button>
            </form>
          </div>
        </dialog>
      )}
    </div>
  );
}

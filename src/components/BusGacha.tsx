import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { PET_RARITY_COLORS, PET_RARITY_NAMES } from '../content/pets';
import { audio } from '../game/audio';
import {
  PET_BATCH_SIZE, PET_DUPLICATE_REFUND, PET_GACHA_POOL, PET_GACHA_TOTAL, PET_ROLL_PRICE,
  type PetDraw, type PetDrawCount,
} from '../game/lobbyEconomy';
import { PetPortrait } from './PetPortrait';
import '../styles/lobby-economy.css';
import '../styles/gacha.css';

type Props = {
  gold: number;
  ownedPets: Readonly<Record<string, boolean>>;
  onDraw: (count: PetDrawCount) => PetDraw[] | null;
  onClose: () => void;
};

const SINGLE_REVEAL_MS = 1950;
const BATCH_START_MS = 740;
const BATCH_INTERVAL_MS = 175;
const BATCH_CAPSULE_MS = 520;
const percent = new Intl.NumberFormat('es', { style: 'percent', maximumFractionDigits: 3 });
const displayCoins = (value: number) => value.toLocaleString('es');

export function BusGacha({ gold, ownedPets, onDraw, onClose }: Props) {
  const [pending, setPending] = useState<PetDraw[] | null>(null);
  const [results, setResults] = useState<PetDraw[] | null>(null);
  const [selected, setSelected] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const rolling = pending !== null;
  const result = results?.[selected];
  const totalRefund = results?.reduce((sum, draw) => sum + draw.refund, 0) ?? 0;

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const dialog = modal.current;
    if (results && dialog && !dialog.open) dialog.showModal();
  }, [results]);

  const draw = (count: PetDrawCount, button: HTMLButtonElement) => {
    if (timer.current !== undefined || results) return;
    const next = onDraw(count);
    if (!next) return;
    trigger.current = button;

    const reveal = () => {
      timer.current = undefined;
      setPending(null);
      setSelected(0);
      setResults(next);
      audio.play('pickup');
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
      return;
    }

    audio.play('button');
    setPending(next);
    const duration = count === 1
      ? SINGLE_REVEAL_MS
      : BATCH_START_MS + (next.length - 1) * BATCH_INTERVAL_MS + BATCH_CAPSULE_MS;
    timer.current = window.setTimeout(reveal, duration);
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
            {pending?.map(({ pet }, index) => (
              <div key={index} className="gacha-capsule" data-batch={pending.length > 1} style={{
                '--capsule-ink': PET_RARITY_COLORS[pet.rarity],
                '--capsule-delay': `${BATCH_START_MS + index * BATCH_INTERVAL_MS}ms`,
                '--capsule-flight': `${pending.length > 1 ? BATCH_CAPSULE_MS : SINGLE_REVEAL_MS}ms`,
                '--capsule-exit': index % 2 === 0 ? '-40%' : '40%',
              } as CSSProperties} />
            ))}
            <div className="gacha-machine-foot" />
          </div>

          <div className="gacha-controls">
            <button className="menu-btn primary" type="button" disabled={rolling || gold < PET_ROLL_PRICE}
              onClick={event => draw(1, event.currentTarget)}>
              Girar ×1 · {displayCoins(PET_ROLL_PRICE)} monedas
            </button>
            <button className="menu-btn" type="button" disabled={rolling || gold < PET_ROLL_PRICE * PET_BATCH_SIZE}
              onClick={event => draw(PET_BATCH_SIZE, event.currentTarget)}>
              Girar ×{PET_BATCH_SIZE} · {displayCoins(PET_ROLL_PRICE * PET_BATCH_SIZE)} monedas
            </button>
            <small>{gold < PET_ROLL_PRICE && !rolling ? 'Saldo insuficiente' : `Repetida · recuperas ${PET_DUPLICATE_REFUND} monedas (50 %)`}</small>
            <span className="gacha-status" role="status">
              {pending && (pending.length === 1 ? 'La máquina está dispensando una cápsula.' : `La máquina está dispensando ${pending.length} cápsulas.`)}
            </span>
          </div>
        </div>

        <details className="gacha-catalog">
          <summary>Mascotas y probabilidades por tirada</summary>
          {PET_GACHA_POOL.map(({ rarity, label, odds, pets }) => (
            <section key={rarity}>
              <h3 style={{ color: PET_RARITY_COLORS[rarity] }}>{label} · {percent.format(odds / PET_GACHA_TOTAL)}</h3>
              <ul>{pets.map(pet => {
                const hidden = !ownedPets[pet.id] || pending?.some(draw => draw.refund === 0 && draw.pet.id === pet.id);
                return (
                  <li key={pet.id}>
                    {hidden ? <span className="gacha-unknown" aria-hidden="true">?</span> : <PetPortrait pet={pet} />}
                    <span>{hidden ? '???' : pet.name}</span>
                    <strong>{percent.format(odds / pets.length / PET_GACHA_TOTAL)}</strong>
                  </li>
                );
              })}</ul>
            </section>
          ))}
        </details>

        <button type="button" className="menu-btn full-width" disabled={rolling} onClick={onClose}>Volver al autobús</button>
      </div>

      {results && result && (
        <dialog ref={modal} className="gacha-reveal" data-batch={results.length > 1}
          aria-labelledby={results.length > 1 ? 'gacha-batch-title' : 'gacha-pet-name'} onClose={() => {
          setResults(null);
          if (!trigger.current?.disabled) trigger.current?.focus();
        }}>
          {results.length > 1 && <div className="gacha-batch">
            <header>
              <h2 id="gacha-batch-title">Tirada ×{results.length}</h2>
              <small>{results.filter(draw => draw.refund === 0).length} nuevas · {displayCoins(totalRefund)} monedas devueltas</small>
            </header>
            <div className="gacha-batch-picker" role="group" aria-label="Mascotas de la tirada">
              {results.map(({ pet, refund }, index) => (
                <button key={index} type="button" onClick={() => setSelected(index)} aria-pressed={selected === index}
                  aria-label={`Tirada ${index + 1}: ${pet.name}${refund ? ', repetida' : ''}`}
                  style={{ color: PET_RARITY_COLORS[pet.rarity] }}>
                  <PetPortrait pet={pet} />
                  <span>{index + 1}</span>
                </button>
              ))}
            </div>
          </div>}
          <div className="gacha-reveal-art" style={{ color: PET_RARITY_COLORS[result.pet.rarity] }}>
            <PetPortrait pet={result.pet} />
          </div>
          <div className="gacha-reveal-copy" aria-live={results.length > 1 ? 'polite' : undefined}>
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

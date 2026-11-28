import { useEffect, useRef, useState } from 'react';
import {
  blackjackPayout, blackjackResult, handScore, natural, rouletteColor, roulettePayout, shuffledDeck,
  type BlackjackResult, type Card, type RouletteColor,
} from '../game/casino';
import { audio } from '../game/audio';
import '../styles/lobby-economy.css';

const BETS = [10, 20, 50, 100, 250];
const COLORS = { red: 'Rojo', black: 'Negro', green: 'Verde (0)' };
const RESULTS = { blackjack: 'Blackjack', win: 'Ganaste', tie: 'Empate', lose: 'Perdiste' };
const WHEEL_COLORS = { red: '#943e50', black: '#2c3444', green: '#49816b' };
const POCKETS = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const SUITS = [
  ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  ['...#...', '..###..', '.#####.', '#######', '##.#.##', '...#...', '..###..'],
  ['..###..', '..###..', '.#####.', '#######', '##.#.##', '...#...', '..###..'],
];
const SUIT_NAMES = ['corazones', 'diamantes', 'picas', 'tréboles'];

type Hand = { deck: Card[]; player: Card[]; dealer: Card[]; wager: number; result?: BlackjackResult };

function Wheel({ result }: { result: number | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 64, 64);
    const rotation = result === null ? 0 : POCKETS.indexOf(result);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const dx = x - 31.5;
        const dy = y - 32.5;
        const radius = Math.hypot(dx, dy);
        if (radius > 30) continue;
        const angle = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
        const sector = Math.round(angle / (2 * Math.PI) * POCKETS.length);
        const number = POCKETS[(sector + rotation) % POCKETS.length];
        ctx.fillStyle = radius > 28 || (radius < 19 && radius > 16) ? '#c1985f'
          : radius > 19 ? WHEEL_COLORS[rouletteColor(number)] : radius > 6 ? '#6c4542' : '#d8b27b';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#fff0bd';
    ctx.fillRect(30, 0, 4, 4);
    ctx.fillRect(31, 4, 2, 3);
  }, [result]);
  return <canvas ref={ref} className="casino-wheel" width={64} height={64} aria-hidden="true" />;
}

function PlayingCard({ card }: { card?: Card }) {
  if (!card) return <span className="casino-card casino-card-back" aria-label="Carta oculta" />;
  const label = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][card.rank];
  return <span className="casino-card" data-red={card.suit < 2} aria-label={label + ' de ' + SUIT_NAMES[card.suit]}>
    <span aria-hidden="true">{label}</span>
    <span className="casino-pip" aria-hidden="true">
      {SUITS[card.suit].join('').split('').map((pixel, i) => <i key={i} data-ink={pixel === '#'} />)}
    </span>
  </span>;
}

export function BusCasino({ gold, onWallet, onClose }: { gold: number; onWallet: (delta: number, minimum?: number) => boolean; onClose: () => void }) {
  const [table, setTable] = useState<'roulette' | 'blackjack'>('roulette');
  const [wager, setWager] = useState(20);
  const [color, setColor] = useState<RouletteColor>('red');
  const [spin, setSpin] = useState<{ number: number; payout: number } | null>(null);
  const [hand, setHand] = useState<Hand | null>(null);
  const active = !!hand && !hand.result;

  const playRoulette = () => {
    const number = Math.floor(Math.random() * 37);
    const payout = roulettePayout(number, color, wager);
    if (!onWallet(payout - wager, wager)) return;
    setSpin({ number, payout });
    audio.play(payout ? 'pickup' : 'button');
  };

  const settle = (round: Hand) => {
    const result = blackjackResult(round.player, round.dealer);
    const payout = blackjackPayout(result, round.wager);
    if (payout) onWallet(payout);
    setHand({ ...round, result });
    audio.play(payout ? 'pickup' : 'button');
  };

  const deal = () => {
    if (!onWallet(-wager)) return;
    const [first, up, second, down, ...deck] = shuffledDeck();
    const round = { deck, player: [first, second], dealer: [up, down], wager };
    if (natural(round.player) || natural(round.dealer)) settle(round);
    else { setHand(round); audio.play('button'); }
  };

  const stand = (round: Hand) => {
    const dealer = [...round.dealer];
    const deck = [...round.deck];
    while (handScore(dealer) < 17 && deck.length > 0) dealer.push(deck.pop()!);
    settle({ ...round, dealer, deck });
  };

  const hit = () => {
    if (!hand || hand.result || hand.deck.length === 0) return;
    const deck = [...hand.deck];
    const round = { ...hand, deck, player: [...hand.player, deck.pop()!] };
    const score = handScore(round.player);
    if (score > 21) settle(round);
    else if (score === 21) stand(round);
    else setHand(round);
  };

  return <div className="screen">
    <div className="screen-content economy-screen">
      <header className="economy-header"><h2 className="section-title">Casino</h2>
        <span className="economy-balance"><i className="economy-coin" /> {gold.toLocaleString()} monedas</span>
      </header>
      <nav className="economy-actions" aria-label="Mesas">
        <button className="menu-btn" type="button" disabled={active} aria-pressed={table === 'roulette'} onClick={() => setTable('roulette')}>Ruleta</button>
        <button className="menu-btn" type="button" disabled={active} aria-pressed={table === 'blackjack'} onClick={() => setTable('blackjack')}>Blackjack</button>
      </nav>
      <div className="economy-actions" aria-label="Apuesta">
        {BETS.map(bet => <button className="menu-btn" key={bet} type="button" disabled={active} aria-pressed={wager === bet} onClick={() => setWager(bet)}>{bet}</button>)}
      </div>
      {table === 'roulette' ? <div className="casino-table casino-roulette">
        <Wheel result={spin?.number ?? null} />
        <div>
          <div className="economy-actions" aria-label="Color">
            {Object.entries(COLORS).map(([id, label]) => <button key={id} className="menu-btn casino-color" data-color={id}
              type="button" aria-pressed={color === id} onClick={() => setColor(id as RouletteColor)}>{label}</button>)}
          </div>
          <button className="menu-btn primary" type="button" disabled={gold < wager} onClick={playRoulette}>Girar · {wager}</button>
          <p aria-live="polite">{spin ? `${spin.number} · ${COLORS[rouletteColor(spin.number)]} · ${spin.payout ? `Cobras ${spin.payout}` : 'Sin premio'}` : 'Rojo y negro pagan 1 a 1. El cero paga 35 a 1.'}</p>
        </div>
      </div> : <div className="casino-table">
        {hand && <>
          <div className="casino-hand"><span>Crupier {hand.result ? handScore(hand.dealer) : ''}</span>
            <div>{hand.dealer.map((card, i) => <PlayingCard key={i} card={!hand.result && i === 1 ? undefined : card} />)}</div>
          </div>
          <div className="casino-hand"><span>Tu mano · {handScore(hand.player)}</span>
            <div>{hand.player.map((card, i) => <PlayingCard key={i} card={card} />)}</div>
          </div>
        </>}
        <p aria-live="polite">{hand?.result ? `${RESULTS[hand.result]} · Cobras ${blackjackPayout(hand.result, hand.wager)}` : 'Acércate a 21. El crupier se planta en 17.'}</p>
        <div className="economy-actions">
          {active && hand ? <>
            <button className="menu-btn primary" type="button" onClick={hit}>Pedir carta</button>
            <button className="menu-btn" type="button" onClick={() => stand(hand)}>Plantarse</button>
          </> : <button className="menu-btn primary" type="button" disabled={gold < wager} onClick={deal}>Repartir · {wager}</button>}
        </div>
      </div>}
      <button className="menu-btn" type="button" onClick={() => { if (active && hand) stand(hand); onClose(); }}>
        {active ? 'Plantarse y volver' : 'Volver al autobús'}
      </button>
    </div>
  </div>;
}

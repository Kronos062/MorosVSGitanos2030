export type RouletteColor = 'red' | 'black' | 'green';
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

export function rouletteColor(number: number): RouletteColor {
  return number === 0 ? 'green' : RED.has(number) ? 'red' : 'black';
}

export function roulettePayout(number: number, bet: RouletteColor, wager: number) {
  return rouletteColor(number) === bet ? wager * (bet === 'green' ? 36 : 2) : 0;
}

export type Card = { rank: number; suit: number };
export type BlackjackResult = 'blackjack' | 'win' | 'tie' | 'lose';

export function shuffledDeck(random = Math.random) {
  const deck = Array.from({ length: 52 }, (_, index): Card => ({ rank: index % 13 + 1, suit: Math.floor(index / 13) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [deck[i], deck[other]] = [deck[other], deck[i]];
  }
  return deck;
}

export function handScore(cards: readonly Card[]) {
  let total = cards.reduce((sum, card) => sum + Math.min(card.rank, 10), 0);
  if (total <= 11 && cards.some(card => card.rank === 1)) total += 10;
  return total;
}

export function natural(cards: readonly Card[]) {
  return cards.length === 2 && handScore(cards) === 21;
}

export function blackjackResult(player: readonly Card[], dealer: readonly Card[]): BlackjackResult {
  const playerScore = handScore(player);
  const dealerScore = handScore(dealer);
  if (playerScore > 21 || (natural(dealer) && !natural(player))) return 'lose';
  if (natural(player) && !natural(dealer)) return 'blackjack';
  if (dealerScore > 21 || playerScore > dealerScore) return 'win';
  return playerScore === dealerScore ? 'tie' : 'lose';
}

export function blackjackPayout(result: BlackjackResult, wager: number) {
  return wager * ({ blackjack: 2.5, win: 2, tie: 1, lose: 0 }[result]);
}

export const SUITS = {
  spades: { symbol: "♠", name: "Spades", color: "black" },
  hearts: { symbol: "♥", name: "Hearts", color: "red" },
  diamonds: { symbol: "♦", name: "Diamonds", color: "red" },
  clubs: { symbol: "♣", name: "Clubs", color: "black" },
};

export const SUIT_KEYS = Object.keys(SUITS);
export const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
export const CHIP_VALUES = [5, 25, 50, 100];
export const STARTING_BANKROLL = 1000;
export const OPPONENT_STARTING_BANKROLL = 1000;
export const STARTING_BET = 25;
export const MIN_BET = 5;
export const RESHUFFLE_THRESHOLD = 15;

export const DIFFICULTY_PRESETS = {
  easy: { label: "Loose", bankroll: 1500 },
  medium: { label: "Balanced", bankroll: 1000 },
  hard: { label: "Short Stack", bankroll: 500 },
};

export const DIFFICULTY_KEYS = Object.keys(DIFFICULTY_PRESETS);
export function isDifficultyKey(key) {
  return DIFFICULTY_KEYS.includes(key);
}

export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDeck(roundId = 0) {
  const deck = [];
  let cardIndex = 0;
  for (const suit of SUIT_KEYS) {
    for (const rank of RANKS) {
      deck.push({
        id: `r${roundId}-${cardIndex}-${rank}${suit}`,
        rank,
        suit,
      });
      cardIndex += 1;
    }
  }
  return shuffle(deck);
}

const RANK_VALUES = {
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  10: 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

const HAND_NAMES = [
  "High Card",
  "Pair",
  "Two Pair",
  "Three of a Kind",
  "Straight",
  "Flush",
  "Full House",
  "Four of a Kind",
  "Straight Flush",
];

function compareRankLists(left, right) {
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function combinations(cards, size) {
  const result = [];
  function walk(start, combo) {
    if (combo.length === size) {
      result.push(combo);
      return;
    }
    for (let i = start; i <= cards.length - (size - combo.length); i += 1) {
      walk(i + 1, [...combo, cards[i]]);
    }
  }
  walk(0, []);
  return result;
}

function straightHigh(values) {
  const unique = [...new Set(values)].sort((a, b) => b - a);
  if (unique.includes(14)) unique.push(1);

  for (let i = 0; i <= unique.length - 5; i += 1) {
    const run = unique.slice(i, i + 5);
    if (run.every((value, idx) => idx === 0 || value === run[idx - 1] - 1)) {
      return run[0] === 1 ? 5 : run[0];
    }
  }
  return null;
}

function evaluateFive(cards) {
  const values = cards.map((card) => RANK_VALUES[card.rank]).sort((a, b) => b - a);
  const isFlush = cards.every((card) => card.suit === cards[0].suit);
  const highStraight = straightHigh(values);
  const counts = values.reduce((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
  const grouped = Object.entries(counts)
    .map(([value, count]) => ({ value: Number(value), count }))
    .sort((a, b) => b.count - a.count || b.value - a.value);

  if (isFlush && highStraight) return { score: [8, highStraight], name: HAND_NAMES[8], cards };

  if (grouped[0].count === 4) {
    const kicker = grouped.find((group) => group.count === 1).value;
    return { score: [7, grouped[0].value, kicker], name: HAND_NAMES[7], cards };
  }

  if (grouped[0].count === 3 && grouped[1]?.count === 2) {
    return { score: [6, grouped[0].value, grouped[1].value], name: HAND_NAMES[6], cards };
  }

  if (isFlush) return { score: [5, ...values], name: HAND_NAMES[5], cards };
  if (highStraight) return { score: [4, highStraight], name: HAND_NAMES[4], cards };

  if (grouped[0].count === 3) {
    const kickers = grouped.filter((group) => group.count === 1).map((group) => group.value);
    return { score: [3, grouped[0].value, ...kickers], name: HAND_NAMES[3], cards };
  }

  if (grouped[0].count === 2 && grouped[1]?.count === 2) {
    const pairs = grouped.filter((group) => group.count === 2).map((group) => group.value);
    const kicker = grouped.find((group) => group.count === 1).value;
    return { score: [2, ...pairs, kicker], name: HAND_NAMES[2], cards };
  }

  if (grouped[0].count === 2) {
    const kickers = grouped.filter((group) => group.count === 1).map((group) => group.value);
    return { score: [1, grouped[0].value, ...kickers], name: HAND_NAMES[1], cards };
  }

  return { score: [0, ...values], name: HAND_NAMES[0], cards };
}

export function evaluateBestHand(cards) {
  if (cards.length < 5) return null;
  return combinations(cards, 5).reduce((best, combo) => {
    const evaluated = evaluateFive(combo);
    if (!best || compareRankLists(evaluated.score, best.score) > 0) return evaluated;
    return best;
  }, null);
}

export function compareHands(leftCards, rightCards) {
  const left = evaluateBestHand(leftCards);
  const right = evaluateBestHand(rightCards);

  if (!left || !right) {
    return { comparison: 0, left, right };
  }

  const comparison = compareRankLists(left.score, right.score);
  return { comparison, left, right };
}

export function chooseOpponentAction({
  boardCount,
  callAmount,
  opponentBankroll,
  opponentStreetBet = 0,
  street,
  randomValue = Math.random(),
}) {
  if (callAmount > 0) {
    const pressure = callAmount / Math.max(1, opponentBankroll + opponentStreetBet);
    const foldChance = boardCount >= 3 ? 0.18 + pressure * 0.35 : 0.1 + pressure * 0.2;
    return randomValue < foldChance ? "fold" : "call";
  }

  const betChance = street === "preflop" ? 0.36 : 0.28;
  return opponentBankroll > 0 && randomValue < betChance ? "bet" : "check";
}

export function getSuitMeta(suit) {
  return SUITS[suit];
}

export function getSuitSymbol(suit) {
  return SUITS[suit]?.symbol ?? "?";
}

export function getSuitName(suit) {
  return SUITS[suit]?.name ?? suit;
}

export function isRedSuit(suit) {
  return SUITS[suit]?.color === "red";
}

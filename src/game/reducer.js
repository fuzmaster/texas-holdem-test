import {
  compareHands,
  createDeck,
  MIN_BET,
  OPPONENT_STARTING_BANKROLL,
  STARTING_BANKROLL,
  STARTING_BET,
} from "./holdem.js";

function streetLabel(street) {
  return {
    preflop: "PREFLOP",
    flop: "FLOP",
    turn: "TURN",
    river: "RIVER",
  }[street] ?? "TABLE";
}

function drawStreetCards(state) {
  if (state.street === "preflop") {
    return {
      communityCards: state.deck.slice(0, 3),
      deck: state.deck.slice(3),
      street: "flop",
    };
  }
  if (state.street === "flop") {
    return {
      communityCards: [...state.communityCards, state.deck[0]],
      deck: state.deck.slice(1),
      street: "turn",
    };
  }
  if (state.street === "turn") {
    return {
      communityCards: [...state.communityCards, state.deck[0]],
      deck: state.deck.slice(1),
      street: "river",
    };
  }
  return null;
}

function completeBoard(state) {
  let nextState = state;
  while (nextState.communityCards.length < 5) {
    const drawn = drawStreetCards(nextState);
    if (!drawn) break;
    nextState = { ...nextState, ...drawn };
  }
  return nextState;
}

function normalizeUncalledBet(state) {
  const excessPlayerBet = Math.max(0, state.playerStreetBet - state.opponentStreetBet);
  const excessOpponentBet = Math.max(0, state.opponentStreetBet - state.playerStreetBet);

  if (excessPlayerBet > 0) {
    return {
      ...state,
      bankroll: state.bankroll + excessPlayerBet,
      pot: state.pot - excessPlayerBet,
      playerStreetBet: state.opponentStreetBet,
      currentBet: state.opponentStreetBet,
    };
  }

  if (excessOpponentBet > 0) {
    return {
      ...state,
      opponentBankroll: state.opponentBankroll + excessOpponentBet,
      pot: state.pot - excessOpponentBet,
      opponentStreetBet: state.playerStreetBet,
      currentBet: state.playerStreetBet,
    };
  }

  return state;
}

function settleShowdown(state) {
  const normalizedState = normalizeUncalledBet(completeBoard(state));
  const { comparison, left, right } = compareHands(
    [...normalizedState.playerHand, ...normalizedState.communityCards],
    [...normalizedState.opponentHand, ...normalizedState.communityCards],
  );
  const playerWins = comparison > 0;
  const opponentWins = comparison < 0;
  const splitPot = Math.floor(normalizedState.pot / 2);
  const oddChip = normalizedState.pot % 2;
  const playerPayout = playerWins ? normalizedState.pot : opponentWins ? 0 : splitPot + oddChip;
  const opponentPayout = opponentWins ? normalizedState.pot : playerWins ? 0 : splitPot;
  const playerBestHand = left?.name ?? "Incomplete Hand";
  const opponentBestHand = right?.name ?? "Incomplete Hand";
  const message = playerWins
    ? `YOU WIN • ${playerBestHand}`
    : opponentWins
      ? `OPPONENT WINS • ${opponentBestHand}`
      : `SPLIT POT • ${playerBestHand}`;

  return {
    ...normalizedState,
    bankroll: normalizedState.bankroll + playerPayout,
    opponentBankroll: normalizedState.opponentBankroll + opponentPayout,
    pot: 0,
    gameState: "round-over",
    street: "showdown",
    opponentRevealed: true,
    message,
    playerBestHand,
    opponentBestHand,
    handsWon: normalizedState.handsWon + (playerWins ? 1 : 0),
    handsLost: normalizedState.handsLost + (opponentWins ? 1 : 0),
    handsPushed: normalizedState.handsPushed + (!playerWins && !opponentWins ? 1 : 0),
    highestBankroll: Math.max(normalizedState.highestBankroll, normalizedState.bankroll + playerPayout),
  };
}

function advanceStreet(state, messagePrefix = "") {
  if (state.bankroll === 0 || state.opponentBankroll === 0 || state.street === "river") {
    return settleShowdown(state);
  }

  const drawn = drawStreetCards(state);
  if (!drawn) return state;

  return {
    ...state,
    ...drawn,
    playerStreetBet: 0,
    opponentStreetBet: 0,
    currentBet: 0,
    gameState: "player-turn",
    message: `${messagePrefix}${streetLabel(drawn.street)} • YOUR MOVE`,
  };
}

function awardPotToPlayer(state, message) {
  const nextBankroll = state.bankroll + state.pot;
  return {
    ...state,
    bankroll: nextBankroll,
    pot: 0,
    gameState: "round-over",
    opponentRevealed: false,
    message,
    handsWon: state.handsWon + 1,
    highestBankroll: Math.max(state.highestBankroll, nextBankroll),
  };
}

function awardPotToOpponent(state, message) {
  return {
    ...state,
    opponentBankroll: state.opponentBankroll + state.pot,
    pot: 0,
    gameState: "round-over",
    opponentRevealed: false,
    message,
    handsLost: state.handsLost + 1,
  };
}

function opponentRespondsToPlayerBet(state, opponentAction) {
  const callAmount = Math.max(0, state.currentBet - state.opponentStreetBet);

  if (callAmount > 0 && opponentAction === "fold") {
    return awardPotToPlayer(state, "OPPONENT FOLDS • YOU WIN");
  }

  const canCall = Math.min(callAmount, state.opponentBankroll);
  const called = {
    ...state,
    pot: state.pot + canCall,
    opponentBankroll: state.opponentBankroll - canCall,
    opponentStreetBet: state.opponentStreetBet + canCall,
  };

  return advanceStreet(called, callAmount > 0 ? "OPPONENT CALLS • " : "OPPONENT CHECKS • ");
}

function opponentOpensOrChecks(state, opponentAction) {
  if (opponentAction !== "bet" || state.opponentBankroll <= 0) {
    return advanceStreet(state, "CHECK CHECK • ");
  }

  const openingAmount = Math.min(state.raiseAmount, state.opponentBankroll);
  const opponentStreetBet = state.opponentStreetBet + openingAmount;
  return {
    ...state,
    pot: state.pot + openingAmount,
    opponentBankroll: state.opponentBankroll - openingAmount,
    opponentStreetBet,
    currentBet: opponentStreetBet,
    gameState: "player-turn",
    message: `OPPONENT BETS ${openingAmount} • CALL OR FOLD`,
  };
}

export function createInitialGameState(deck, roundId = 0, bankroll = STARTING_BANKROLL) {
  return {
    deck,
    playerHand: [],
    opponentHand: [],
    communityCards: [],
    gameState: "ready",
    street: "idle",
    message: "SET YOUR BUY-IN",
    bankroll,
    opponentBankroll: OPPONENT_STARTING_BANKROLL,
    pot: 0,
    buyInAmount: STARTING_BET,
    raiseAmount: STARTING_BET,
    selectedChip: STARTING_BET,
    playerStreetBet: 0,
    opponentStreetBet: 0,
    currentBet: 0,
    opponentRevealed: false,
    roundId,
    playerBestHand: "",
    opponentBestHand: "",
    handsWon: 0,
    handsLost: 0,
    handsPushed: 0,
    highestBankroll: bankroll,
  };
}

export const initialGameState = createInitialGameState(createDeck(0), 0);

export function gameReducer(state, action) {
  switch (action.type) {
    case "SET_SELECTED_CHIP":
      return { ...state, selectedChip: action.payload };

    case "INCREASE_BET":
      if (state.gameState !== "ready" && state.gameState !== "round-over") return state;
      return {
        ...state,
        buyInAmount: Math.min(state.bankroll, state.buyInAmount + state.selectedChip),
        raiseAmount: Math.min(state.bankroll, state.raiseAmount + state.selectedChip),
      };

    case "DECREASE_BET":
      if (state.gameState !== "ready" && state.gameState !== "round-over") return state;
      return {
        ...state,
        buyInAmount: Math.max(MIN_BET, state.buyInAmount - state.selectedChip),
        raiseAmount: Math.max(MIN_BET, state.raiseAmount - state.selectedChip),
      };

    case "DEAL_ROUND": {
      const { roundId, newDeck } = action.payload;
      const activeDeck = newDeck ?? state.deck;
      const buyIn = Math.min(state.buyInAmount, state.bankroll, state.opponentBankroll);

      return {
        ...state,
        deck: activeDeck.slice(4),
        playerHand: [activeDeck[0], activeDeck[2]],
        opponentHand: [activeDeck[1], activeDeck[3]],
        communityCards: [],
        bankroll: state.bankroll - buyIn,
        opponentBankroll: state.opponentBankroll - buyIn,
        pot: buyIn * 2,
        playerStreetBet: buyIn,
        opponentStreetBet: buyIn,
        currentBet: buyIn,
        gameState: "player-turn",
        street: "preflop",
        opponentRevealed: false,
        message: "PREFLOP • YOUR MOVE",
        playerBestHand: "",
        opponentBestHand: "",
        roundId,
      };
    }

    case "PLAYER_CHECK_CALL": {
      if (state.gameState !== "player-turn") return state;
      const owedAmount = Math.max(0, state.currentBet - state.playerStreetBet);
      const callAmount = Math.min(owedAmount, state.bankroll);
      const called = {
        ...state,
        bankroll: state.bankroll - callAmount,
        playerStreetBet: state.playerStreetBet + callAmount,
        pot: state.pot + callAmount,
      };

      if (owedAmount > 0) {
        return advanceStreet(called, callAmount < owedAmount ? "ALL IN • " : "CALL • ");
      }

      return opponentOpensOrChecks(called, action.payload?.opponentAction);
    }

    case "PLAYER_RAISE": {
      if (state.gameState !== "player-turn") return state;
      const callAmount = Math.min(Math.max(0, state.currentBet - state.playerStreetBet), state.bankroll);
      const raiseAmount = Math.min(state.raiseAmount, state.bankroll - callAmount);
      if (raiseAmount <= 0) return state;

      const playerStreetBet = state.playerStreetBet + callAmount + raiseAmount;
      const raised = {
        ...state,
        bankroll: state.bankroll - callAmount - raiseAmount,
        playerStreetBet,
        currentBet: playerStreetBet,
        pot: state.pot + callAmount + raiseAmount,
        message: `YOU RAISE ${raiseAmount}`,
      };

      return opponentRespondsToPlayerBet(raised, action.payload?.opponentAction);
    }

    case "PLAYER_FOLD":
      if (state.gameState !== "player-turn") return state;
      return awardPotToOpponent(state, "YOU FOLD • OPPONENT WINS");

    case "RESET_GAME": {
      const newGameState = createInitialGameState(action.payload.newDeck ?? state.deck, action.payload.roundId, action.payload.bankroll);
      return {
        ...newGameState,
        handsWon: state.handsWon,
        handsLost: state.handsLost,
        handsPushed: state.handsPushed,
        highestBankroll: Math.max(newGameState.highestBankroll, state.highestBankroll),
      };
    }

    case "RESCUE_FUNDS":
      return { ...state, bankroll: state.bankroll + 500 };

    default:
      return state;
  }
}

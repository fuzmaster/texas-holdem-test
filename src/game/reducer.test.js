import test from "node:test";
import assert from "node:assert/strict";
import { createInitialGameState, gameReducer } from "./reducer.js";

function card(rank, suit) {
  return { id: `${rank}-${suit}`, rank, suit };
}

function fixedDeck() {
  return [
    card("A", "spades"),
    card("K", "clubs"),
    card("A", "hearts"),
    card("Q", "clubs"),
    card("2", "diamonds"),
    card("3", "hearts"),
    card("4", "spades"),
    card("5", "clubs"),
    card("9", "diamonds"),
    card("J", "hearts"),
    card("8", "clubs"),
    card("7", "diamonds"),
  ];
}

function dealState(overrides = {}) {
  return gameReducer(
    {
      ...createInitialGameState(fixedDeck(), 1, 1000),
      ...overrides,
    },
    { type: "DEAL_ROUND", payload: { roundId: 1 } },
  );
}

test("check-check advances from preflop to flop", () => {
  const state = gameReducer(dealState(), {
    type: "PLAYER_CHECK_CALL",
    payload: { opponentAction: "check" },
  });

  assert.equal(state.street, "flop");
  assert.equal(state.communityCards.length, 3);
  assert.equal(state.currentBet, 0);
  assert.equal(state.message, "CHECK CHECK • FLOP • YOUR MOVE");
});

test("opponent open followed by player call advances exactly one street", () => {
  const opened = gameReducer(dealState(), {
    type: "PLAYER_CHECK_CALL",
    payload: { opponentAction: "bet" },
  });

  assert.equal(opened.street, "preflop");
  assert.equal(opened.currentBet, 50);
  assert.equal(opened.playerStreetBet, 25);
  assert.equal(opened.opponentStreetBet, 50);

  const called = gameReducer(opened, { type: "PLAYER_CHECK_CALL" });

  assert.equal(called.street, "flop");
  assert.equal(called.communityCards.length, 3);
  assert.equal(called.currentBet, 0);
  assert.equal(called.pot, 100);
});

test("player raise and opponent call advances to the next street", () => {
  const state = gameReducer(dealState(), {
    type: "PLAYER_RAISE",
    payload: { opponentAction: "call" },
  });

  assert.equal(state.street, "flop");
  assert.equal(state.communityCards.length, 3);
  assert.equal(state.pot, 100);
  assert.equal(state.bankroll, 950);
  assert.equal(state.opponentBankroll, 950);
});

test("opponent fold awards the pot to the player", () => {
  const state = gameReducer(dealState(), {
    type: "PLAYER_RAISE",
    payload: { opponentAction: "fold" },
  });

  assert.equal(state.gameState, "round-over");
  assert.equal(state.message, "OPPONENT FOLDS • YOU WIN");
  assert.equal(state.bankroll, 1025);
  assert.equal(state.pot, 0);
  assert.equal(state.handsWon, 1);
});

test("player fold awards the pot to the opponent", () => {
  const state = gameReducer(dealState(), { type: "PLAYER_FOLD" });

  assert.equal(state.gameState, "round-over");
  assert.equal(state.message, "YOU FOLD • OPPONENT WINS");
  assert.equal(state.opponentBankroll, 1025);
  assert.equal(state.pot, 0);
  assert.equal(state.handsLost, 1);
});

test("short-stack player call runs out the board and refunds uncalled opponent chips", () => {
  const opened = gameReducer(dealState({ bankroll: 35 }), {
    type: "PLAYER_CHECK_CALL",
    payload: { opponentAction: "bet" },
  });

  const settled = gameReducer(opened, { type: "PLAYER_CHECK_CALL" });

  assert.equal(settled.gameState, "round-over");
  assert.equal(settled.street, "showdown");
  assert.equal(settled.communityCards.length, 5);
  assert.equal(settled.pot, 0);
  assert.equal(settled.bankroll + settled.opponentBankroll, 1035);
});

import test from "node:test";
import assert from "node:assert/strict";
import { chooseOpponentAction, compareHands, evaluateBestHand } from "./holdem.js";

function card(rank, suit) {
  return { id: `${rank}-${suit}`, rank, suit };
}

test("evaluates a wheel straight with ace low", () => {
  const hand = evaluateBestHand([
    card("A", "spades"),
    card("2", "hearts"),
    card("3", "clubs"),
    card("4", "diamonds"),
    card("5", "spades"),
    card("9", "clubs"),
    card("K", "hearts"),
  ]);

  assert.equal(hand.name, "Straight");
  assert.deepEqual(hand.score, [4, 5]);
});

test("chooses the best full house from seven cards", () => {
  const hand = evaluateBestHand([
    card("A", "spades"),
    card("A", "hearts"),
    card("A", "clubs"),
    card("K", "diamonds"),
    card("K", "spades"),
    card("Q", "clubs"),
    card("Q", "hearts"),
  ]);

  assert.equal(hand.name, "Full House");
  assert.deepEqual(hand.score, [6, 14, 13]);
});

test("straight flush outranks four of a kind", () => {
  const straightFlush = [
    card("9", "hearts"),
    card("10", "hearts"),
    card("J", "hearts"),
    card("Q", "hearts"),
    card("K", "hearts"),
    card("2", "clubs"),
    card("3", "diamonds"),
  ];
  const quads = [
    card("A", "spades"),
    card("A", "hearts"),
    card("A", "clubs"),
    card("A", "diamonds"),
    card("K", "spades"),
    card("2", "clubs"),
    card("3", "diamonds"),
  ];

  assert.equal(compareHands(straightFlush, quads).comparison > 0, true);
});

test("pair kicker decides otherwise matching hands", () => {
  const aceKicker = [
    card("Q", "spades"),
    card("Q", "hearts"),
    card("A", "clubs"),
    card("9", "diamonds"),
    card("7", "spades"),
    card("4", "clubs"),
    card("2", "diamonds"),
  ];
  const kingKicker = [
    card("Q", "clubs"),
    card("Q", "diamonds"),
    card("K", "clubs"),
    card("9", "hearts"),
    card("7", "clubs"),
    card("4", "hearts"),
    card("2", "spades"),
  ];

  assert.equal(compareHands(aceKicker, kingKicker).comparison > 0, true);
});

test("incomplete hands compare safely", () => {
  const result = compareHands([card("A", "spades")], [card("K", "hearts")]);

  assert.equal(result.comparison, 0);
  assert.equal(result.left, null);
  assert.equal(result.right, null);
});

test("opponent decision helper is deterministic when random value is supplied", () => {
  assert.equal(chooseOpponentAction({
    boardCount: 3,
    callAmount: 100,
    opponentBankroll: 200,
    opponentStreetBet: 0,
    street: "flop",
    randomValue: 0,
  }), "fold");

  assert.equal(chooseOpponentAction({
    boardCount: 0,
    callAmount: 0,
    opponentBankroll: 200,
    street: "preflop",
    randomValue: 0.99,
  }), "check");
});

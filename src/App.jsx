import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { ChevronDown, ChevronUp } from "lucide-react";
import TopBar from "./components/TopBar";
import BetControls from "./components/BetControls";
import ActionPanel from "./components/ActionPanel";
import HandZone from "./components/HandZone";
import StatsModal from "./components/StatsModal";
import { useTheme } from "./context/useTheme";
import { CHIP_VALUES, chooseOpponentAction, createDeck, DIFFICULTY_PRESETS, evaluateBestHand, RESHUFFLE_THRESHOLD } from "./game/holdem";
import { createInitialGameState, gameReducer, initialGameState } from "./game/reducer";
import { useGameAudio } from "./hooks/useGameAudio";
import {
  getStoredBankroll,
  setStoredBankroll,
  getStoredDifficulty,
  setStoredDifficulty,
  getStoredMuted,
  setStoredMuted,
  getStoredSessionStats,
  setStoredSessionStats,
} from "./utils/storage";
import { formatCurrency } from "./utils/formatters";

const MotionDiv = motion.div;

function bestHandName(cards) {
  return evaluateBestHand(cards)?.name ?? "--";
}

export default function App() {
  const [state, dispatch] = useReducer(
    gameReducer,
    initialGameState,
    (baseState) => {
      const stats = getStoredSessionStats();
      const initialState = createInitialGameState(baseState.deck, baseState.roundId, getStoredBankroll() ?? baseState.bankroll);
      return {
        ...initialState,
        handsWon: stats.handsWon,
        handsLost: stats.handsLost,
        handsPushed: stats.handsPushed,
        highestBankroll: Math.max(initialState.highestBankroll, stats.highestBankroll),
      };
    },
  );
  const [isMuted, setIsMuted] = useState(() => getStoredMuted());
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [isTopInfoOpen, setIsTopInfoOpen] = useState(true);
  const [isControlWindowOpen, setIsControlWindowOpen] = useState(true);
  const { play, unlockAudio } = useGameAudio(isMuted);
  const { theme, setTheme, themeOptions } = useTheme();
  const [difficulty, setDifficulty] = useState(() => getStoredDifficulty());
  const roundTokenRef = useRef(0);
  const previousRoundStateRef = useRef(state.gameState);
  const previousBankrollRef = useRef(state.bankroll);
  const reduceMotion = useReducedMotion();

  const isGameActive = state.gameState === "player-turn";
  const playerToCall = Math.max(0, state.currentBet - state.playerStreetBet);
  const playerMadeHand = bestHandName([...state.playerHand, ...state.communityCards]);

  const getOpponentAction = useCallback((callAmount = 0) => chooseOpponentAction({
    boardCount: state.communityCards.length,
    callAmount,
    opponentBankroll: state.opponentBankroll,
    opponentStreetBet: state.opponentStreetBet,
    street: state.street,
  }), [state.communityCards.length, state.opponentBankroll, state.opponentStreetBet, state.street]);

  const startNewRound = useCallback(() => {
    if (state.bankroll <= 0 || state.buyInAmount > state.bankroll || state.opponentBankroll <= 0) return;
    if (state.gameState === "player-turn") return;

    unlockAudio();
    roundTokenRef.current += 1;
    const roundId = roundTokenRef.current;
    const needsNewDeck = state.deck.length < RESHUFFLE_THRESHOLD;
    const newDeck = needsNewDeck ? createDeck(roundId) : undefined;

    dispatch({
      type: "DEAL_ROUND",
      payload: { roundId, newDeck },
    });

    play("deal", 0.34);
  }, [play, state.bankroll, state.buyInAmount, state.deck, state.gameState, state.opponentBankroll, unlockAudio]);

  const checkCall = useCallback(() => {
    if (state.gameState !== "player-turn") return;
    unlockAudio();
    play(playerToCall > 0 ? "chip" : "button", 0.22);
    dispatch({
      type: "PLAYER_CHECK_CALL",
      payload: {
        opponentAction: getOpponentAction(0),
      },
    });
  }, [getOpponentAction, play, playerToCall, state.gameState, unlockAudio]);

  const raise = useCallback(() => {
    if (state.gameState !== "player-turn") return;
    unlockAudio();
    play("chip", 0.24);
    dispatch({
      type: "PLAYER_RAISE",
      payload: {
        opponentAction: getOpponentAction(state.raiseAmount),
      },
    });
  }, [getOpponentAction, play, state.gameState, state.raiseAmount, unlockAudio]);

  const fold = useCallback(() => {
    if (state.gameState !== "player-turn") return;
    unlockAudio();
    play("lose", 0.28);
    dispatch({ type: "PLAYER_FOLD" });
  }, [play, state.gameState, unlockAudio]);

  const resetGame = useCallback(() => {
    unlockAudio();
    play("button", 0.22);
    roundTokenRef.current += 1;
    dispatch({
      type: "RESET_GAME",
      payload: {
        roundId: roundTokenRef.current,
        newDeck: createDeck(roundTokenRef.current),
        bankroll: DIFFICULTY_PRESETS[difficulty].bankroll,
      },
    });
  }, [difficulty, play, unlockAudio]);

  const nextRound = useCallback(() => {
    unlockAudio();
    play("button", 0.22);
    if (state.bankroll <= 0 || state.opponentBankroll <= 0) {
      resetGame();
      return;
    }
    startNewRound();
  }, [play, resetGame, startNewRound, state.bankroll, state.opponentBankroll, unlockAudio]);

  const increaseBet = useCallback(() => {
    unlockAudio();
    play("chip", 0.2);
    dispatch({ type: "INCREASE_BET" });
  }, [play, unlockAudio]);

  const decreaseBet = useCallback(() => {
    unlockAudio();
    play("chip", 0.2);
    dispatch({ type: "DECREASE_BET" });
  }, [play, unlockAudio]);

  const selectChip = useCallback((value) => {
    unlockAudio();
    play("chip", 0.2);
    dispatch({ type: "SET_SELECTED_CHIP", payload: value });
  }, [play, unlockAudio]);

  const rescueFunds = useCallback(() => {
    unlockAudio();
    play("button", 0.22);
    dispatch({ type: "RESCUE_FUNDS" });
  }, [play, unlockAudio]);

  const toggleMute = useCallback(() => {
    unlockAudio();
    setIsMuted((prev) => !prev);
  }, [unlockAudio]);

  useEffect(() => {
    setStoredBankroll(state.bankroll);
  }, [state.bankroll]);

  useEffect(() => {
    setStoredSessionStats({
      handsWon: state.handsWon,
      handsLost: state.handsLost,
      handsPushed: state.handsPushed,
      highestBankroll: state.highestBankroll,
    });
  }, [state.handsWon, state.handsLost, state.handsPushed, state.highestBankroll]);

  useEffect(() => {
    setStoredDifficulty(difficulty);
  }, [difficulty]);

  useEffect(() => {
    setStoredMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    const wasRoundOver = previousRoundStateRef.current === "round-over";
    const isRoundOver = state.gameState === "round-over";
    const bankrollDelta = state.bankroll - previousBankrollRef.current;

    if (!reduceMotion && !wasRoundOver && isRoundOver && bankrollDelta > 0) {
      confetti({
        particleCount: 72,
        spread: 62,
        scalar: 0.95,
        startVelocity: 36,
        origin: { y: 0.62 },
        zIndex: 1200,
      });
      play("win", 0.36);
    } else if (!wasRoundOver && isRoundOver && bankrollDelta < 0) {
      play("lose", 0.34);
    }

    previousRoundStateRef.current = state.gameState;
    previousBankrollRef.current = state.bankroll;
  }, [play, reduceMotion, state.bankroll, state.gameState]);

  const dealDisabled = state.buyInAmount > state.bankroll || state.bankroll <= 0 || state.opponentBankroll <= 0;
  const shouldShakeStatus = state.gameState === "round-over" && /FOLD|OPPONENT WINS/i.test(state.message);

  const tableMeta = (
    <div className="flex flex-wrap items-center justify-end gap-2 text-right">
      <div className="surface-pill">
        <span className="text-[0.65rem] font-black uppercase tracking-[0.12em] opacity-70">Pot</span>
        <span className="numeric-tabular text-base font-black sm:text-lg">{formatCurrency(state.pot)}</span>
      </div>
      <div className="surface-pill">
        <span className="text-[0.65rem] font-black uppercase tracking-[0.12em] opacity-70">To Call</span>
        <span className="numeric-tabular text-base font-black sm:text-lg">{formatCurrency(playerToCall)}</span>
      </div>
      <motion.div
        key={`${state.roundId}-${shouldShakeStatus ? "loss" : "neutral"}`}
        initial={false}
        animate={!reduceMotion && shouldShakeStatus ? { x: [-8, 8, -8, 8, 0] } : { x: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
      >
        <div
          className="surface-pill surface-pill-accent"
          style={{ boxShadow: state.message.includes("YOU WIN") ? "0 0 0 2px var(--status-win-glow)" : "none" }}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="text-[0.65rem] font-black uppercase tracking-[0.12em] opacity-70">Table</span>
          <span className="text-sm font-black uppercase tracking-[0.08em] sm:text-[0.95rem]">{state.message}</span>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="app-shell flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--page-bg)] text-[var(--page-text)] lg:flex-row">
      <div className="pointer-events-none fixed inset-0" style={{ background: "var(--page-gradient)" }} aria-hidden="true" />
      <div className="neo-noise-overlay pointer-events-none fixed inset-0" aria-hidden="true" />

      <div className="flex min-h-0 flex-1 flex-col">
        <section className="shrink-0 border-b-2 border-black bg-[var(--page-bg)] px-2 py-1 sm:px-3 sm:py-1.5" aria-label="Table information">
          <button
            type="button"
            onClick={() => setIsTopInfoOpen((prev) => !prev)}
            className="surface-stat flex w-full items-center justify-between border-2 border-black px-2 py-1 text-left"
            aria-expanded={isTopInfoOpen}
            aria-controls="top-info-panel"
          >
            <span className="text-[0.65rem] font-black uppercase tracking-[0.08em] text-[var(--panel-text)]">TABLE INFO</span>
            {isTopInfoOpen ? <ChevronUp className="h-3.5 w-3.5 text-[var(--panel-text)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--panel-text)]" />}
          </button>

          {isTopInfoOpen && (
            <div id="top-info-panel" className="mt-1 px-0.5">
              <TopBar
                bankroll={state.bankroll}
                opponentBankroll={state.opponentBankroll}
                buyInAmount={state.buyInAmount}
                onReset={resetGame}
                theme={theme}
                onThemeChange={setTheme}
                themeOptions={themeOptions}
                difficulty={difficulty}
                onDifficultyChange={setDifficulty}
                isMuted={isMuted}
                onToggleMute={toggleMute}
                onOpenStats={() => {
                  unlockAudio();
                  setIsStatsModalOpen(true);
                }}
              />
            </div>
          )}
        </section>

        <main className="relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto bg-[var(--table-bg)]" aria-label="Texas Hold'em table">
          <div className="shrink-0 px-1.5 py-1.5 sm:px-2 sm:py-2">
            <div className="table-surface-shell mx-auto w-full max-w-2xl">
              <HandZone
                title="Opponent"
                total={state.opponentRevealed ? state.opponentBestHand || bestHandName([...state.opponentHand, ...state.communityCards]) : "Hidden"}
                hand={state.opponentHand}
                hiddenAll={!state.opponentRevealed}
                revealHidden={state.opponentRevealed}
              />
            </div>
          </div>

          <div className="px-1.5 py-1.5 sm:px-2 sm:py-2">
            <div className="table-surface-shell mx-auto w-full max-w-2xl">
              <HandZone title="Community" total={state.communityCards.length ? state.street.toUpperCase() : "--"} hand={state.communityCards} meta={tableMeta} />
            </div>
          </div>

          <div className="shrink-0 px-1.5 py-1.5 sm:px-2 sm:py-2">
            <div className="table-surface-shell mx-auto w-full max-w-2xl">
              <MotionDiv
                key={state.roundId}
                initial={reduceMotion ? false : { scale: 0.985, opacity: 0.9 }}
                animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: [0.99, 1.015, 1], opacity: [0.9, 1, 1] }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
              >
                <HandZone title="You" total={state.playerBestHand || playerMadeHand} hand={state.playerHand} />
              </MotionDiv>
            </div>
          </div>
        </main>
      </div>

      <aside className="z-50 flex shrink-0 flex-col border-t-2 border-black bg-[var(--page-bg)] px-2 py-1 sm:px-3 sm:py-1.5 lg:h-full lg:w-96 lg:border-l lg:border-t-0" aria-label="Game controls">
        <button
          type="button"
          onClick={() => setIsControlWindowOpen((prev) => !prev)}
          className="surface-stat flex w-full items-center justify-between border-2 border-black px-2 py-1 text-left"
          aria-expanded={isControlWindowOpen}
          aria-controls="control-window-panel"
        >
          <span className="text-[0.65rem] font-black uppercase tracking-[0.08em] text-[var(--panel-text)]">BUY-IN + TABLE ACTIONS</span>
          {isControlWindowOpen ? <ChevronUp className="h-3.5 w-3.5 text-[var(--panel-text)]" /> : <ChevronDown className="h-3.5 w-3.5 text-[var(--panel-text)]" />}
        </button>

        {isControlWindowOpen && (
          <div id="control-window-panel" className="control-rail mt-1 flex w-full flex-col gap-1.5 px-0.5 lg:flex-1 lg:overflow-y-auto">
            <BetControls
              amount={state.buyInAmount}
              chipValues={CHIP_VALUES}
              selectedChip={state.selectedChip}
              onSelectChip={selectChip}
              onIncreaseBet={increaseBet}
              onDecreaseBet={decreaseBet}
              disabled={isGameActive}
              compact
            />

            <ActionPanel
              gameState={state.gameState}
              onDeal={startNewRound}
              onNext={nextRound}
              onCheckCall={checkCall}
              onRaise={raise}
              onFold={fold}
              onRescue={rescueFunds}
              dealDisabled={dealDisabled}
              bankroll={state.bankroll}
              opponentBankroll={state.opponentBankroll}
              buyInAmount={state.buyInAmount}
              raiseAmount={state.raiseAmount}
              toCall={playerToCall}
              compact
            />
          </div>
        )}
      </aside>

      <StatsModal
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        handsWon={state.handsWon}
        handsLost={state.handsLost}
        handsPushed={state.handsPushed}
        highestBankroll={state.highestBankroll}
        currentBankroll={state.bankroll}
      />
    </div>
  );
}

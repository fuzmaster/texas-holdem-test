import { CircleDollarSign, Hand, TrendingUp } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import UIButton from "./UIButton";

export default function ActionPanel({
  gameState,
  onDeal,
  onNext,
  onCheckCall,
  onRaise,
  onFold,
  onRescue,
  dealDisabled,
  bankroll,
  opponentBankroll,
  buyInAmount,
  raiseAmount,
  toCall = 0,
  compact = false,
}) {
  const isReady = gameState === "ready";
  const isRoundOver = gameState === "round-over";
  const isPlayerTurn = gameState === "player-turn";
  const isBankrupt = isRoundOver && bankroll === 0;
  const tableClosed = opponentBankroll <= 0;

  return (
    <div className="control-cluster p-1 text-zinc-100 sm:p-2">
      {(isReady || isRoundOver) && (
        <>
          <div className={`mb-3 font-black uppercase tracking-[0.07em] ${compact ? "text-xs" : "text-sm"}`}>
            {tableClosed ? "Opponent Felted" : isBankrupt ? "Out of Chips" : isRoundOver ? "Hand Complete" : "Table Actions"}
          </div>
          {isBankrupt ? (
            <UIButton
              onClick={onRescue}
              className={`${compact ? "min-h-[44px] border-2 px-3 py-2 text-sm" : "min-h-[56px] text-base"} w-full bg-amber-500 font-bold text-black shadow-[4px_4px_0_#000] hover:bg-amber-600`}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Get $500 Chips
            </UIButton>
          ) : (
            <UIButton
              onClick={isRoundOver ? onNext : onDeal}
              disabled={dealDisabled}
              className={`${compact ? "min-h-[44px] border-2 px-3 py-2 text-sm" : "min-h-[56px] text-base"} w-full bg-[var(--button-deal-bg)] text-[var(--button-text)] shadow-[4px_4px_0_#000]`}
            >
              <Hand className="mr-2 h-4 w-4" />
              {isRoundOver ? "Next Hand" : `Deal ${formatCurrency(buyInAmount)}`}
            </UIButton>
          )}
        </>
      )}

      {isPlayerTurn && (
        <>
          <div className={`mb-3 font-black uppercase tracking-[0.07em] ${compact ? "text-xs" : "text-sm"}`}>Your Move</div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <UIButton
              onClick={onCheckCall}
              className={`${compact ? "min-h-[44px] border-2 px-3 py-2 text-sm" : "min-h-[56px] text-base"} bg-[var(--button-hit-bg)] text-[var(--button-text)] shadow-[4px_4px_0_#000]`}
            >
              {toCall > 0 ? `Call ${formatCurrency(toCall)}` : "Check"}
            </UIButton>
            <UIButton
              onClick={onRaise}
              disabled={bankroll <= toCall}
              className={`${compact ? "min-h-[44px] border-2 px-3 py-2 text-sm" : "min-h-[56px] text-base"} bg-[var(--button-stand-bg)] text-[var(--button-text)] shadow-[4px_4px_0_#000]`}
            >
              <CircleDollarSign className="mr-1.5 h-4 w-4" />
              Raise {formatCurrency(raiseAmount)}
            </UIButton>
            <UIButton
              onClick={onFold}
              className={`${compact ? "col-span-2 min-h-[44px] border-2 px-3 py-2 text-sm" : "col-span-2 min-h-[56px] text-base"} bg-[var(--button-next-bg)] text-[var(--button-text)] shadow-[4px_4px_0_#000]`}
            >
              Fold
            </UIButton>
          </div>
        </>
      )}
    </div>
  );
}

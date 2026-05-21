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
    <div className="control-cluster text-zinc-100">
      {(isReady || isRoundOver) && (
        <>
          <div className={`control-title ${compact ? "text-xs" : "text-sm"}`}>
            {tableClosed ? "Opponent Felted" : isBankrupt ? "Out of Chips" : isRoundOver ? "Hand Complete" : "Table Actions"}
          </div>
          {isBankrupt ? (
            <UIButton
              onClick={onRescue}
              className={`${compact ? "min-h-[44px] px-3 py-2 text-sm" : "min-h-[56px] text-base"} action-button warn w-full`}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Get $500 Chips
            </UIButton>
          ) : (
            <UIButton
              onClick={isRoundOver ? onNext : onDeal}
              disabled={dealDisabled}
              className={`${compact ? "min-h-[44px] px-3 py-2 text-sm" : "min-h-[56px] text-base"} action-button primary w-full`}
            >
              <Hand className="mr-2 h-4 w-4" />
              {isRoundOver ? "Next Hand" : `Deal ${formatCurrency(buyInAmount)}`}
            </UIButton>
          )}
        </>
      )}

      {isPlayerTurn && (
        <>
          <div className={`control-title ${compact ? "text-xs" : "text-sm"}`}>Your Move</div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <UIButton
              onClick={onCheckCall}
              className={`${compact ? "min-h-[44px] px-3 py-2 text-sm" : "min-h-[56px] text-base"} action-button primary`}
            >
              {toCall > 0 ? `Call ${formatCurrency(toCall)}` : "Check"}
            </UIButton>
            <UIButton
              onClick={onRaise}
              disabled={bankroll <= toCall}
              className={`${compact ? "min-h-[44px] px-3 py-2 text-sm" : "min-h-[56px] text-base"} action-button secondary`}
            >
              <CircleDollarSign className="mr-1.5 h-4 w-4" />
              Raise {formatCurrency(raiseAmount)}
            </UIButton>
            <UIButton
              onClick={onFold}
              className={`${compact ? "col-span-2 min-h-[44px] px-3 py-2 text-sm" : "col-span-2 min-h-[56px] text-base"} action-button ghost`}
            >
              Fold
            </UIButton>
          </div>
        </>
      )}
    </div>
  );
}

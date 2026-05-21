import { Minus, Plus } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import UIButton from "./UIButton";
import Chip from "./Chip";

export default function BetControls({
  amount,
  chipValues,
  selectedChip,
  onSelectChip,
  onIncreaseBet,
  onDecreaseBet,
  disabled = false,
  compact = false,
}) {
  return (
    <div
      className={`control-cluster p-1 text-[var(--panel-text)] transition-opacity duration-200 sm:p-2 ${
        disabled ? "pointer-events-none opacity-55" : ""
      }`}
      aria-disabled={disabled || undefined}
    >
      <div className={`mb-3 font-black uppercase tracking-[0.07em] ${compact ? "text-xs sm:mb-3" : "text-sm sm:mb-4"}`}>
        Bet Controls
      </div>

      <div className={`mb-3 grid items-center gap-2 ${compact ? "grid-cols-[44px_1fr_44px] sm:mb-3 sm:grid-cols-[48px_1fr_48px]" : "grid-cols-[56px_1fr_56px] sm:mb-4 sm:grid-cols-[60px_1fr_60px] sm:gap-2.5"}`}>
        <UIButton
          onClick={onDecreaseBet}
          className={`${compact ? "h-10 w-10 sm:h-11 sm:w-11 border-2" : "h-12 w-12 sm:h-14 sm:w-14"} bg-[var(--bet-adjust-bg)] p-0 text-[var(--panel-text)] shadow-[4px_4px_0_#000]`}
          aria-label="Decrease bet"
          disabled={disabled}
        >
          <Minus className={compact ? "h-4 w-4" : "h-5 w-5"} />
        </UIButton>

        <div className={`surface-readout px-3 text-center ${compact ? "py-1.5 sm:py-2" : "py-2 sm:py-2.5"}`}>
          <div className={`${compact ? "text-xs" : "text-sm"} font-black uppercase tracking-[0.07em]`}>Buy-In / Raise</div>
          <div className="display-heavy numeric-tabular font-black leading-none" style={{ fontSize: compact ? "clamp(1.15rem, 5vw, 1.8rem)" : "clamp(1.75rem, 8vw, 3rem)" }}>
            {formatCurrency(amount)}
          </div>
        </div>

        <UIButton
          onClick={onIncreaseBet}
          className={`${compact ? "h-10 w-10 sm:h-11 sm:w-11 border-2" : "h-12 w-12 sm:h-14 sm:w-14"} bg-[var(--bet-adjust-bg)] p-0 text-[var(--panel-text)] shadow-[4px_4px_0_#000]`}
          aria-label="Increase bet"
          disabled={disabled}
        >
          <Plus className={compact ? "h-4 w-4" : "h-5 w-5"} />
        </UIButton>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 pt-0.5">
        {chipValues.map((value) => (
          <Chip
            key={value}
            value={value}
            active={selectedChip === value}
            onClick={() => onSelectChip(value)}
          />
        ))}
      </div>
    </div>
  );
}

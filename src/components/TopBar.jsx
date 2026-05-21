import { Coins, Crown, RefreshCcw, Volume2, VolumeX, TrendingUp } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import UIButton from "./UIButton";
import StatBlock from "./StatBlock";
import { THEMES } from "../theme/themes";
import { DIFFICULTY_PRESETS } from "../game/holdem";

export default function TopBar({
  bankroll,
  opponentBankroll = 0,
  buyInAmount,
  onReset,
  theme,
  onThemeChange,
  themeOptions = [],
  difficulty = "medium",
  onDifficultyChange,
  isMuted = false,
  onToggleMute,
  onOpenStats,
}) {
  return (
    <header className="w-full mb-4 shrink-0">
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <h1 className="md:hidden text-xl sm:text-2xl font-black uppercase text-[var(--page-text)]">River Room</h1>

        <div className="ml-auto grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-stretch gap-1.5 sm:gap-2">
          <StatBlock label="Stack" value={formatCurrency(bankroll)} icon={<Coins className="h-4 w-4 sm:h-5 sm:w-5" />} />
          <StatBlock label="Buy-In" value={formatCurrency(buyInAmount)} icon={<Crown className="h-4 w-4 sm:h-5 sm:w-5" />} />
          <UIButton
            className="min-h-[44px] w-auto px-3 text-sm bg-[var(--reset-button-bg)] text-[var(--reset-button-text)] shadow-[4px_4px_0_#000] sm:min-h-[48px] sm:px-4"
            onClick={onReset}
          >
            <RefreshCcw className="mr-1.5 h-4 w-4" /> Reset
          </UIButton>
        </div>
      </div>

      <div className="hidden md:block mt-4">
        <div className="topbar-shell p-3 lg:p-4 text-[var(--panel-text)]">
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="surface-chip px-2 py-1 text-xs font-black uppercase tracking-[0.08em]">
              Heads-Up Hold&apos;em
            </span>
            <span className="surface-chip surface-chip-alt px-2 py-1 text-xs font-black uppercase tracking-[0.08em]">
              River Room
            </span>
          </div>

          <h1 className="display-heavy font-black uppercase leading-none" style={{ fontSize: "clamp(2.1rem, 4.8vw, 5rem)" }}>
            River Room
          </h1>

          <p className="mt-3 max-w-2xl text-sm font-semibold text-[var(--panel-muted)] lg:text-base">
            Heads-up Texas Hold&apos;em with quick betting streets, community cards, and showdown scoring.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3" role="group" aria-label="Theme selector">
            {themeOptions.map((option) => {
              const hue = THEMES[option.key]?.hue ?? 208;
              const isActive = theme === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onThemeChange(option.key)}
                  aria-pressed={isActive}
                  aria-label={`${option.label} theme`}
                  title={option.label}
                  className="relative h-9 w-9 rounded-full border-[3px] border-black transition-transform"
                  style={{
                    background: `hsl(${hue} 50% 38%)`,
                    boxShadow: isActive
                      ? `0 0 0 2px hsl(${hue} 60% 70%), 3px 3px 0 #000`
                      : "2px 2px 0 #000",
                    transform: isActive ? "translateY(-2px)" : "none",
                  }}
                >
                  {isActive && (
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div className="surface-stat w-full p-3">
              <div className="mb-1.5 text-sm font-black uppercase tracking-[0.07em] text-[var(--panel-muted)]">Starting Stack</div>
              <div className="flex gap-1.5">
                {Object.entries(DIFFICULTY_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onDifficultyChange?.(key)}
                    className={`flex-1 rounded border-2 border-black py-2 text-sm font-black uppercase tracking-[0.06em] transition-all ${
                      difficulty === key
                        ? "bg-[var(--accent)] text-white shadow-[2px_2px_0_#000]"
                        : "bg-transparent text-[var(--panel-text)]/85 hover:text-[var(--panel-text)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="surface-stat w-full p-3">
              <div className="mb-1.5 text-sm font-black uppercase tracking-[0.07em] text-[var(--panel-muted)]">Settings</div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  title={isMuted ? "Unmute" : "Mute"}
                  className={`flex-1 flex items-center justify-center rounded border-2 border-black py-2 transition-all ${
                    isMuted
                      ? "bg-[var(--accent)] text-white shadow-[2px_2px_0_#000]"
                      : "bg-white/10 text-[var(--panel-text)] hover:bg-white/20"
                  }`}
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={onOpenStats}
                  aria-label="View session stats"
                  title="View stats"
                  className="flex-1 flex items-center justify-center rounded border-2 border-black py-2 bg-white/10 text-[var(--panel-text)] transition-all hover:bg-white/20"
                >
                  <TrendingUp className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          <div className="surface-stat mt-3 p-3">
            <div className="mb-1 text-sm font-black uppercase tracking-[0.07em] text-[var(--panel-muted)]">Opponent Stack</div>
            <div className="numeric-tabular text-2xl font-black">{formatCurrency(opponentBankroll)}</div>
          </div>
        </div>
      </div>
    </header>
  );
}

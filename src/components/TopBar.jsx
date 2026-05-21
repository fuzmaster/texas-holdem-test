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
    <div className="topbar-shell">
      <div className="brand-lockup">
        <span className="brand-kicker">Heads-Up Hold&apos;em</span>
        <h1>River Room</h1>
      </div>

      <div className="top-stats">
        <StatBlock label="Your Stack" value={formatCurrency(bankroll)} icon={<Coins className="h-4 w-4" />} />
        <StatBlock label="Buy-In" value={formatCurrency(buyInAmount)} icon={<Crown className="h-4 w-4" />} />
        <StatBlock label="Opponent" value={formatCurrency(opponentBankroll)} icon={<Coins className="h-4 w-4" />} />
      </div>

      <div className="top-actions">
        <div className="theme-dots" role="group" aria-label="Theme selector">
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
                className="theme-dot"
                style={{
                  background: `hsl(${hue} 50% 42%)`,
                  boxShadow: isActive ? `0 0 0 3px #FFF8E7, 0 0 22px hsl(${hue} 70% 58% / 0.55)` : "none",
                }}
              />
            );
          })}
        </div>

        <div className="difficulty-tabs" role="group" aria-label="Starting stack">
          {Object.entries(DIFFICULTY_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => onDifficultyChange?.(key)}
              className={difficulty === key ? "active" : ""}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={onToggleMute} aria-label={isMuted ? "Unmute" : "Mute"} title={isMuted ? "Unmute" : "Mute"} className="icon-button">
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button type="button" onClick={onOpenStats} aria-label="View session stats" title="View stats" className="icon-button">
          <TrendingUp className="h-4 w-4" />
        </button>
        <UIButton className="reset-compact" onClick={onReset}>
          <RefreshCcw className="h-4 w-4" /> Reset
        </UIButton>
      </div>
    </div>
  );
}

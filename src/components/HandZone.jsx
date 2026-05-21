import { AnimatePresence } from "framer-motion";
import CardFace from "./CardFace";

function HandGroup({
  cards,
  total,
  hiddenSecond,
  hiddenAll,
  revealHidden,
  isActive,
  label,
  isSplitView,
}) {
  const cardCount = Math.max(1, cards.length);
  const rowStyle = {
    "--cards-in-hand": String(cardCount),
    "--card-gap": isSplitView ? "0.4rem" : "0.5rem",
    "--card-w": isSplitView
      ? "clamp(40px, calc((100% - (var(--cards-in-hand) - 1) * var(--card-gap)) / var(--cards-in-hand)), 98px)"
      : "clamp(52px, calc((100% - (var(--cards-in-hand) - 1) * var(--card-gap)) / var(--cards-in-hand)), 144px)",
  };

  return (
    <div
      className={`w-full min-w-0 rounded border-4 p-2 sm:p-3 ${isActive ? "border-[var(--accent)] bg-black/10" : "border-black/30"}`}
      style={{ boxShadow: isActive ? "0 0 0 2px var(--accent)" : "none" }}
      aria-current={isActive ? "true" : undefined}
    >
      {label ? (
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[0.65rem] font-black uppercase tracking-[0.1em] text-[var(--hand-title)]">{label}</span>
          <span className="numeric-tabular text-lg font-black text-[var(--hand-total)]">{total}</span>
        </div>
      ) : null}
      <div
        className="flex min-w-0 flex-nowrap items-start justify-center overflow-hidden"
        style={{ minHeight: "var(--card-h)", gap: "var(--card-gap)", ...rowStyle }}
      >
        <AnimatePresence initial={false}>
          {cards.map((card, idx) => (
            <CardFace
              key={card.id}
              card={card}
              hidden={hiddenAll || (hiddenSecond && idx === 1)}
              reveal={revealHidden}
              index={idx}
            />
          ))}
        </AnimatePresence>
        {cards.length === 0 ? (
          <div className="flex w-full items-center justify-center py-4 text-sm font-semibold text-[var(--hand-empty)]">Waiting for deal</div>
        ) : null}
      </div>
    </div>
  );
}

export default function HandZone({
  title,
  total,
  hand,
  hands = null,
  handTotals = null,
  activeHandIndex = 0,
  hiddenSecond = false,
  hiddenAll = false,
  revealHidden = false,
  meta = null,
}) {
  const resolvedHands = hands ?? [hand ?? []];
  const resolvedTotals = handTotals ?? [total];
  const isSplitView = resolvedHands.length > 1;

  return (
    <section className="mx-auto w-full max-w-[44rem] px-2 py-3 sm:px-3 sm:py-4" aria-label={`${title} hand`}>
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-black uppercase tracking-[0.08em] text-[var(--hand-title)]">{title}</div>
          <div className="numeric-tabular text-3xl font-black leading-none text-[var(--hand-total)] sm:text-4xl">{total}</div>
        </div>
        {meta ? <div className="flex shrink-0 items-start">{meta}</div> : null}
      </div>
      <div className={isSplitView ? "grid grid-cols-1 gap-2 md:grid-cols-2" : ""}>
        {resolvedHands.map((cards, idx) => (
          <HandGroup
            key={`${title}-hand-${idx}`}
            cards={cards}
            total={resolvedTotals[idx] ?? "--"}
            hiddenSecond={hiddenSecond}
            hiddenAll={hiddenAll}
            revealHidden={revealHidden}
            isActive={!isSplitView || idx === activeHandIndex}
            label={isSplitView ? `Hand ${idx + 1}` : null}
            isSplitView={isSplitView}
          />
        ))}
      </div>
    </section>
  );
}

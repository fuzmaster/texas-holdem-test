export default function Chip({ value, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-active={active || undefined}
      className={`chip-button relative h-14 w-14 rounded-full font-black text-[var(--chip-text)] transition ${active ? "-translate-y-1" : ""}`}
      style={{ background: active ? "var(--chip-active-bg)" : "var(--chip-bg)" }}
    >
      <span className="text-sm">${value}</span>
    </button>
  );
}

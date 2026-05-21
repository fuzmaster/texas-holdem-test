export default function StatBlock({ label, value, icon }) {
  return (
    <div className="surface-stat text-[var(--panel-text)]">
      <div className="flex items-center gap-2">
        <div className="surface-stat-icon shrink-0">{icon}</div>
        <div className="min-w-0">
          <div className="text-[0.62rem] font-black uppercase tracking-[0.12em] text-[var(--panel-muted)]">{label}</div>
          <div className="numeric-tabular text-base font-black leading-none sm:text-lg">{value}</div>
        </div>
      </div>
    </div>
  );
}

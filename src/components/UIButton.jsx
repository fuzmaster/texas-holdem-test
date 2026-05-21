export default function UIButton({ children, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`ui-button inline-flex min-h-[50px] select-none items-center justify-center gap-2 rounded-full border-0 px-5 py-3 text-sm font-black uppercase tracking-[0.08em] transition active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-100 touch-manipulation ${className}`}
    >
      {children}
    </button>
  );
}

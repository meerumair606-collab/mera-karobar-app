export default function KarrobarLogo({ showText = true, size = "md" }) {
  const sizes = { sm: "w-8 h-8", md: "w-9 h-9", lg: "w-12 h-12" };
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`${sizes[size]} rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 relative overflow-hidden`}>
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4v16M6 12l8-8M6 12l8 8" />
          <path d="M16 6l2 2-2 2" className="opacity-70" />
        </svg>
        <span className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
      </span>
      {showText && <span className="font-bold tracking-tight">Karrobar</span>}
    </span>
  );
}
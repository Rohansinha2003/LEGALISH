export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden
        className="flex h-6 w-6 items-center justify-center rounded-md bg-ink font-serif text-[15px] leading-none text-on-ink"
      >
        §
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-fg">LegalSaathi</span>
    </span>
  );
}

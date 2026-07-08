export default function MarketingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className="h-full font-sans flex flex-col text-(--ink)"
      style={{ background: 'radial-gradient(90% 120% at 100% 0%, var(--accent-bg), transparent 55%), radial-gradient(70% 100% at 0% 0%, color-mix(in srgb, var(--paid) 6%, transparent), transparent 50%), var(--paper)' }}
    >
      <div className="flex-1 min-h-0 overflow-y-auto scroll-smooth">
        <div className="max-w-7xl mx-auto w-full flex flex-col min-h-full px-4 sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
}

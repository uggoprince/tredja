import Link from 'next/link';
import { paths } from '@/lib/paths';

const FEATURES = [
  {
    title: 'Dues tracking',
    body: "Set annual rates, track who's paid, and let members check their own status — no more end-of-year reconciliation.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="15" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    title: 'Project funding',
    body: 'Raise for a roof, a generator, a building fund — with a live progress bar everyone can watch move.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
  {
    title: 'Public transparency',
    body: 'A read-only portal anyone can visit — real figures, updated as the books do, with nothing to hide.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

const MEMBER_ROWS = [
  { initials: 'AO', name: 'Adaeze Okonkwo', amount: '₦18,000', paid: true },
  { initials: 'EN', name: 'Emeka Nwosu', amount: '₦18,000', paid: true },
  { initials: 'TB', name: 'Tunde Bakare', amount: '₦18,000', paid: false },
];

export default function LandingPage() {
  return (
    <>
      <div className="">
        <nav className="flex items-center gap-3.5 py-6.5 w-full">
          <div className="w-8.5 h-8.5 rounded-[10px] bg-(--ink) text-(--paper) flex items-center justify-center font-mono font-semibold text-sm shrink-0">Tr</div>
          <div className="text-[16px] font-bold tracking-[-0.01em]">Tredger</div>
          <div className="ml-auto hidden md:flex items-center gap-7.5">
            {/* <a href="#features" className="text-[14px] font-medium text-(--ink-soft)">Features</a> */}
            {/* <a href="#preview" className="text-[14px] font-medium text-(--ink-soft)">See a portal</a> */}
            {/* <a href="#" className="text-[14px] font-medium text-(--ink-soft)">Pricing</a> */}
          </div>
          <Link href={paths.adminOrgPicker()} className="text-[13.5px] font-medium text-(--ink-soft)">Sign in</Link>
          <Link href={paths.signup()} className="font-sans text-[13.5px] font-semibold px-4.5 py-2.25 rounded-full bg-(--ink) text-(--paper)">Get started</Link>
        </nav>
      </div>

      <div className="">
        <section className="grid md:grid-cols-2 gap-10 md:gap-14 items-center pt-9 pb-16 md:py-16">
          <div>
            {/* <div className="font-mono text-[11.5px] tracking-[0.14em] uppercase text-(--accent-ink) flex items-center gap-2.25 mb-4.5">
              <span className="w-1.75 h-1.75 rounded-full bg-(--paid) shadow-[0_0_0_3px_var(--paid-bg)]" />
              Open by default
            </div> */}
            <h1 className="text-[38px] md:text-[52px] leading-[1.06] font-extrabold tracking-[-0.03em] m-0 mb-5">
              Every books,<br />
              <span className="text-(--accent-ink)">in the open.</span>
            </h1>
            <p className="text-[17px] text-(--ink-soft) max-w-115 leading-[1.6] mb-7.5">
              Tredger gives your organization or team public ledger for dues and project funds so every member can see what came in, and where it went, without asking.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <Link
                href={paths.signup()}
                className="inline-flex items-center gap-2 font-sans text-[14.5px] font-semibold px-5.5 py-3.25 rounded-full
                           bg-(--accent-ink) text-white shadow-[0_10px_24px_-10px_rgba(47,111,219,0.55)]"
              >
                Get started free
              </Link>
              {/* <a href="#preview" className="inline-flex items-center gap-2 font-sans text-[14.5px] font-semibold px-5.5 py-3.25 rounded-full text-(--ink-soft) border border-(--line-strong) bg-(--surface)">
                See a live example →
              </a> */}
            </div>
            {/* <div className="mt-8 font-mono text-[11.5px] text-(--faint) tracking-[0.02em]">
              Trusted by Grace Chapel, Ikoyi Assembly · Lagos
            </div> */}
          </div>

          <div className="relative" id="preview">
            <div className="bg-(--surface) border border-(--line) rounded-[20px] shadow-(--shadow-pop) p-5.5 rotate-[0.4deg]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7.5 h-7.5 rounded-[9px] bg-(--ink) text-(--paper) flex items-center justify-center font-mono text-[12px] font-semibold">GC</div>
                  <div>
                    <div className="text-[13.5px] font-semibold">Grace Chapel</div>
                    <div className="font-mono text-[10px] text-(--muted-foreground)">Open records · 2026</div>
                  </div>
                </div>
                <span className="font-mono text-[10px] tracking-[0.06em] uppercase px-2.25 py-1 rounded-full bg-(--paid-bg) text-(--paid-ink) border border-(--paid-bg)">Public</span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-(--surface-2) rounded-[10px] p-3.25">
                  <div className="font-mono text-[9.5px] tracking-[0.09em] uppercase text-(--muted-foreground)">Dues collected</div>
                  <div className="font-mono text-[19px] font-semibold mt-1.25 tabular-nums tracking-[-0.01em]">
                    <span className="font-normal text-muted-foreground text-[0.78em] mr-[0.08em]">₦</span>180,000
                  </div>
                </div>
                <div className="bg-(--surface-2) rounded-[10px] p-3.25">
                  <div className="font-mono text-[9.5px] tracking-[0.09em] uppercase text-(--muted-foreground)">Project funds</div>
                  <div className="font-mono text-[19px] font-semibold mt-1.25 tabular-nums tracking-[-0.01em]">
                    <span className="font-normal text-muted-foreground text-[0.78em] mr-[0.08em]">₦</span>2,870,000
                  </div>
                </div>
              </div>

              {MEMBER_ROWS.map((r) => (
                <div key={r.name} className="flex items-center gap-2.5 py-2.25 border-b border-(--line) last:border-b-0 text-[12.5px]">
                  <span className="w-5.5 h-5.5 rounded-full bg-(--surface-2) border border-(--line) flex items-center justify-center font-mono text-[8.5px] font-semibold text-(--ink-soft) shrink-0">{r.initials}</span>
                  <span className="flex-1 font-medium">{r.name}</span>
                  <span className="font-mono text-[12px] text-(--ink-soft) tabular-nums">{r.amount}</span>
                  <span className={'font-mono text-[9.5px] px-2 py-0.5 rounded-full ' + (r.paid ? 'bg-(--paid-bg) text-(--paid-ink)' : 'bg-(--unpaid-bg) text-(--unpaid-ink)')}>
                    {r.paid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
              ))}
            </div>

            <div className="hidden md:block absolute -top-16 -right-4 -rotate-3 z-10 bg-(--surface) border border-(--line) rounded-[14px] shadow-(--shadow-card) px-3.5 py-3">
              <div className="font-mono text-[9px] tracking-[0.08em] uppercase text-(--muted-foreground)">Roof fund</div>
              <div className="font-mono text-[20px] font-bold text-(--accent-ink) mt-0.5">64%</div>
            </div>
          </div>
        </section>
      </div>

        <section className="py-5 pb-20 md:pb-24" id="features">
          <div className="text-center max-w-140 mx-auto mb-10 md:mb-12">
            <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-(--accent-ink) mb-3.5">Why Tredger</div>
            <h2 className="text-[26px] md:text-[32px] font-bold tracking-[-0.02em] m-0 mb-3">Built for transparency, not spreadsheets.</h2>
            <p className="text-[15.5px] text-muted-foreground m-0 leading-[1.6]">
              Everything a treasurer already tracks — dues, projects, giving, donations — made visible to the people it belongs to.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-(--surface) border border-(--line) rounded-[20px] shadow-(--shadow-card) p-6.5">
                <div className="w-10.5 h-10.5 rounded-xl bg-(--accent-bg) text-(--accent-ink) flex items-center justify-center mb-4.5">
                  {f.icon}
                </div>
                <h3 className="text-[16.5px] font-semibold m-0 mb-2 tracking-[-0.01em]">{f.title}</h3>
                <p className="text-[13.5px] text-muted-foreground leading-[1.55] m-0">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

      <footer className="border-t border-(--line) py-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-6.5 h-6.5 rounded-lg bg-(--ink) text-(--paper) flex items-center justify-center font-mono text-[11px] font-semibold">Tr</div>
          <div className="text-[13.5px] font-bold">Tredger</div>
        </div>
        <div className="font-mono text-[11px] text-(--faint)">© 2026 Tredger · Open finance for teams and medium-sized organizations</div>
      </footer>
    </>
  );
}

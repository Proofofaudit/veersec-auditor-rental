import Link from "next/link";
import { Arrow, HY_CONTAINER } from "@/components/ui/Primitives";

export default function NotFound() {
  return (
    <section className="bg-[var(--vs-bg)] py-24">
      <div className={HY_CONTAINER}>
        <div className="max-w-2xl rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-8 shadow-[var(--vs-shadow-subtle)]">
          <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vs-crimson)]">
            404 · Route not found
          </p>
          <h1 className="vs-display m-0 mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] text-[var(--vs-fg)]">
            This auditor rental route does not exist.
          </h1>
          <p className="m-0 mt-3 text-base leading-relaxed text-[var(--vs-body)]">
            Browse verified Web3 auditors, manage active Base Sepolia escrow bookings, or publish
            your rate card in Auditor Studio.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="vs-btn px-5 text-sm">
              Go to Overview
              <Arrow size={14} />
            </Link>
            <Link href="/listings" className="vs-btn-secondary px-5 text-sm">
              Auditor Roster
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

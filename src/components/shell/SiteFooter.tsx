import Link from "next/link";
import { HY_CONTAINER, VeerSecMark } from "@/components/ui/Primitives";
import { ACCEPTANCE_WINDOW_SECONDS, MIN_LISTING_SCORE, RENTAL_CHAIN_ID } from "@/lib/auditorRental";

const MARKETPLACE_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/listings", label: "Verified Auditor Roster" },
  { href: "/bookings", label: "Bookings & Escrow Ledger" },
];

const WORKSPACE_LINKS = [
  { href: "/auditor", label: "Auditor Listing Studio" },
  { href: "/contracts", label: "Escrow & Policy Spec" },
  { href: "/#slot-estimator", label: "Rate & Slot Estimator" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--vs-rule)] bg-[var(--vs-surface)] text-[var(--vs-fg)]">
      <div className={`${HY_CONTAINER} py-14 sm:py-16`}>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <VeerSecMark />
              <span className="text-[1rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                VeerSec Auditor Rental
              </span>
            </div>
            <p className="m-0 mt-3 max-w-[46ch] text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
              Tier-gated Web3 security researcher marketplace with non-overlapping slot locking,
              USDC escrow verification on Base Sepolia (Chain {RENTAL_CHAIN_ID}), and proof-bound
              delivery settlement.
            </p>
            <p className="vs-mono m-0 mt-4 text-[0.75rem] text-[var(--vs-muted)]">
              Minimum listing threshold: {MIN_LISTING_SCORE} score · Acceptance window:{" "}
              {ACCEPTANCE_WINDOW_SECONDS / 86400} days
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3">
            <div>
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Marketplace
              </p>
              <ul className="m-0 mt-3 list-none space-y-2.5 p-0 text-[0.875rem]">
                {MARKETPLACE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[var(--vs-body)] no-underline hover:text-[var(--vs-fg)] hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Workspaces
              </p>
              <ul className="m-0 mt-3 list-none space-y-2.5 p-0 text-[0.875rem]">
                {WORKSPACE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[var(--vs-body)] no-underline hover:text-[var(--vs-fg)] hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 md:col-span-1">
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Protocol Parameters
              </p>
              <ul className="vs-mono m-0 mt-3 list-none space-y-2 p-0 text-[0.75rem] text-[var(--vs-muted)]">
                <li>Chain ID: {RENTAL_CHAIN_ID}</li>
                <li>Asset: USDC (6 decimals)</li>
                <li>Lock: Non-overlap GiST</li>
                <li>API: /_backend/api/auditor-rental</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--vs-rule)] pt-6 text-[0.75rem] text-[var(--vs-muted)]">
          <span>veersec.com · Auditor Rental Marketplace</span>
          <span className="vs-mono">Base Sepolia (84532) · Proof of Audits</span>
        </div>
      </div>
    </footer>
  );
}

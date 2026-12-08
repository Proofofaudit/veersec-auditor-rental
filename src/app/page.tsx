import Image from "next/image";
import Link from "next/link";
import { ArchitectureFigures } from "@/components/rental/ArchitectureFigures";
import { DualAudienceSection } from "@/components/rental/DualAudienceSection";
import { MarketplaceFeed } from "@/components/rental/MarketplaceFeed";
import { RentalCalculator } from "@/components/rental/RentalCalculator";
import { RentalEscrowFlow } from "@/components/rental/RentalEscrowFlow";
import { Arrow, HY_CONTAINER, Section, SectionHead } from "@/components/ui/Primitives";
import {
  ACCEPTANCE_WINDOW_SECONDS,
  BOOKING_STAGES,
  MIN_LISTING_SCORE,
  RENTAL_CHAIN_ID,
} from "@/lib/auditorRental";

const GUARANTEE_ITEMS = [
  { label: "Escrow Network", value: `Base Sepolia (${RENTAL_CHAIN_ID})` },
  { label: "Settlement Asset", value: "USDC · 6 decimals" },
  { label: "Researcher Gate", value: `Tier T4+ (>= ${MIN_LISTING_SCORE} score)` },
  { label: "Acceptance Window", value: `${ACCEPTANCE_WINDOW_SECONDS / 86400} days post-delivery` },
  { label: "Schedule Lock", value: "PostgreSQL GiST exclusion" },
];

export default function HomePage() {
  return (
    <>
      {/* Architectural Hero with Dusk Monolith Atmosphere & Interactive Workbench */}
      <header className="relative overflow-hidden border-b border-[var(--vs-rule)] bg-[var(--vs-bg)] pt-14 pb-16 sm:pt-20 sm:pb-24">
        {/* Bespoke atmospheric basalt horizon anchored at lower horizon, masked smoothly to obsidian */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/hero-horizon.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-bottom opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,12,0.88) 0%, rgba(8,9,12,0.34) 44%, rgba(8,9,12,0.52) 78%, #08090c 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 50% at 50% 10%, rgba(8,9,12,0.75) 0%, transparent 100%)",
            }}
          />
        </div>

        <div className={`relative z-10 ${HY_CONTAINER}`}>
          <div className="max-w-[58rem]">
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.16em] text-[var(--vs-muted)]">
              VeerSec Auditor Rental · On-Demand Smart Contract Security
            </p>

            <h1 className="vs-display m-0 mt-4 text-[clamp(2.5rem,5.2vw,4.35rem)] leading-[1.02] text-[var(--vs-fg)]">
              Book vetted auditors on escrow.
            </h1>

            <p className="m-0 mt-5 max-w-[56ch] text-[1.0625rem] leading-[1.6] text-[var(--vs-body)]">
              Hire verified T1–T4 Web3 security researchers for urgent PR diff reviews, fix
              verifications, or dedicated audit sprints. Transparent USDC rates, upfront Base Sepolia
              custody, and deterministic 7-day acceptance.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a href="#roster" className="vs-btn px-5 text-[0.9375rem]">
                Browse Auditor Roster
                <Arrow size={14} />
              </a>
              <Link href="/auditor" className="vs-btn-secondary px-5 text-[0.9375rem]">
                List Availability
              </Link>
              <a
                href="#slot-estimator"
                className="vs-link vs-mono ml-1 text-[0.8125rem] text-[var(--vs-body)]"
              >
                Estimate slot price →
              </a>
            </div>
          </div>

          <div className="mt-12 sm:mt-14">
            <RentalEscrowFlow />
          </div>

          {/* Unboxed Horizontal Protocol Telemetry Strip */}
          <dl className="m-0 mt-10 grid grid-cols-2 gap-6 border-t border-[var(--vs-rule)] pt-7 sm:grid-cols-3 lg:grid-cols-5">
            {GUARANTEE_ITEMS.map((item) => (
              <div key={item.label}>
                <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
                  {item.label}
                </dt>
                <dd className="vs-mono m-0 mt-1 text-[0.8125rem] font-medium text-[var(--vs-fg)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Architectural Mechanism Figures (Linear FIG 0.1 - 0.3 style) */}
      <Section id="how-it-works" tone="surface" labelledBy="how-it-works-title">
        <div className="max-w-[56rem]">
          <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
            Execution Architecture
          </p>
          <h2
            id="how-it-works-title"
            className="vs-display m-0 mt-3 text-[clamp(1.9rem,3.6vw,2.85rem)] leading-[1.08]"
          >
            <span className="text-[var(--vs-fg)]">Built for velocity without blind trust.</span>{" "}
            <span className="text-[var(--vs-muted)]">
              Every engagement locks rate snapshots, exclusive time ranges, and verifiable Base
              Sepolia custody before work begins.
            </span>
          </h2>
        </div>

        <ArchitectureFigures />
      </Section>

      {/* Verified Auditor Roster */}
      <Section id="roster" tone="white" labelledBy="roster-title">
        <SectionHead
          id="roster-title"
          eyebrow="Verified Talent"
          title="Published auditor roster."
          titleMuted="Hourly, daily & monthly slots."
          lead="Filter by engagement intent, Proof of Audits tier floor, and domain specialization. Compare up to three researchers side-by-side before reserving a slot."
          aside={
            <Link href="/listings" className="vs-btn-secondary px-4 text-sm">
              Full Roster Directory
              <Arrow size={13} />
            </Link>
          }
        />
        <div className="mt-10">
          <MarketplaceFeed limit={6} />
        </div>
      </Section>

      {/* Dual-Sided Marketplace + Benchmark */}
      <Section id="why-rental" tone="surface" labelledBy="why-rental-title">
        <DualAudienceSection />
      </Section>

      {/* Interactive Slot & Rate Estimator */}
      <Section id="slot-estimator" tone="white" labelledBy="estimator-title">
        <SectionHead
          id="estimator-title"
          eyebrow="Pricing & Schedule"
          title="Deterministic escrow modeling."
          titleMuted="BigInt USDC & deadlines."
          lead="Simulate exact Base Sepolia USDC deposits, calendar slot end timestamps, and 7-day acceptance deadlines before creating a booking."
        />
        <div className="mt-10">
          <RentalCalculator />
        </div>
      </Section>

      {/* Escrow State Machine & Score Isolation */}
      <Section id="lifecycle" tone="surface" rules={false} labelledBy="lifecycle-title">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
              Score Isolation Guarantee
            </p>
            <h2
              id="lifecycle-title"
              className="vs-display m-0 mt-3 text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.1] text-[var(--vs-fg)]"
            >
              Client reviews never distort bug-finding tiers.
            </h2>
            <p className="m-0 mt-3.5 text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
              Completed rental engagements record 1–5 star ratings and trigger EAS delivery
              attestations while keeping canonical Proof of Audits tier placement cleanly isolated.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/bookings" className="vs-btn px-4 text-xs">
                Open Bookings Console
                <Arrow size={13} />
              </Link>
              <Link href="/contracts" className="vs-btn-secondary px-4 text-xs">
                Architecture Spec
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[#0b0d12] lg:col-span-8">
            <div className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-5 py-3 text-xs">
              <span className="vs-mono uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Eight-Stage Booking &amp; Settlement State Machine
              </span>
            </div>
            <ol className="m-0 list-none divide-y divide-[var(--vs-rule)] p-0">
              {BOOKING_STAGES.map((stage, idx) => (
                <li
                  key={stage.status}
                  className="grid gap-2 px-5 py-3.5 transition-colors hover:bg-white/[0.02] sm:grid-cols-[13rem_1fr_auto] sm:items-center sm:gap-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="vs-mono text-[0.75rem] font-semibold text-[var(--vs-fg)]">
                      0{idx + 1} · {stage.name}
                    </span>
                  </div>
                  <p className="m-0 text-[0.8125rem] leading-snug text-[var(--vs-body)]">
                    {stage.summary}
                  </p>
                  <div className="flex items-center gap-2 sm:justify-end">
                    <span className="vs-mono rounded border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-2 py-0.5 text-[0.625rem] uppercase text-[var(--vs-muted)]">
                      {stage.actor}
                    </span>
                    <span className="vs-mono rounded border border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] px-2 py-0.5 text-[0.625rem] uppercase text-[var(--vs-ice)]">
                      {stage.escrowState}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>
    </>
  );
}

import Link from "next/link";
import { DualAudienceSection } from "@/components/rental/DualAudienceSection";
import { MarketplaceFeed } from "@/components/rental/MarketplaceFeed";
import { RentalCalculator } from "@/components/rental/RentalCalculator";
import { RentalEscrowFlow } from "@/components/rental/RentalEscrowFlow";
import { Arrow, PageHeader, Section, SectionHead } from "@/components/ui/Primitives";
import {
  ACCEPTANCE_WINDOW_SECONDS,
  BOOKING_STAGES,
  MIN_LISTING_SCORE,
  RENTAL_CHAIN_ID,
} from "@/lib/auditorRental";

const MECHANISM_STEPS = [
  {
    n: "01",
    tag: "Rate Card",
    title: "Select tier-gated talent",
    body: "Researchers with canonical Proof of Audits score >= 50 publish transparent hourly, daily, or monthly USDC rates and specialization tags.",
    invariant: "Tier Gate: Score >= 50",
  },
  {
    n: "02",
    tag: "Slot Lock",
    title: "Reserve an exclusive window",
    body: "Rate cards snapshot directly onto your booking while schedule-overlap protection prevents double-booking across active engagements.",
    invariant: "Agreed Price = Units x Rate",
  },
  {
    n: "03",
    tag: "USDC Escrow",
    title: "Fund Base Sepolia escrow",
    body: "Escrowed USDC remains locked on Base Sepolia (84532) with unique transaction-event verification until deliverables are reviewed.",
    invariant: "Non-custodial hold · 0% buyer markup",
  },
  {
    n: "04",
    tag: "Proof & Rating",
    title: "Verify delivery & settle",
    body: "Delivery proof starts a 7-day acceptance window. Acceptance releases escrow, triggers EAS attestation, and unlocks 1–5 star ratings.",
    invariant: "Stale deliveries escalate to review",
  },
];

export default function HomePage() {
  return (
    <>
      <PageHeader
        eyebrow="VeerSec · On-Demand Security Researchers"
        title="Book vetted auditors on"
        titleEm="escrow."
        lead="Hire verified T1–T4 Web3 security researchers for PR diff reviews, fix verification, advisory sprints, or focused audits. Transparent USDC rates, guaranteed upfront escrow, and 7-day proof acceptance."
        tone="white"
        actions={
          <>
            <a href="#roster" className="vs-btn-accent px-5 text-[0.9375rem]">
              Browse Auditor Roster
              <Arrow size={14} />
            </a>
            <a href="#slot-estimator" className="vs-btn-secondary px-5 text-[0.9375rem]">
              Estimate Slot Price
            </a>
            <Link href="/auditor" className="vs-link ml-1 text-[0.9375rem] font-medium">
              List Availability →
            </Link>
          </>
        }
        artifact={<RentalEscrowFlow />}
        stripLead="Verified Marketplace Guarantees"
        strip={[
          { label: "Escrow network", value: `Base Sepolia (${RENTAL_CHAIN_ID})` },
          { label: "Settlement asset", value: "USDC (6 decimals)" },
          { label: "Researcher gate", value: `Tier T4+ (>= ${MIN_LISTING_SCORE} score)` },
          {
            label: "Acceptance window",
            value: `${ACCEPTANCE_WINDOW_SECONDS / 86400} days after delivery`,
            href: "/contracts",
          },
        ]}
      />

      {/* 01: Mechanism */}
      <Section id="how-it-works" tone="surface" labelledBy="how-it-works-title">
        <SectionHead
          id="how-it-works-title"
          index="01"
          eyebrow="How It Works"
          title="Four steps from slot reservation to"
          titleEm="settlement."
          lead="Built around Proof of Audits reputation tiers and EAS attestations while isolating rental client ratings from bug-finding rank."
        />

        <ol className="vs-hairline-grid m-0 mt-12 grid-cols-1 list-none overflow-hidden rounded-[var(--vs-radius-lg)] p-0 sm:grid-cols-2 lg:grid-cols-4">
          {MECHANISM_STEPS.map((step) => (
            <li key={step.n} className="vs-hairline-cell flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="vs-mono text-[0.75rem] font-semibold text-[var(--vs-accent)]">
                    {step.n}
                  </span>
                  <span className="vs-mono rounded bg-[var(--vs-surface)] px-2 py-0.5 text-[0.6875rem] text-[var(--vs-body)]">
                    {step.tag}
                  </span>
                </div>
                <h3 className="m-0 mt-4 text-[1.125rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                  {step.title}
                </h3>
                <p className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
                  {step.body}
                </p>
              </div>
              <p className="vs-mono m-0 mt-5 border-t border-[var(--vs-rule)] pt-3 text-[0.6875rem] text-[var(--vs-muted)]">
                {step.invariant}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* 02: Verified Auditor Roster */}
      <Section id="roster" tone="white" labelledBy="roster-title">
        <SectionHead
          id="roster-title"
          index="02"
          eyebrow="Verified Talent"
          title="Published auditor"
          titleEm="roster."
          lead="Filter by engagement intent, tier threshold, and specialization. Compare up to three researchers side-by-side or inspect tabular hourly, daily, and monthly rates."
          aside={
            <Link href="/listings" className="vs-btn-secondary px-4 text-sm">
              Full Roster Page
              <Arrow size={13} />
            </Link>
          }
        />
        <div className="mt-10">
          <MarketplaceFeed limit={6} />
        </div>
      </Section>

      {/* 03: Dual-Sided Value + Obsidian Comparison Strip */}
      <Section id="why-rental" tone="surface" labelledBy="why-rental-title">
        <DualAudienceSection />
      </Section>

      {/* 04: Interactive Slot & Rate Estimator */}
      <Section id="slot-estimator" tone="white" labelledBy="estimator-title">
        <SectionHead
          id="estimator-title"
          index="04"
          eyebrow="Pricing & Schedule"
          title="Model slot pricing and"
          titleEm="windows."
          lead="Preview exact USDC escrow deposits, calendar end timestamps, and 7-day acceptance deadlines before creating a booking."
        />
        <div className="mt-10">
          <RentalCalculator />
        </div>
      </Section>

      {/* 05: 8-Stage Lifecycle & Score Isolation */}
      <Section id="lifecycle" tone="surface" rules={false} labelledBy="lifecycle-title">
        <SectionHead
          id="lifecycle-title"
          index="05"
          eyebrow="Escrow State Machine"
          title="Eight clear stages from slot to"
          titleEm="close."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
              Score Isolation Guarantee
            </p>
            <h3 className="vs-display m-0 mt-2.5 text-[1.75rem] leading-[1.12] text-[var(--vs-fg)]">
              Ratings stay fair for researchers.
            </h3>
            <p className="m-0 mt-2.5 text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
              Completed engagement reviews build your public 5-star rental rating and onchain EAS
              attestation track record—without altering or risking your canonical Proof of Audits
              bug-finding tier placement.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/bookings" className="vs-btn px-4 text-xs">
                Open Bookings Console
                <Arrow size={13} />
              </Link>
              <Link href="/contracts" className="vs-btn-secondary px-4 text-xs">
                Technical Architecture
              </Link>
            </div>
          </div>

          <ol className="vs-hairline-grid m-0 list-none grid-cols-1 overflow-hidden rounded-[var(--vs-radius-lg)] p-0 sm:grid-cols-2 lg:col-span-8">
            {BOOKING_STAGES.map((stage, idx) => (
              <li key={stage.status} className="vs-hairline-cell flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
                      0{idx + 1} · {stage.name}
                    </span>
                    <span className="vs-mono rounded-full border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-2 py-0.5 text-[0.625rem] font-medium uppercase text-[var(--vs-body)]">
                      Escrow: {stage.escrowState}
                    </span>
                  </div>
                  <p className="m-0 mt-2 text-[0.875rem] leading-[1.55] text-[var(--vs-body)]">
                    {stage.summary}
                  </p>
                </div>
                <p className="vs-mono m-0 mt-3 text-[0.6875rem] text-[var(--vs-muted)]">
                  Actor: {stage.actor}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Section>
    </>
  );
}

import Link from "next/link";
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
    method: "publishListing()",
    title: "Tier-gated rate cards",
    body: "Researchers with canonical Proof of Audits score >= 50 publish hourly, daily, or monthly USDC rate cards and service scopes.",
    invariant: "MIN_LISTING_SCORE = 50",
  },
  {
    n: "02",
    method: "createBooking()",
    title: "Non-overlapping slot lock",
    body: "Rate cards snapshot into the booking record while PostgreSQL GiST exclusion blocks double-booked active time windows.",
    invariant: "agreedPrice = units x rate",
  },
  {
    n: "03",
    method: "fundEscrow()",
    title: "Base Sepolia USDC hold",
    body: "Serializable chain verification checks funded >= agreedPrice and enforces unique (84532, tx_hash, log_index) replay protection.",
    invariant: "Chain ID 84532 · USDC (6d)",
  },
  {
    n: "04",
    method: "deliver() -> accept()",
    title: "Proof delivery & rating",
    body: "Submitting delivery_tx_hash opens a 7-day acceptance window. Approval settles escrow, triggers EAS attestation, and unlocks 1–5 star reviews.",
    invariant: "Stale -> admin_review (no auto-pay)",
  },
];

const ACTORS = [
  {
    role: "Vetted Auditors",
    fn: "POST /listings · /deliver",
    body: "Researchers ranked by verified Proof of Audits reputation scores publish availability, adjust future rate cards, and submit proof-bound deliverables.",
  },
  {
    role: "Protocols",
    fn: "POST /bookings · /fund-escrow",
    body: "Reserve dedicated slots for audits, fix verifications, advisory sprints, or PR diffs, fund Base Sepolia escrow, and accept or dispute deliverables.",
  },
  {
    role: "Escalation Worker",
    fn: "POST /escalate-stale",
    body: "Independent child scheduler (`products/auditor-rental`) sweeps deliveries past the 7-day deadline into `admin_review` without auto-releasing funds.",
  },
  {
    role: "VeerSec Adjudication",
    fn: "POST /bookings/:id/resolve",
    body: "Resolves disputed or escalated engagements with idempotent `release_to_auditor` or `refund_to_protocol` settlements backed by chain events.",
  },
];

export default function HomePage() {
  return (
    <>
      <PageHeader
        eyebrow="VeerSec · Auditor Rental Marketplace"
        title="Vetted security talent booked by"
        titleEm="escrow."
        lead="Reserve tier-verified T1–T4 Web3 auditors by the hour, day, or month. Every slot snapshots immutable USDC rates, blocks overlapping engagements, and settles strictly against Base Sepolia chain proof."
        tone="white"
        actions={
          <>
            <a href="#roster" className="vs-btn-accent px-5 text-[0.9375rem]">
              Browse Auditor Roster
              <Arrow size={14} />
            </a>
            <a href="#slot-estimator" className="vs-btn-secondary px-5 text-[0.9375rem]">
              Slot &amp; Rate Estimator
            </a>
            <Link href="/auditor" className="vs-link ml-1 text-[0.9375rem] font-medium">
              List Availability →
            </Link>
          </>
        }
        artifact={<RentalEscrowFlow />}
        stripLead="Verified Marketplace Parameters"
        strip={[
          { label: "Escrow network", value: `Base Sepolia (${RENTAL_CHAIN_ID})` },
          { label: "Settlement asset", value: "USDC (6 decimals)" },
          { label: "Listing tier gate", value: `Score >= ${MIN_LISTING_SCORE} (T4+)` },
          {
            label: "Acceptance window",
            value: `${ACCEPTANCE_WINDOW_SECONDS / 86400} days (${ACCEPTANCE_WINDOW_SECONDS.toLocaleString("en-US")}s)`,
            href: "/contracts",
          },
        ]}
      />

      {/* 01: Mechanism */}
      <Section id="how-it-works" tone="surface" labelledBy="how-it-works-title">
        <SectionHead
          id="how-it-works-title"
          index="01"
          eyebrow="Mechanism"
          title="Four steps from rate card to"
          titleEm="settlement."
          lead="Built around shared Proof of Audits eligibility and EAS attestation primitives while isolating rental ratings from core bug-finding scores."
        />

        <ol className="vs-hairline-grid m-0 mt-12 grid-cols-1 list-none overflow-hidden rounded-[var(--vs-radius-lg)] p-0 sm:grid-cols-2 lg:grid-cols-4">
          {MECHANISM_STEPS.map((step) => (
            <li key={step.n} className="vs-hairline-cell flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="vs-mono text-[0.75rem] font-semibold text-[var(--vs-accent)]">
                    {step.n}
                  </span>
                  <code className="vs-mono rounded bg-[var(--vs-surface)] px-2 py-0.5 text-[0.6875rem] text-[var(--vs-body)]">
                    {step.method}
                  </code>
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

      {/* 02: Live Verified Auditor Roster */}
      <Section id="roster" tone="white" labelledBy="roster-title">
        <SectionHead
          id="roster-title"
          index="02"
          eyebrow="Verified Talent"
          title="Published auditor"
          titleEm="roster."
          lead="Filter by service engagement type, tier threshold, and specialization. Compare up to three researchers side-by-side or toggle into tabular rate view."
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

      {/* 03: Interactive Slot & Rate Estimator */}
      <Section id="slot-estimator" tone="surface" labelledBy="estimator-title">
        <SectionHead
          id="estimator-title"
          index="03"
          eyebrow="Pricing & Schedule"
          title="Model slot pricing and"
          titleEm="windows."
          lead="Inspect exact BigInt USDC atomic escrow totals, calendar end timestamps, and 7-day acceptance deadlines before creating a booking."
        />
        <div className="mt-10">
          <RentalCalculator />
        </div>
      </Section>

      {/* 04: Actors & 8-Stage Lifecycle */}
      <Section id="lifecycle" tone="white" rules={false} labelledBy="lifecycle-title">
        <SectionHead
          id="lifecycle-title"
          index="04"
          eyebrow="Participants & State Machine"
          title="Eight deterministic states from slot to"
          titleEm="close."
        />

        <dl className="vs-hairline-grid m-0 mt-10 grid-cols-1 overflow-hidden rounded-[var(--vs-radius-lg)] sm:grid-cols-2 lg:grid-cols-4">
          {ACTORS.map((actor) => (
            <div key={actor.role} className="vs-hairline-cell p-6">
              <p className="vs-mono m-0 text-[0.6875rem] text-[var(--vs-accent)]">{actor.fn}</p>
              <dt className="mt-2 text-[1.125rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                {actor.role}
              </dt>
              <dd className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
                {actor.body}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid gap-10 border-t border-[var(--vs-rule)] pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
              Ledger Isolation
            </p>
            <h3 className="vs-display m-0 mt-2.5 text-[1.75rem] leading-[1.12] text-[var(--vs-fg)]">
              Reputation stays unpolluted.
            </h3>
            <p className="m-0 mt-2.5 text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
              Rental star ratings update <code className="vs-mono">aggregate_rating</code> and{" "}
              <code className="vs-mono">rating_count</code> on listings and write idempotent{" "}
              <code className="vs-mono">auditor_rental_reputation_events</code> without altering
              canonical bug-finding tier placement.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/bookings" className="vs-btn px-4 text-xs">
                Open Bookings Console
                <Arrow size={13} />
              </Link>
              <Link href="/contracts" className="vs-btn-secondary px-4 text-xs">
                Schema &amp; Policy Spec
              </Link>
            </div>
          </div>

          <ol className="vs-hairline-grid m-0 list-none grid-cols-1 overflow-hidden rounded-[var(--vs-radius-lg)] p-0 sm:grid-cols-2 lg:col-span-8">
            {BOOKING_STAGES.map((stage, idx) => (
              <li key={stage.status} className="vs-hairline-cell flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
                      0{idx + 1} · {stage.status}
                    </span>
                    <span className="vs-mono rounded-full border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-2 py-0.5 text-[0.625rem] font-medium uppercase text-[var(--vs-body)]">
                      Escrow: {stage.escrowState}
                    </span>
                  </div>
                  <h4 className="m-0 mt-2 text-[1rem] font-semibold text-[var(--vs-fg)]">
                    {stage.name}
                  </h4>
                  <p className="m-0 mt-1 text-[0.8125rem] leading-[1.55] text-[var(--vs-body)]">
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

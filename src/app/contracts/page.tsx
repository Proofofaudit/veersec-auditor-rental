import type { Metadata } from "next";
import Link from "next/link";
import {
  Arrow,
  PageHeader,
  ResponsiveTableRegion,
  Section,
  SectionHead,
} from "@/components/ui/Primitives";
import { ACCEPTANCE_WINDOW_SECONDS, MIN_LISTING_SCORE, RENTAL_CHAIN_ID } from "@/lib/auditorRental";

export const metadata: Metadata = {
  title: "Architecture & Policy Spec",
  description:
    "Database schema, PostgreSQL non-overlap GiST constraints, Base Sepolia chain replay protection, and API surface for VeerSec Auditor Rental.",
};

const API_ENDPOINTS = [
  { method: "GET", path: "/api/auditor-rental/listings", role: "Public", desc: "Paginated browse filtered by specialization, minTier, minScore, serviceType." },
  { method: "GET", path: "/api/auditor-rental/listings/:listingId", role: "Public", desc: "Fetch a single published listing and its active rate card." },
  { method: "POST", path: "/api/auditor-rental/listings", role: "AUDITOR", desc: "Publish listing + rate card after MIN_LISTING_SCORE >= 50 check." },
  { method: "PUT", path: "/api/auditor-rental/listings/:listingId/rate-card", role: "AUDITOR", desc: "Update hourly/daily/monthly USDC rates (future bookings only)." },
  { method: "POST", path: "/api/auditor-rental/listings/:listingId/unpublish", role: "AUDITOR", desc: "Hide listing from browse while preserving existing bookings." },
  { method: "POST", path: "/api/auditor-rental/bookings", role: "PROTOCOL", desc: "Reserve slot, snapshot rate card, and enforce GiST non-overlap range." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/fund-escrow", role: "PROTOCOL", desc: "Verify Base Sepolia chain event >= agreed_price_atomic; hold escrow." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/cancel", role: "PROTOCOL | AUDITOR", desc: "Cancel pending_escrow or escrow_funded booking with reason." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/deliver", role: "AUDITOR", desc: "Submit delivery_tx_hash + artifacts; start 7-day acceptance window." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/accept-delivery", role: "PROTOCOL", desc: "Complete booking, release escrow, trigger EAS rental_delivery attestation." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/dispute", role: "PROTOCOL", desc: "Freeze delivered escrow and route to admin adjudication." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/resolve", role: "ADMIN", desc: "Execute release or refund settlement with chain event & idempotency key." },
  { method: "POST", path: "/api/auditor-rental/bookings/:bookingId/rating", role: "PROTOCOL", desc: "Submit unique 1–5 star rating; updates listing AVG without altering tier." },
  { method: "POST", path: "/api/auditor-rental/escalate-stale", role: "ADMIN", desc: "Move deliveries past acceptance_deadline to admin_review." },
];

const TABLES = [
  { name: "auditor_rental_listings", role: "Published availability, specializations, tier/score snapshot, aggregate rating." },
  { name: "auditor_rental_rate_cards", role: "Atomic BigInt USDC hourly, daily, and monthly rates (> 0 total check)." },
  { name: "auditor_rental_bookings", role: "Slot window, agreed price, rate snapshot, and GiST non-overlap exclusion." },
  { name: "auditor_rental_chain_events", role: "Unique (chain_id=84532, tx_hash, log_index) replay protection ledger." },
  { name: "auditor_rental_escrow", role: "Per-booking escrow balance and awaiting / held / released / refunded status." },
  { name: "auditor_rental_deliveries", role: "Delivery tx hash, artifact refs, and EAS attestation UID / confirmation." },
  { name: "auditor_rental_settlements", role: "Idempotent settlements keyed on (booking_id, settlement_type, idempotency_key)." },
  { name: "auditor_rental_ratings", role: "Unique 1–5 star review per completed booking." },
  { name: "auditor_rental_reputation_events", role: "Isolated completion (+1) and dispute (-2) feedback events." },
  { name: "auditor_rental_admin_actions", role: "Immutable audit trail for cancellations, disputes, and resolutions." },
];

export default function ContractsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Technical Specification"
        title="Escrow, schema & policy architecture."
        titleMuted="M121 invariants & guards."
        lead="Complete contract and backend invariant specification backing VeerSec Auditor Rental across PostgreSQL 121_auditor_rental.sql, Fastify route guards, and Base Sepolia (84532)."
        layout="stacked"
        tone="surface"
        actions={
          <Link href="/listings" className="vs-btn px-4 text-sm">
            Inspect Live Roster
            <Arrow size={13} />
          </Link>
        }
        strip={[
          { label: "Chain constraint", value: `Chain ${RENTAL_CHAIN_ID}` },
          { label: "Score threshold", value: `>= ${MIN_LISTING_SCORE} score` },
          { label: "Acceptance window", value: `${ACCEPTANCE_WINDOW_SECONDS.toLocaleString("en-US")}s` },
          { label: "Database tables", value: "10 tables (M121)" },
        ]}
      />

      <Section tone="white" labelledBy="invariants-title">
        <SectionHead
          id="invariants-title"
          index="01"
          eyebrow="Schema & Invariants"
          title="Ten PostgreSQL tables & hard constraints."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ResponsiveTableRegion label="Auditor Rental PostgreSQL tables">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)]">
                    <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                      Table
                    </th>
                    <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                      Responsibility
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vs-rule)]">
                  {TABLES.map((t) => (
                    <tr key={t.name} className="hover:bg-white/[0.02]">
                      <td className="vs-mono whitespace-nowrap px-4 py-2.5 font-semibold text-[var(--vs-fg)]">
                        {t.name}
                      </td>
                      <td className="px-4 py-2.5 text-[var(--vs-body)]">{t.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ResponsiveTableRegion>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5">
              <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-fg)]">
                Non-Overlap Exclusion
              </p>
              <pre className="vs-mono m-0 mt-3 overflow-x-auto rounded border border-[var(--vs-rule)] bg-[#08090c] p-3.5 text-[0.6875rem] leading-relaxed text-[var(--vs-ice)]">
{`ALTER TABLE auditor_rental_bookings
  ADD CONSTRAINT no_overlap_active_booking
  EXCLUDE USING gist (
    auditor_id WITH =,
    tstzrange(start_time, end_time) WITH &&
  ) WHERE (status IN (
    'escrow_funded','delivered','completed'
  ));`}
              </pre>
            </div>

            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5">
              <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-fg)]">
                Child-Product Escalation Worker
              </p>
              <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--vs-body)]">
                An independent scheduler process (<code className="vs-mono text-[var(--vs-fg)]">products/auditor-rental</code>)
                periodically invokes <code className="vs-mono text-[var(--vs-fg)]">POST /api/auditor-rental/escalate-stale</code>{" "}
                with Bearer + CSRF double-submit auth. Stale deliveries past{" "}
                <code className="vs-mono text-[var(--vs-fg)]">acceptance_deadline</code> transition to{" "}
                <code className="vs-mono text-[var(--vs-fg)]">admin_review</code> and never auto-release funds.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface" rules={false} labelledBy="routes-title">
        <SectionHead
          id="routes-title"
          index="02"
          eyebrow="API Surface"
          title="Fastify endpoints & role gates."
          lead="Proxied same-origin via /_backend/* with HttpOnly JWT session cookies and veersec_csrf header protection."
        />

        <div className="mt-10">
          <ResponsiveTableRegion label="Auditor Rental API routes">
            <table className="w-full min-w-[48rem] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)]">
                  <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Method
                  </th>
                  <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Endpoint
                  </th>
                  <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Role Gate
                  </th>
                  <th className="vs-mono px-4 py-3 uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Behavior
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vs-rule)] bg-[var(--vs-surface)]">
                {API_ENDPOINTS.map((ep) => (
                  <tr key={`${ep.method}:${ep.path}`} className="hover:bg-white/[0.02]">
                    <td className="vs-mono whitespace-nowrap px-4 py-2.5 font-semibold text-[var(--vs-ice)]">
                      {ep.method}
                    </td>
                    <td className="vs-mono whitespace-nowrap px-4 py-2.5 text-[var(--vs-fg)]">
                      {ep.path}
                    </td>
                    <td className="vs-mono whitespace-nowrap px-4 py-2.5 text-[var(--vs-muted)]">
                      {ep.role}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--vs-body)]">{ep.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ResponsiveTableRegion>
        </div>
      </Section>
    </>
  );
}

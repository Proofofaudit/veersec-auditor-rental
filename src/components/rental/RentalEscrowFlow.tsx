"use client";

import { useState } from "react";

interface RentalStage {
  id: string;
  step: string;
  tabLabel: string;
  routeCall: string;
  headline: string;
  summary: string;
  statusTag: string;
  statusTone: "cobalt" | "amber" | "emerald" | "crimson";
  awaitingPct: number;
  heldPct: number;
  releasedPct: number;
  ledgerRows: Array<{ label: string; value: string; tone?: "emerald" | "amber" | "default" }>;
  invariant: string;
}

const RENTAL_STAGES: RentalStage[] = [
  {
    id: "publish",
    step: "01",
    tabLabel: "Publish rate",
    routeCall: "POST /api/auditor-rental/listings",
    headline: "Tier-gated auditor publishes availability & USDC rate card",
    summary:
      "Auditors with canonical Proof of Audits reputation score >= 50 publish specializations, service types, and hourly/daily/monthly rates.",
    statusTag: "Published · Tier T1",
    statusTone: "cobalt",
    awaitingPct: 100,
    heldPct: 0,
    releasedPct: 0,
    ledgerRows: [
      { label: "Reputation snapshot", value: "985 pts (T1 Elite)" },
      { label: "Hourly / Daily rate", value: "250 / 1,800 USDC" },
      { label: "Rate lock guarantee", value: "Snapshotted per booking" },
    ],
    invariant: "MIN_LISTING_SCORE = 50 · rate updates apply only to future bookings",
  },
  {
    id: "book",
    step: "02",
    tabLabel: "Book slot",
    routeCall: "POST /api/auditor-rental/bookings",
    headline: "Protocol locks a non-overlapping audit or fix window",
    summary:
      "Booking derives agreed_price_atomic = units x rate and end_time deterministically, while PostgreSQL GiST exclusion blocks overlapping active slots.",
    statusTag: "pending_escrow",
    statusTone: "amber",
    awaitingPct: 100,
    heldPct: 0,
    releasedPct: 0,
    ledgerRows: [
      { label: "Sample sprint slot", value: "5 days · Audit Review" },
      { label: "Agreed escrow price", value: "9,000 USDC (9000000000)", tone: "amber" },
      { label: "Pre-funding cancel", value: "Free by either party" },
    ],
    invariant: "EXCLUDE USING gist (auditor_id WITH =, tstzrange(start, end) WITH &&)",
  },
  {
    id: "fund",
    step: "03",
    tabLabel: "Fund escrow",
    routeCall: "POST /bookings/:id/fund-escrow",
    headline: "Chain-verified Base Sepolia USDC event moves escrow to held",
    summary:
      "Serializable transaction verifies funded >= agreed_price_atomic and enforces UNIQUE (chain_id=84532, tx_hash, log_index) replay protection.",
    statusTag: "escrow_funded · held",
    statusTone: "cobalt",
    awaitingPct: 0,
    heldPct: 100,
    releasedPct: 0,
    ledgerRows: [
      { label: "Network / Asset", value: "Base Sepolia (84532) · USDC" },
      { label: "Held in escrow", value: "9,000 USDC", tone: "emerald" },
      { label: "Replay guard", value: "(84532, tx_hash, log_index)" },
    ],
    invariant: "escrow_underfunded rejected at 409 · duplicate_chain_event blocked",
  },
  {
    id: "settle",
    step: "04",
    tabLabel: "Deliver & settle",
    routeCall: "POST /deliver -> /accept-delivery",
    headline: "Proof tx starts 7-day acceptance window; approval releases funds",
    summary:
      "Auditor submits delivery_tx_hash and artifacts. Protocol acceptance releases escrow, triggers EAS attestation, and unlocks 1-5 star rating without polluting bug-finding score.",
    statusTag: "completed · released",
    statusTone: "emerald",
    awaitingPct: 0,
    heldPct: 0,
    releasedPct: 100,
    ledgerRows: [
      { label: "Acceptance window", value: "7 days (604,800s)" },
      { label: "Escrow settled", value: "9,000 USDC released", tone: "emerald" },
      { label: "Stale timeout action", value: "Routes to admin_review (never auto-pay)" },
    ],
    invariant: "ON CONFLICT (booking_id, settlement_type, idempotency_key) DO NOTHING",
  },
];

const BADGE_TONE: Record<RentalStage["statusTone"], string> = {
  cobalt: "border-[var(--vs-accent-border)] bg-[var(--vs-accent-soft)] text-[var(--vs-accent-ink)]",
  amber: "border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] text-[var(--vs-amber)]",
  emerald: "border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] text-[var(--vs-emerald)]",
  crimson: "border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] text-[var(--vs-crimson)]",
};

export function RentalEscrowFlow() {
  const [activeId, setActiveId] = useState<string>("fund");
  const current = RENTAL_STAGES.find((stage) => stage.id === activeId) ?? RENTAL_STAGES[2];

  return (
    <div className="overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-white shadow-[var(--vs-shadow-subtle)]">
      {/* Ledger Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vs-rule)] bg-[var(--vs-surface)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="vs-mono text-[0.75rem] font-semibold text-[var(--vs-fg)]">
            auditorRentalRoutes.ts
          </span>
          <span className="text-[var(--vs-rule-strong)]" aria-hidden="true">
            /
          </span>
          <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
            Base Sepolia · 84532
          </span>
        </div>
        <span
          className={`vs-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-medium ${BADGE_TONE[current.statusTone]}`}
        >
          {current.statusTag}
        </span>
      </div>

      {/* Stage Tabs */}
      <div
        role="tablist"
        aria-label="Inspect Auditor Rental lifecycle stage"
        className="grid grid-cols-2 border-b border-[var(--vs-rule)] bg-[var(--vs-surface)] sm:grid-cols-4"
      >
        {RENTAL_STAGES.map((stage) => {
          const selected = stage.id === current.id;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(stage.id)}
              className={`vs-focus flex flex-col items-start gap-0.5 border-r border-[var(--vs-rule)] px-3.5 py-2.5 text-left last:border-r-0 transition-colors cursor-pointer ${
                selected
                  ? "bg-white text-[var(--vs-fg)] shadow-[inset_0_-2px_0_0_var(--vs-accent)]"
                  : "text-[var(--vs-muted)] hover:bg-white/60 hover:text-[var(--vs-fg)]"
              }`}
            >
              <span className="vs-mono text-[0.625rem] uppercase tracking-[0.1em] opacity-80">
                {stage.step}
              </span>
              <span className="text-[0.8125rem] font-semibold tracking-tight">{stage.tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="vs-blueprint-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <code className="vs-mono rounded border border-[var(--vs-rule-strong)] bg-white px-2.5 py-1 text-[0.75rem] font-medium text-[var(--vs-accent-ink)]">
            {current.routeCall}
          </code>
          <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
            121_auditor_rental.sql
          </span>
        </div>

        <h2 className="m-0 mt-4 text-[1.1875rem] font-semibold leading-snug tracking-tight text-[var(--vs-fg)]">
          {current.headline}
        </h2>
        <p className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
          {current.summary}
        </p>

        {/* Escrow Allocation Bar */}
        <div className="mt-5">
          <div className="vs-mono mb-1.5 flex items-center justify-between text-[0.6875rem] text-[var(--vs-muted)]">
            <span>Escrow state distribution</span>
            <span>USDC (6 decimals)</span>
          </div>
          <div
            aria-hidden="true"
            className="flex h-2.5 w-full overflow-hidden rounded-full border border-[var(--vs-rule-strong)] bg-white"
          >
            {current.awaitingPct > 0 && (
              <div
                className="vs-bar-segment h-full bg-[#b45309]"
                style={{ width: `${current.awaitingPct}%` }}
              />
            )}
            {current.heldPct > 0 && (
              <div
                className="vs-bar-segment h-full bg-[var(--vs-accent)]"
                style={{ width: `${current.heldPct}%` }}
              />
            )}
            {current.releasedPct > 0 && (
              <div
                className="vs-bar-segment h-full bg-[var(--vs-emerald)]"
                style={{ width: `${current.releasedPct}%` }}
              />
            )}
          </div>
          <div className="vs-mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-[var(--vs-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#b45309]" />
              Awaiting
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--vs-accent)]" />
              Held in escrow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--vs-emerald)]" />
              Released
            </span>
          </div>
        </div>

        {/* Ledger Rows */}
        <dl className="m-0 mt-5 divide-y divide-[var(--vs-rule)] rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-white">
          {current.ledgerRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="text-[0.8125rem] text-[var(--vs-muted)]">{row.label}</dt>
              <dd
                className={`vs-mono m-0 text-[0.8125rem] font-semibold ${
                  row.tone === "emerald"
                    ? "text-[var(--vs-emerald)]"
                    : row.tone === "amber"
                      ? "text-[var(--vs-amber)]"
                      : "text-[var(--vs-fg)]"
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="vs-mono m-0 mt-4 rounded-md border border-[var(--vs-rule)] bg-white px-3 py-2 text-[0.6875rem] text-[var(--vs-body)]">
          Invariant: {current.invariant}
        </p>
      </div>
    </div>
  );
}

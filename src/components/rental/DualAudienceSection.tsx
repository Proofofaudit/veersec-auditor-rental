"use client";

import clsx from "clsx";
import { Check, Minus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Arrow, SectionHead } from "@/components/ui/Primitives";

const AUDIENCE_COPY = {
  protocols: {
    tabLabel: "For Protocols",
    headline: "Ship upgrades without waiting four weeks for an audit firm.",
    lead: "Reserve the exact researcher depth your codebase requires—from a 4-hour PR diff check before merging to a multi-day invariant sprint prior to mainnet release.",
    ctaHref: "/listings",
    ctaLabel: "Browse Vetted Researchers",
    points: [
      {
        index: "01",
        title: "2-minute checkout, zero RFP drag",
        body: "Pick an engagement type, duration, and start window directly against transparent hourly, daily, or monthly USDC rate cards.",
      },
      {
        index: "02",
        title: "Verified T1–T4 track records",
        body: "Every listed auditor clears the Proof of Audits reputation gate and displays live client ratings from completed engagements.",
      },
      {
        index: "03",
        title: "Escrow protection + 7-day review",
        body: "USDC remains held in Base Sepolia escrow until delivery proof is submitted and you explicitly accept—or freeze into dispute review.",
      },
    ],
  },
  auditors: {
    tabLabel: "For Auditors",
    headline: "Monetize open calendar weeks with zero sales calls or chasing invoices.",
    lead: "Publish your rate card once, keep full control of your schedule windows, and accept funded bookings backed by deterministic USDC escrow.",
    ctaHref: "/auditor",
    ctaLabel: "Open Auditor Studio",
    points: [
      {
        index: "01",
        title: "Upfront funded escrow before work starts",
        body: "Protocols deposit the full agreed USDC amount before your slot locks active. Never chase an invoice after shipping deliverables.",
      },
      {
        index: "02",
        title: "Automatic double-booking protection",
        body: "Confirmed time ranges lock exclusively to one engagement at a time, and future rate card updates never overwrite booked slots.",
      },
      {
        index: "03",
        title: "Core bug-finding tier stays isolated",
        body: "Client star reviews build your marketplace track record without altering or risking your canonical Proof of Audits tier placement.",
      },
    ],
  },
} as const;

const COMPARISON_ROWS = [
  {
    feature: "Time to start",
    firm: "2–6 weeks (scoping calls & SOW)",
    rental: "Immediate slot reservation",
  },
  {
    feature: "Scope flexibility",
    firm: "Rigid full-repo retainers",
    rental: "Hourly PR diffs, fix checks, or multi-week sprints",
  },
  {
    feature: "Pricing clarity",
    firm: "Opaque custom quotes",
    rental: "Published USDC hourly, daily & monthly rates",
  },
  {
    feature: "Payment & delivery",
    firm: "Manual invoices & off-chain PDFs",
    rental: "Base Sepolia USDC escrow + proof-bound delivery",
  },
  {
    feature: "Stale delivery handling",
    firm: "Email follow-ups",
    rental: "7-day acceptance window + admin review escalation",
  },
];

export function DualAudienceSection() {
  const [audience, setAudience] = useState<"protocols" | "auditors">("protocols");
  const current = AUDIENCE_COPY[audience];

  return (
    <div className="space-y-12">
      <div className="space-y-8">
        <SectionHead
          id="why-rental-title"
          eyebrow="Two-Sided Marketplace"
          title="Built for teams shipping fast."
          titleMuted="Made for researchers who deliver."
          aside={
            <div
              role="tablist"
              aria-label="Choose marketplace perspective"
              className="inline-flex rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-bg)] p-1"
            >
              {(["protocols", "auditors"] as const).map((key) => {
                const active = audience === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAudience(key)}
                    className={clsx(
                      "vs-focus cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "bg-[var(--vs-fg)] text-[#08090c]"
                        : "text-[var(--vs-muted)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    {AUDIENCE_COPY[key].tabLabel}
                  </button>
                );
              })}
            </div>
          }
        />

        <div className="vs-workbench-frame overflow-hidden rounded-[var(--vs-radius-lg)]">
          <div className="flex flex-col gap-6 border-b border-[var(--vs-rule)] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h3 className="vs-display m-0 max-w-[30ch] text-[clamp(1.35rem,2.4vw,1.9rem)] leading-[1.15] text-[var(--vs-fg)]">
                {current.headline}
              </h3>
              <p className="m-0 mt-2.5 max-w-[62ch] text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
                {current.lead}
              </p>
            </div>
            <Link href={current.ctaHref} className="vs-btn shrink-0 px-5 text-sm">
              {current.ctaLabel}
              <Arrow size={14} />
            </Link>
          </div>

          <div className="grid gap-px bg-[var(--vs-rule)] md:grid-cols-3">
            {current.points.map((pt) => (
              <div key={pt.index} className="bg-[#0b0d12] p-6 sm:p-7">
                <span className="vs-mono text-[0.6875rem] font-semibold text-[var(--vs-accent)]">
                  {pt.index}
                </span>
                <h4 className="m-0 mt-3 text-[1.0625rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                  {pt.title}
                </h4>
                <p className="m-0 mt-2 text-sm leading-[1.6] text-[var(--vs-body)]">{pt.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Architectural Comparison Table */}
      <div className="overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[#0b0d12]">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--vs-rule)] px-6 py-5 sm:px-8">
          <div>
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
              Procurement Benchmark
            </p>
            <h3 className="vs-display m-0 mt-1.5 text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.15] text-[var(--vs-fg)]">
              Traditional audit retainers vs. VeerSec Auditor Rental
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface)] text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
                <th className="vs-mono px-6 py-3.5 sm:px-8">Dimension</th>
                <th className="vs-mono px-6 py-3.5">Traditional Audit Firm</th>
                <th className="vs-mono px-6 py-3.5 text-[var(--vs-accent-ink)] sm:px-8">
                  VeerSec Auditor Rental
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--vs-rule)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4 font-medium text-[var(--vs-fg)] sm:px-8">
                    {row.feature}
                  </td>
                  <td className="px-6 py-4 text-[var(--vs-muted)]">
                    <span className="inline-flex items-center gap-2">
                      <Minus className="h-3.5 w-3.5 shrink-0 text-[var(--vs-muted)]" />
                      {row.firm}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-[var(--vs-fg)] sm:px-8">
                    <span className="inline-flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[var(--vs-emerald)]" />
                      {row.rental}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

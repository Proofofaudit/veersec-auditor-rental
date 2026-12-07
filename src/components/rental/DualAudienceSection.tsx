"use client";

import clsx from "clsx";
import { Check, Minus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Arrow, SectionHead } from "@/components/ui/Primitives";

const AUDIENCE_COPY = {
  protocols: {
    tabLabel: "For Protocols",
    headline: "Ship upgrades faster without waiting four weeks for an audit firm.",
    lead: "Book the exact researcher depth your codebase needs—from a 4-hour PR diff check before merging to a multi-day invariant sprint before mainnet launch.",
    ctaHref: "/listings",
    ctaLabel: "Browse Vetted Researchers",
    points: [
      {
        index: "01",
        title: "2-minute checkout, zero RFP drag",
        body: "Pick an engagement type, duration, and start time directly against transparent hourly, daily, or monthly USDC rate cards.",
      },
      {
        index: "02",
        title: "Verified T1–T4 track records",
        body: "Every listed auditor clears the Proof of Audits reputation gate and displays live client ratings from completed rental engagements.",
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
    headline: "Monetize open calendar days with zero sales calls or invoice chasing.",
    lead: "Publish your rate card once, keep full control of your schedule, and accept funded bookings backed by deterministic USDC escrow.",
    ctaHref: "/auditor",
    ctaLabel: "Open Auditor Studio",
    points: [
      {
        index: "01",
        title: "Upfront funded escrow before work starts",
        body: "Protocols fund the full agreed USDC amount before your slot locks active. Never chase an invoice after delivering a review.",
      },
      {
        index: "02",
        title: "Automatic double-booking protection",
        body: "Confirmed time ranges lock exclusively to one engagement at a time, and future rate card updates never overwrite booked slots.",
      },
      {
        index: "03",
        title: "Core bug-finding tier stays isolated",
        body: "Client star reviews improve your listing's marketplace track record without risking or diluting your canonical Proof of Audits tier rank.",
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
    <div className="space-y-14">
      <div className="space-y-8">
        <SectionHead
          index="03"
          eyebrow="Two-Sided Marketplace"
          title="Built for teams shipping fast and researchers who"
          titleEm="deliver."
          aside={
            <div
              role="tablist"
              aria-label="Choose marketplace perspective"
              className="inline-flex rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-1"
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
                        ? "bg-[var(--vs-fg)] text-white shadow-sm"
                        : "text-[var(--vs-body)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    {AUDIENCE_COPY[key].tabLabel}
                  </button>
                );
              })}
            </div>
          }
        />

        <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-white p-6 sm:p-8 shadow-[var(--vs-shadow-subtle)]">
          <div className="flex flex-col gap-5 border-b border-[var(--vs-rule)] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h3 className="vs-display m-0 max-w-[30ch] text-[clamp(1.35rem,2.4vw,1.9rem)] leading-[1.15] text-[var(--vs-fg)]">
                {current.headline}
              </h3>
              <p className="m-0 mt-2.5 max-w-[62ch] text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
                {current.lead}
              </p>
            </div>
            <Link href={current.ctaHref} className="vs-btn-accent shrink-0 px-5 text-sm">
              {current.ctaLabel}
              <Arrow size={14} />
            </Link>
          </div>

          <div className="vs-hairline-grid mt-6 grid-cols-1 overflow-hidden rounded-[var(--vs-radius-md)] md:grid-cols-3">
            {current.points.map((pt) => (
              <div key={pt.index} className="vs-hairline-cell p-5 sm:p-6">
                <span className="vs-mono text-xs font-semibold text-[var(--vs-accent)]">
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

      {/* High-Contrast Obsidian Comparison Strip */}
      <div className="overflow-hidden rounded-[var(--vs-radius-lg)] border border-[#26221e] bg-[#0c0a08] text-white shadow-[var(--vs-shadow-subtle)]">
        <div className="border-b border-white/10 px-6 py-6 sm:px-8">
          <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.14em] text-[#b8b3aa]">
            Why Teams Switch
          </p>
          <h3 className="vs-display m-0 mt-2 text-[clamp(1.5rem,2.8vw,2.15rem)] leading-[1.1] text-white">
            Traditional audit retainers vs.{" "}
            <em className="vs-italic text-[#93b4ff]">VeerSec Auditor Rental.</em>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[0.6875rem] uppercase tracking-[0.1em] text-[#b8b3aa]">
                <th className="vs-mono px-6 py-3.5 sm:px-8">Dimension</th>
                <th className="vs-mono px-6 py-3.5">Traditional Audit Firm</th>
                <th className="vs-mono px-6 py-3.5 text-[#93b4ff] sm:px-8">
                  VeerSec Auditor Rental
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.03]">
                  <td className="px-6 py-4 font-medium text-white sm:px-8">{row.feature}</td>
                  <td className="px-6 py-4 text-[#b8b3aa]">
                    <span className="inline-flex items-center gap-2">
                      <Minus className="h-3.5 w-3.5 shrink-0 text-[#8b867b]" />
                      {row.firm}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-white sm:px-8">
                    <span className="inline-flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#34d399]" />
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

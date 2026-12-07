"use client";

import clsx from "clsx";
import { Calendar, CheckCircle2, Lock, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Arrow } from "@/components/ui/Primitives";

interface SprintOption {
  id: string;
  tabLabel: string;
  serviceTitle: string;
  durationLabel: string;
  rateLabel: string;
  escrowTotal: string;
  deliverable: string;
  windowNote: string;
}

const SPRINT_OPTIONS: SprintOption[] = [
  {
    id: "pr",
    tabLabel: "4h PR Diff",
    serviceTitle: "PR & Diff Review",
    durationLabel: "4 hours",
    rateLabel: "250 USDC / hr",
    escrowTotal: "1,000 USDC",
    deliverable: "Commit-scoped risk review & patch sign-off",
    windowNote: "Same-day turnaround · 7-day acceptance window",
  },
  {
    id: "fix",
    tabLabel: "1d Fix Check",
    serviceTitle: "Fix Implementation & Verification",
    durationLabel: "1 day (24h)",
    rateLabel: "1,800 USDC / day",
    escrowTotal: "1,800 USDC",
    deliverable: "Regression tests & remediation confirmation",
    windowNote: "Dedicated 24h slot · 7-day acceptance window",
  },
  {
    id: "sprint",
    tabLabel: "5d Audit Sprint",
    serviceTitle: "Focused Audit Review",
    durationLabel: "5 days",
    rateLabel: "1,800 USDC / day",
    escrowTotal: "9,000 USDC",
    deliverable: "Deep invariant review, PoC traces & debrief",
    windowNote: "Non-overlapping 5d lock · 7-day acceptance window",
  },
  {
    id: "retainer",
    tabLabel: "1mo Retainer",
    serviceTitle: "Continuous Security Advisory",
    durationLabel: "1 calendar month",
    rateLabel: "34,000 USDC / mo",
    escrowTotal: "34,000 USDC",
    deliverable: "Ongoing design reviews, PR checks & launch readiness",
    windowNote: "Exclusive monthly commitment · Base Sepolia escrow",
  },
];

const SLOT_DATES = ["Dec 9 · 10:00 UTC", "Dec 11 · 14:00 UTC", "Dec 15 · 09:00 UTC"];

export function RentalEscrowFlow() {
  const [selectedId, setSelectedId] = useState<string>("sprint");
  const [selectedSlot, setSelectedSlot] = useState<string>(SLOT_DATES[0]);

  const current = SPRINT_OPTIONS.find((item) => item.id === selectedId) ?? SPRINT_OPTIONS[2];

  return (
    <div className="overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-white shadow-[var(--vs-shadow-subtle)]">
      {/* Top Booking Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vs-rule)] bg-[var(--vs-surface)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--vs-emerald)]" aria-hidden="true" />
          <span className="vs-mono text-[0.75rem] font-semibold text-[var(--vs-fg)]">
            Live Researcher Slot Preview
          </span>
        </div>
        <span className="vs-mono rounded-full border border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] px-2.5 py-0.5 text-[0.6875rem] font-medium text-[var(--vs-emerald)]">
          Upfront USDC Escrow
        </span>
      </div>

      {/* Researcher Profile Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vs-rule)] px-5 py-4">
        <div className="flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className="vs-mono flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] text-sm font-semibold text-[var(--vs-fg)]"
          >
            LA
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.9375rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                Lead Invariant Architect
              </span>
              <span className="vs-mono rounded bg-[var(--vs-accent-soft)] px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--vs-accent-ink)]">
                T1 Elite · 985 pts
              </span>
            </div>
            <p className="vs-mono m-0 mt-1 text-[0.75rem] text-[var(--vs-muted)]">
              DEX AMMs · Lending · Fixed-Point Math
            </p>
          </div>
        </div>

        <div className="vs-mono inline-flex items-center gap-1 text-xs font-semibold text-[var(--vs-fg)]">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          4.95
          <span className="font-normal text-[var(--vs-muted)]">(14 reviews)</span>
        </div>
      </div>

      {/* Sprint Package Tabs */}
      <div
        role="tablist"
        aria-label="Choose researcher sprint package"
        className="grid grid-cols-2 border-b border-[var(--vs-rule)] bg-[var(--vs-surface)] sm:grid-cols-4"
      >
        {SPRINT_OPTIONS.map((opt) => {
          const selected = opt.id === current.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSelectedId(opt.id)}
              className={clsx(
                "vs-focus flex flex-col items-start gap-0.5 border-r border-[var(--vs-rule)] px-3.5 py-2.5 text-left last:border-r-0 transition-colors cursor-pointer",
                selected
                  ? "bg-white text-[var(--vs-fg)] shadow-[inset_0_-2px_0_0_var(--vs-accent)]"
                  : "text-[var(--vs-muted)] hover:bg-white/70 hover:text-[var(--vs-fg)]",
              )}
            >
              <span className="vs-mono text-[0.6875rem] font-semibold">{opt.tabLabel}</span>
              <span className="vs-mono text-[0.6875rem] opacity-80">{opt.escrowTotal}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Slot & Escrow Breakdown */}
      <div className="vs-blueprint-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
              Selected Package
            </p>
            <h2 className="m-0 mt-1 text-[1.1875rem] font-semibold tracking-tight text-[var(--vs-fg)]">
              {current.serviceTitle} ({current.durationLabel})
            </h2>
          </div>
          <div className="text-right">
            <span className="vs-mono block text-xl font-semibold text-[var(--vs-fg)]">
              {current.escrowTotal}
            </span>
            <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
              {current.rateLabel}
            </span>
          </div>
        </div>

        {/* Available Start Slots */}
        <div className="mt-4">
          <p className="vs-mono m-0 mb-2 flex items-center gap-1.5 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
            <Calendar className="h-3.5 w-3.5" />
            Next available start windows
          </p>
          <div className="flex flex-wrap gap-2">
            {SLOT_DATES.map((slot) => {
              const active = slot === selectedSlot;
              return (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSlot(slot)}
                  className={clsx(
                    "vs-focus vs-mono cursor-pointer rounded-md border px-2.5 py-1.5 text-[0.75rem] transition-colors",
                    active
                      ? "border-[var(--vs-fg)] bg-[var(--vs-fg)] text-white font-medium"
                      : "border-[var(--vs-rule-strong)] bg-white text-[var(--vs-body)] hover:text-[var(--vs-fg)]",
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Escrow Summary Rows */}
        <dl className="m-0 mt-4 divide-y divide-[var(--vs-rule)] rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-white text-xs">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-[var(--vs-muted)]">Deliverable scope</dt>
            <dd className="m-0 font-medium text-[var(--vs-fg)] text-right">{current.deliverable}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-[var(--vs-muted)]">Selected start</dt>
            <dd className="vs-mono m-0 font-medium text-[var(--vs-accent-ink)]">{selectedSlot}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-[var(--vs-muted)]">Escrow release rule</dt>
            <dd className="vs-mono m-0 text-[var(--vs-emerald)]">{current.windowNote}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-[0.75rem] text-[var(--vs-body)]">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-[var(--vs-accent)]" />
              Non-overlapping slot lock
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--vs-emerald)]" />
              Base Sepolia (84532)
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--vs-fg)]" />
              0% buyer fee markup
            </span>
          </div>

          <Link
            href="/listings/11111111-1111-4111-8111-111111111101"
            className="vs-btn px-4 text-xs"
          >
            Inspect Dossier
            <Arrow size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}

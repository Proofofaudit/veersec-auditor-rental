"use client";

import clsx from "clsx";
import { Calendar, CheckCircle2, Lock, ShieldCheck, Star, Terminal } from "lucide-react";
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
    <div className="vs-workbench-frame overflow-hidden rounded-[var(--vs-radius-lg)] text-left">
      {/* Application Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vs-rule)] bg-[#0b0d12]/90 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span aria-hidden="true" className="hidden h-3.5 w-px bg-[var(--vs-rule)] sm:inline-block" />
          <span className="vs-mono inline-flex items-center gap-2 text-[0.75rem] text-[var(--vs-muted)]">
            <Terminal className="h-3.5 w-3.5 text-[var(--vs-fg)]" />
            <span>
              veersec <span className="text-[var(--vs-rule-strong)]">/</span> slot-workbench{" "}
              <span className="text-[var(--vs-rule-strong)]">/</span>{" "}
              <span className="text-[var(--vs-fg)]">VS-104</span>
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="vs-mono inline-flex items-center gap-1.5 text-[0.6875rem] text-[var(--vs-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--vs-emerald)]" aria-hidden="true" />
            Base Sepolia · 84532
          </span>
          <span className="vs-mono rounded border border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--vs-emerald)]">
            Escrow Ready
          </span>
        </div>
      </div>

      {/* Three-Pane Workbench Grid */}
      <div className="grid divide-y divide-[var(--vs-rule)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left Rail: Researcher Identity & Protocol Parameters */}
        <aside className="flex flex-col justify-between bg-[#0b0d12]/60 p-5 lg:col-span-3">
          <div>
            <p className="vs-mono m-0 text-[0.625rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
              Assigned Researcher
            </p>
            <div className="mt-3.5 flex items-center gap-3">
              <div
                aria-hidden="true"
                className="vs-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-surface-2)] text-xs font-semibold text-[var(--vs-fg)]"
              >
                LA
              </div>
              <div className="min-w-0">
                <p className="m-0 truncate text-[0.875rem] font-semibold text-[var(--vs-fg)]">
                  Lead Invariant Architect
                </p>
                <p className="vs-mono m-0 mt-0.5 text-[0.6875rem] text-[var(--vs-muted)]">
                  VeerSec Verified · 985 pts
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-y border-[var(--vs-rule)] py-2.5 text-xs">
              <span className="vs-mono text-[var(--vs-muted)]">Client rating</span>
              <span className="vs-mono inline-flex items-center gap-1 font-medium text-[var(--vs-fg)]">
                <Star className="h-3 w-3 fill-[var(--vs-amber)] text-[var(--vs-amber)]" />
                4.95 <span className="text-[var(--vs-muted)]">(14)</span>
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-[0.75rem]">
              <p className="vs-mono m-0 text-[0.625rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Focus Domains
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["DEX AMMs", "Lending", "Fixed-Point Math"].map((tag) => (
                  <span
                    key={tag}
                    className="vs-mono rounded border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-2 py-0.5 text-[0.6875rem] text-[var(--vs-body)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <dl className="m-0 mt-6 space-y-2 border-t border-[var(--vs-rule)] pt-4 text-[0.75rem]">
            <div className="flex items-center justify-between gap-2">
              <dt className="vs-mono text-[var(--vs-muted)]">Settlement</dt>
              <dd className="vs-mono m-0 text-[var(--vs-fg)]">USDC (6 dec)</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="vs-mono text-[var(--vs-muted)]">Schedule lock</dt>
              <dd className="vs-mono m-0 text-[var(--vs-fg)]">PostgreSQL GiST</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="vs-mono text-[var(--vs-muted)]">Protocol fee</dt>
              <dd className="vs-mono m-0 text-[var(--vs-emerald)]">0% markup</dd>
            </div>
          </dl>
        </aside>

        {/* Center Canvas: Package & Schedule Configurator */}
        <div className="p-5 sm:p-6 lg:col-span-6">
          {/* Package Switcher */}
          <div
            role="tablist"
            aria-label="Choose researcher sprint package"
            className="grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--vs-rule)] bg-[#08090c] p-1 sm:grid-cols-4"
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
                    "vs-focus flex flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left transition-colors cursor-pointer",
                    selected
                      ? "bg-[var(--vs-surface-3)] text-[var(--vs-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-[var(--vs-muted)] hover:text-[var(--vs-body)]",
                  )}
                >
                  <span className="vs-mono text-[0.6875rem] font-semibold">{opt.tabLabel}</span>
                  <span className="vs-mono text-[0.6875rem] opacity-75">{opt.escrowTotal}</span>
                </button>
              );
            })}
          </div>

          {/* Active Package Readout */}
          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--vs-rule)] pb-5">
            <div>
              <p className="vs-mono m-0 text-[0.625rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Selected Package
              </p>
              <h2 className="m-0 mt-1 text-[1.25rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                {current.serviceTitle} ({current.durationLabel})
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <span className="vs-mono block text-[1.5rem] font-semibold tracking-tight text-[var(--vs-fg)]">
                {current.escrowTotal}
              </span>
              <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
                {current.rateLabel}
              </span>
            </div>
          </div>

          {/* Available Start Windows */}
          <div className="mt-5">
            <p className="vs-mono m-0 mb-2.5 flex items-center gap-1.5 text-[0.625rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--vs-accent)]" />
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
                      "vs-focus vs-mono cursor-pointer rounded-md border px-3 py-1.5 text-[0.75rem] transition-colors",
                      active
                        ? "border-white/75 bg-[var(--vs-fg)] text-[#08090c] font-semibold"
                        : "border-[var(--vs-rule-strong)] bg-[var(--vs-surface-2)] text-[var(--vs-body)] hover:border-[var(--vs-control-border)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spec Summary Rows */}
          <dl className="m-0 mt-5 divide-y divide-[var(--vs-rule)] rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[#0b0d12]/80 text-xs">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-[var(--vs-muted)]">Deliverable scope</dt>
              <dd className="m-0 text-right font-medium text-[var(--vs-fg)]">
                {current.deliverable}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-[var(--vs-muted)]">Selected start</dt>
              <dd className="vs-mono m-0 font-medium text-[var(--vs-ice)]">{selectedSlot}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-[var(--vs-muted)]">Escrow release rule</dt>
              <dd className="vs-mono m-0 text-right text-[var(--vs-emerald)]">
                {current.windowNote}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Rail: Escrow Execution Trace & Dispatch */}
        <div className="flex flex-col justify-between bg-[#0b0d12]/60 p-5 lg:col-span-3">
          <div>
            <p className="vs-mono m-0 text-[0.625rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
              Settlement Trace
            </p>
            <ol className="m-0 mt-4 list-none space-y-3.5 p-0 text-xs">
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vs-accent)]" />
                <div>
                  <p className="m-0 font-medium text-[var(--vs-fg)]">Rate card snapshot</p>
                  <p className="vs-mono m-0 mt-0.5 text-[0.6875rem] text-[var(--vs-muted)]">
                    Locked at {current.escrowTotal}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vs-emerald)]" />
                <div>
                  <p className="m-0 font-medium text-[var(--vs-fg)]">Base Sepolia deposit</p>
                  <p className="vs-mono m-0 mt-0.5 text-[0.6875rem] text-[var(--vs-muted)]">
                    Unique chain-event replay guard
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vs-muted)]" />
                <div>
                  <p className="m-0 font-medium text-[var(--vs-fg)]">Proof &amp; EAS release</p>
                  <p className="vs-mono m-0 mt-0.5 text-[0.6875rem] text-[var(--vs-muted)]">
                    7d protocol acceptance gate
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-[var(--vs-rule)] pt-4">
            <Link
              href="/listings/11111111-1111-4111-8111-111111111101"
              className="vs-btn w-full px-4 text-xs"
            >
              Inspect Dossier
              <Arrow size={13} />
            </Link>
            <p className="vs-mono m-0 text-center text-[0.625rem] text-[var(--vs-muted)]">
              Non-overlapping slot reservation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

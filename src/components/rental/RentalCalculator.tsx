"use client";

import clsx from "clsx";
import { CalendarClock, CheckCircle2, Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { Fig } from "@/components/ui/Primitives";
import {
  RATE_BASES,
  type RateBasis,
  SERVICE_TYPE_META,
  type ServiceType,
  TIER_META,
  VALID_SERVICE_TYPES,
  computeAcceptanceDeadline,
  computeAgreedPrice,
  computeEndTime,
  formatUsdcAtomic,
  parseUsdcToAtomic,
  scoreToTier,
} from "@/lib/auditorRental";

const DEFAULT_RATES: Record<RateBasis, number> = {
  hourly: 200,
  daily: 1500,
  monthly: 28000,
};

export function RentalCalculator() {
  const [serviceType, setServiceType] = useState<ServiceType>("audit");
  const [rateBasis, setRateBasis] = useState<RateBasis>("daily");
  const [unitRateUsdc, setUnitRateUsdc] = useState<number>(DEFAULT_RATES.daily);
  const [durationUnits, setDurationUnits] = useState<number>(5);
  const [auditorScore, setAuditorScore] = useState<number>(942);
  const [startDateInput, setStartDateInput] = useState<string>("2026-12-10T10:00");

  function handleBasisChange(nextBasis: RateBasis) {
    setRateBasis(nextBasis);
    setUnitRateUsdc(DEFAULT_RATES[nextBasis]);
    setDurationUnits(nextBasis === "hourly" ? 8 : nextBasis === "daily" ? 5 : 1);
  }

  const computed = useMemo(() => {
    const safeRate = Math.max(1, Number.isFinite(unitRateUsdc) ? unitRateUsdc : 1);
    const safeUnits = Math.max(1, Math.min(90, Math.trunc(durationUnits || 1)));
    const rateAtomic = parseUsdcToAtomic(safeRate);
    const card = {
      hourlyAtomic: rateBasis === "hourly" ? rateAtomic : null,
      dailyAtomic: rateBasis === "daily" ? rateAtomic : null,
      monthlyAtomic: rateBasis === "monthly" ? rateAtomic : null,
    };
    const totalAtomic = computeAgreedPrice(card, rateBasis, safeUnits);

    const parsedStart = new Date(startDateInput);
    const start = Number.isNaN(parsedStart.getTime())
      ? new Date("2026-12-10T10:00:00.000Z")
      : parsedStart;
    const end = computeEndTime(start, rateBasis, safeUnits);
    const deadline = computeAcceptanceDeadline(end);

    const tier = scoreToTier(auditorScore);
    const tierInfo = TIER_META[tier] ?? TIER_META[4];
    const eligibleToList = auditorScore >= 50;

    return {
      rateAtomic,
      totalAtomic,
      safeUnits,
      start,
      end,
      deadline,
      tier,
      tierInfo,
      eligibleToList,
    };
  }, [unitRateUsdc, durationUnits, rateBasis, startDateInput, auditorScore]);

  const maxSliderRate = rateBasis === "hourly" ? 600 : rateBasis === "daily" ? 4000 : 60000;
  const stepSliderRate = rateBasis === "hourly" ? 25 : rateBasis === "daily" ? 100 : 1000;
  const maxUnits = rateBasis === "hourly" ? 40 : rateBasis === "daily" ? 30 : 6;

  return (
    <Fig
      fig="MODEL 2.0"
      title="Slot pricing, duration & acceptance-window estimator"
      meta="Base Sepolia · Chain 84532 · BigInt USDC"
      caption="Mirrors backend policy.ts (computeAgreedPrice, computeEndTime, scoreToTier). All monetary amounts compute in integer 6-decimal atomic USDC units."
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Service Type Selector */}
          <div>
            <p className="vs-mono m-0 mb-2 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
              Service engagement type
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {VALID_SERVICE_TYPES.map((st) => {
                const active = st === serviceType;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setServiceType(st)}
                    className={clsx(
                      "vs-focus cursor-pointer rounded-[var(--vs-radius-md)] border p-3 text-left transition-colors",
                      active
                        ? "border-[var(--vs-accent-border)] bg-[var(--vs-accent-soft)] text-[var(--vs-fg)]"
                        : "border-[var(--vs-rule)] bg-[var(--vs-surface-2)] text-[var(--vs-body)] hover:border-[var(--vs-rule-strong)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    <p className="m-0 text-sm font-semibold text-[var(--vs-fg)]">
                      {SERVICE_TYPE_META[st].label}
                    </p>
                    <p className="vs-mono m-0 mt-0.5 text-[0.6875rem] text-[var(--vs-muted)]">
                      {st}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rate Basis & Duration */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
                Rate basis
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {RATE_BASES.map((basis) => {
                  const selected = basis === rateBasis;
                  return (
                    <button
                      key={basis}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleBasisChange(basis)}
                      className={clsx(
                        "vs-focus vs-mono cursor-pointer rounded-md border py-2 text-xs font-medium capitalize transition-colors",
                        selected
                          ? "border-white/75 bg-[var(--vs-fg)] text-[#08090c] font-semibold"
                          : "border-[var(--vs-rule-strong)] bg-[var(--vs-bg)] text-[var(--vs-body)] hover:text-[var(--vs-fg)]",
                      )}
                    >
                      {basis}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
              <label
                htmlFor="calc-start-time"
                className="vs-mono block text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]"
              >
                Slot start timestamp
              </label>
              <input
                id="calc-start-time"
                type="datetime-local"
                value={startDateInput}
                onChange={(e) => setStartDateInput(e.target.value)}
                className="vs-input vs-mono mt-2.5 text-xs"
              />
            </div>
          </div>

          {/* Unit Rate & Duration Sliders */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="calc-unit-rate"
                  className="vs-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]"
                >
                  Unit rate ({rateBasis})
                </label>
                <span className="vs-mono text-sm font-semibold text-[var(--vs-fg)]">
                  ${unitRateUsdc.toLocaleString("en-US")} USDC
                </span>
              </div>
              <input
                id="calc-unit-rate"
                type="range"
                min={stepSliderRate}
                max={maxSliderRate}
                step={stepSliderRate}
                value={Math.min(unitRateUsdc, maxSliderRate)}
                onChange={(e) => setUnitRateUsdc(Number(e.target.value))}
                className="vs-range mt-3"
              />
              <div className="vs-mono mt-1 flex justify-between text-[0.6875rem] text-[var(--vs-muted)]">
                <span>${stepSliderRate}</span>
                <span>${maxSliderRate.toLocaleString("en-US")}</span>
              </div>
            </div>

            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="calc-duration-units"
                  className="vs-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]"
                >
                  Duration units
                </label>
                <span className="vs-mono text-sm font-semibold text-[var(--vs-accent-ink)]">
                  {computed.safeUnits}{" "}
                  {rateBasis === "hourly"
                    ? computed.safeUnits === 1
                      ? "hour"
                      : "hours"
                    : rateBasis === "daily"
                      ? computed.safeUnits === 1
                        ? "day"
                        : "days"
                      : computed.safeUnits === 1
                        ? "month"
                        : "months"}
                </span>
              </div>
              <input
                id="calc-duration-units"
                type="range"
                min={1}
                max={maxUnits}
                step={1}
                value={Math.min(durationUnits, maxUnits)}
                onChange={(e) => setDurationUnits(Number(e.target.value))}
                className="vs-range mt-3"
              />
              <div className="vs-mono mt-1 flex justify-between text-[0.6875rem] text-[var(--vs-muted)]">
                <span>1</span>
                <span>{maxUnits}</span>
              </div>
            </div>
          </div>

          {/* Tier Gate Slider */}
          <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="calc-score-gate"
                className="vs-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]"
              >
                Auditor reputation score (Tier Gate check)
              </label>
              <span className="vs-mono text-xs font-semibold text-[var(--vs-fg)]">
                {auditorScore} pts · {computed.tierInfo.name}
              </span>
            </div>
            <input
              id="calc-score-gate"
              type="range"
              min={0}
              max={1200}
              step={10}
              value={auditorScore}
              onChange={(e) => setAuditorScore(Number(e.target.value))}
              className="vs-range mt-3"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="vs-mono text-[var(--vs-muted)]">Gate: MIN_LISTING_SCORE = 50</span>
              {computed.eligibleToList ? (
                <span className="vs-mono inline-flex items-center gap-1 font-medium text-[var(--vs-emerald)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Eligible to publish ({computed.tierInfo.code})
                </span>
              ) : (
                <span className="vs-mono font-medium text-[var(--vs-crimson)]">
                  Blocked by tier gate (score &lt; 50)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Output Terminal Panel */}
        <div className="flex flex-col justify-between rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[#08090c] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--vs-rule)] pb-3">
              <span className="vs-mono text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Deterministic Escrow Output
              </span>
              <span className="vs-mono rounded border border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--vs-ice)]">
                {SERVICE_TYPE_META[serviceType].shortLabel}
              </span>
            </div>

            <div className="mt-5">
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
                Required escrow deposit
              </p>
              <p
                data-testid="calculator-total-usdc"
                className="vs-mono m-0 mt-1 text-[2.25rem] font-semibold tracking-tight text-[var(--vs-fg)]"
              >
                {formatUsdcAtomic(computed.totalAtomic)}
              </p>
              <p className="vs-mono m-0 mt-1 text-xs text-[var(--vs-muted)]">
                agreed_price_atomic = {computed.totalAtomic.toString()}
              </p>
            </div>

            <dl className="m-0 mt-6 divide-y divide-[var(--vs-rule)] border-t border-[var(--vs-rule)] text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[var(--vs-muted)]">Rate snapshot</dt>
                <dd className="vs-mono m-0 font-semibold text-[var(--vs-fg)]">
                  {formatUsdcAtomic(computed.rateAtomic)} /{" "}
                  {rateBasis === "hourly" ? "hr" : rateBasis === "daily" ? "day" : "mo"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[var(--vs-muted)]">Slot start (UTC)</dt>
                <dd className="vs-mono m-0 text-[var(--vs-fg)]">
                  {computed.start.toISOString().slice(0, 16).replace("T", " ")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[var(--vs-muted)]">Slot end (UTC)</dt>
                <dd className="vs-mono m-0 text-[var(--vs-fg)]">
                  {computed.end.toISOString().slice(0, 16).replace("T", " ")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[var(--vs-muted)]">Max acceptance deadline</dt>
                <dd className="vs-mono m-0 text-[var(--vs-ice)]">
                  +7d ({computed.deadline.toISOString().slice(0, 10)})
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-2 border-t border-[var(--vs-rule)] pt-4">
            <div className="flex items-start gap-2 text-xs text-[var(--vs-body)]">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vs-emerald)]" />
              <span>
                Active bookings (`escrow_funded`, `delivered`, `completed`) enforce non-overlapping
                PostgreSQL GiST range locks per auditor.
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-[var(--vs-body)]">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vs-muted)]" />
              <span>
                If delivery passes the 7-day acceptance deadline unacted, the scheduler escalates to{" "}
                <code className="vs-mono text-[var(--vs-fg)]">admin_review</code> without auto-release.
              </span>
            </div>
          </div>
        </div>
      </div>
    </Fig>
  );
}

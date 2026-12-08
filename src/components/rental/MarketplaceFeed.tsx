"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  Eye,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Search,
  Star,
  Table2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Arrow, ResponsiveTableRegion, StatusPill } from "@/components/ui/Primitives";
import { rentalApi } from "@/lib/api";
import {
  type RentalListing,
  SERVICE_TYPE_META,
  type ServiceType,
  TIER_META,
  formatUsdcAtomic,
} from "@/lib/auditorRental";
import { SAMPLE_LISTINGS } from "@/lib/sampleListings";

const INTENT_FILTERS: Array<{ id: "" | ServiceType; label: string }> = [
  { id: "", label: "All talent" },
  { id: "code_review", label: "Urgent PR Diff" },
  { id: "fix_implementation", label: "Fix Verification" },
  { id: "audit", label: "Audit Sprint" },
  { id: "consultation", label: "Security Advisory" },
];

function monogramForHeadline(headline: string): string {
  const words = headline
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "VS";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function lowestRateLabel(rateCard: RentalListing["rateCard"]): string {
  if (!rateCard) return "Custom";
  if (rateCard.hourlyRateAtomic && BigInt(rateCard.hourlyRateAtomic) > 0n) {
    return `From ${formatUsdcAtomic(rateCard.hourlyRateAtomic)} / hr`;
  }
  if (rateCard.dailyRateAtomic && BigInt(rateCard.dailyRateAtomic) > 0n) {
    return `From ${formatUsdcAtomic(rateCard.dailyRateAtomic)} / day`;
  }
  if (rateCard.monthlyRateAtomic && BigInt(rateCard.monthlyRateAtomic) > 0n) {
    return `From ${formatUsdcAtomic(rateCard.monthlyRateAtomic)} / mo`;
  }
  return "Custom";
}

export function MarketplaceFeed({
  limit,
  allowPreviewToggle = true,
}: {
  limit?: number;
  allowPreviewToggle?: boolean;
}) {
  const [liveListings, setLiveListings] = useState<RentalListing[]>([]);
  const [totalLive, setTotalLive] = useState<number>(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [showLiveOnly, setShowLiveOnly] = useState<boolean>(false);

  const [serviceFilter, setServiceFilter] = useState<"" | ServiceType>("");
  const [minTier, setMinTier] = useState<string>("");
  const [minScore, setMinScore] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const loadListings = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await rentalApi.listListings({
        serviceType: serviceFilter || undefined,
        minTier: minTier ? Number(minTier) : undefined,
        minScore: minScore ? Number(minScore) : undefined,
        page: 1,
        pageSize: 50,
      });
      const rows = Array.isArray(res?.listings) ? res.listings : [];
      setLiveListings(rows);
      setTotalLive(typeof res?.total === "number" ? res.total : rows.length);
      setStatus("ready");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to reach Auditor Rental API.");
      setStatus("error");
    }
  }, [serviceFilter, minTier, minScore]);

  useEffect(() => {
    let active = true;
    rentalApi
      .listListings({
        serviceType: serviceFilter || undefined,
        minTier: minTier ? Number(minTier) : undefined,
        minScore: minScore ? Number(minScore) : undefined,
        page: 1,
        pageSize: 50,
      })
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.listings) ? res.listings : [];
        setLiveListings(rows);
        setTotalLive(typeof res?.total === "number" ? res.total : rows.length);
        setErrorMessage("");
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(err instanceof Error ? err.message : "Failed to reach Auditor Rental API.");
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [serviceFilter, minTier, minScore]);

  // Display live registry listings immediately when present; while live listings are onboarding,
  // default cleanly into the interactive Showcase Roster instead of showing an empty dead box.
  const usingShowcaseFallback =
    allowPreviewToggle && !showLiveOnly && liveListings.length === 0 && status !== "loading";
  const activeSource = usingShowcaseFallback ? SAMPLE_LISTINGS : liveListings;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = activeSource.filter((item) => {
      if (serviceFilter && !item.serviceTypes.includes(serviceFilter)) return false;
      if (minTier && item.tierSnapshot > Number(minTier)) return false;
      if (minScore && item.scoreSnapshot < Number(minScore)) return false;
      if (q) {
        const hay = `${item.headline} ${item.bio} ${item.specializations.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return typeof limit === "number" ? rows.slice(0, limit) : rows;
  }, [activeSource, serviceFilter, minTier, minScore, query, limit]);

  const compareItems = useMemo(
    () => activeSource.filter((item) => compareIds.includes(item.id)),
    [activeSource, compareIds],
  );

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  return (
    <div className="space-y-6">
      {/* Filter & View Bar */}
      <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          {/* Engagement Intent Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by engagement intent"
            >
              {INTENT_FILTERS.map((item) => {
                const active = serviceFilter === item.id;
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setServiceFilter(item.id)}
                    className={clsx(
                      "vs-focus cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[0.75rem] font-medium transition-colors",
                      active
                        ? "border-white/75 bg-[var(--vs-fg)] text-[#08090c]"
                        : "border-[var(--vs-rule)] bg-[var(--vs-surface-2)] text-[var(--vs-body)] hover:border-[var(--vs-rule-strong)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Roster layout view"
              className="inline-flex rounded-lg border border-[var(--vs-rule)] bg-[#08090c] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={clsx(
                  "vs-focus inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                  viewMode === "cards"
                    ? "bg-[var(--vs-surface-3)] text-[var(--vs-fg)]"
                    : "text-[var(--vs-muted)] hover:text-[var(--vs-body)]",
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={clsx(
                  "vs-focus inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                  viewMode === "table"
                    ? "bg-[var(--vs-surface-3)] text-[var(--vs-fg)]"
                    : "text-[var(--vs-muted)] hover:text-[var(--vs-body)]",
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
          </div>

          {/* Search & Filters Grid */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem]">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--vs-muted)]"
              />
              <input
                type="search"
                aria-label="Filter by specialization or keyword"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search AMM, Oracle, Foundry…"
                className="vs-input pl-9 text-xs"
              />
            </div>

            <select
              aria-label="Minimum auditor tier"
              value={minTier}
              onChange={(e) => setMinTier(e.target.value)}
              className="vs-input vs-mono text-xs"
            >
              <option value="">Any tier</option>
              <option value="1">T1 Elite only</option>
              <option value="3">T3+ (300+ pts)</option>
              <option value="4">T4+ (50+ pts)</option>
            </select>

            <select
              aria-label="Minimum reputation score"
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
              className="vs-input vs-mono text-xs"
            >
              <option value="">Any score</option>
              <option value="50">50+ score</option>
              <option value="300">300+ score</option>
              <option value="900">900+ score</option>
            </select>
          </div>
        </div>

        {/* Registry Status Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--vs-rule)] pt-3 text-xs text-[var(--vs-muted)]">
          <span className="vs-mono inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={clsx(
                "h-1.5 w-1.5 rounded-full",
                usingShowcaseFallback
                  ? "bg-[var(--vs-amber)]"
                  : status === "ready"
                    ? "bg-[var(--vs-emerald)]"
                    : "bg-[var(--vs-muted)]",
              )}
            />
            {usingShowcaseFallback
              ? `Showing ${filtered.length} curated showcase profiles · Live registry onboarding (${totalLive} live)`
              : status === "ready"
                ? `Showing ${filtered.length} of ${totalLive} live published listings`
                : status === "loading"
                  ? "Syncing live Proof of Audits roster…"
                  : "Live API unreachable"}
          </span>

          {allowPreviewToggle && (
            <div className="flex flex-wrap items-center gap-4">
              {usingShowcaseFallback ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowLiveOnly(true);
                    setCompareIds([]);
                  }}
                  className="vs-link vs-mono bg-transparent border-0 text-xs text-[var(--vs-muted)] cursor-pointer"
                >
                  Filter live registry only
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowLiveOnly(false);
                    setCompareIds([]);
                    if (status === "error") void loadListings();
                  }}
                  className="vs-link vs-mono bg-transparent border-0 text-xs cursor-pointer"
                >
                  Inspect showcase roster →
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {!usingShowcaseFallback && status === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-44 items-center justify-center gap-3 rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-8 text-sm text-[var(--vs-muted)]"
        >
          <Loader2 className="h-4 w-4 animate-spin text-[var(--vs-fg)]" />
          <span className="vs-mono text-[0.8125rem]">Loading verified auditor roster…</span>
        </div>
      )}

      {/* Error State (only when user explicitly switched to live-only) */}
      {!usingShowcaseFallback && status === "error" && (
        <div
          role="alert"
          className="rounded-[var(--vs-radius-md)] border border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] p-6 text-[var(--vs-fg)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vs-crimson)]" />
              <div>
                <p className="m-0 font-semibold">Live rental registry unavailable right now</p>
                <p className="m-0 mt-1 text-sm text-[var(--vs-body)]">
                  Upstream API check failed ({errorMessage}). Retry or return to the showcase roster
                  to test booking flows locally.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadListings()}
                className="vs-btn-secondary px-4 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Live API
              </button>
              {allowPreviewToggle && (
                <button
                  type="button"
                  onClick={() => setShowLiveOnly(false)}
                  className="vs-btn px-4 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Sample Roster
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty Live-Only OR Empty Filter Results */}
      {!usingShowcaseFallback && status === "ready" && filtered.length === 0 && (
        <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Live Registry · Researcher Onboarding
              </p>
              <h3 className="m-0 mt-2 text-lg font-semibold text-[var(--vs-fg)]">
                {liveListings.length === 0
                  ? "No researchers have published live slots yet."
                  : "No listings match your current filters."}
              </h3>
              <p className="m-0 mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--vs-body)]">
                {liveListings.length === 0
                  ? "Inspect the 5 showcase T1–T4 researcher profiles or publish your own rate card in Auditor Studio."
                  : "Widen your tier, score, or specialization filters to see available researchers."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {allowPreviewToggle && liveListings.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowLiveOnly(false)}
                  className="vs-btn px-4 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Sample Roster
                </button>
              )}
              <Link href="/auditor" className="vs-btn-secondary px-4 text-xs">
                Publish as Auditor
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Empty Showcase Filter Results */}
      {usingShowcaseFallback && filtered.length === 0 && (
        <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-8">
          <h3 className="m-0 text-lg font-semibold text-[var(--vs-fg)]">
            No listings match your current filters.
          </h3>
          <p className="m-0 mt-2 text-sm text-[var(--vs-body)]">
            Reset search keywords or widen your tier and score threshold.
          </p>
        </div>
      )}

      {/* Side-by-side Comparison Strip */}
      {compareItems.length >= 2 && (
        <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-ice)]">
              Side-by-Side Comparison ({compareItems.length}/3)
            </p>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="vs-link vs-mono bg-transparent border-0 text-xs cursor-pointer"
            >
              Clear comparison
            </button>
          </div>
          <ResponsiveTableRegion label="Compare selected auditors">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)]">
                  <th className="vs-mono px-4 py-2.5 font-medium text-[var(--vs-muted)]">Metric</th>
                  {compareItems.map((item) => (
                    <th key={item.id} className="px-4 py-2.5 font-semibold text-[var(--vs-fg)]">
                      {item.headline}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vs-rule)]">
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Tier &amp; Score</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="vs-mono px-4 py-2 font-semibold text-[var(--vs-fg)]">
                      {(TIER_META[item.tierSnapshot] ?? TIER_META[4]).code} · {item.scoreSnapshot} pts
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">
                    Hourly / Daily / Monthly
                  </td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="vs-mono px-4 py-2 text-[var(--vs-body)]">
                      {formatUsdcAtomic(item.rateCard?.hourlyRateAtomic)} /{" "}
                      {formatUsdcAtomic(item.rateCard?.dailyRateAtomic)} /{" "}
                      {formatUsdcAtomic(item.rateCard?.monthlyRateAtomic)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Client Rating</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="vs-mono px-4 py-2 text-[var(--vs-fg)]">
                      {item.ratingCount > 0
                        ? `${item.aggregateRating.toFixed(2)} ★ (${item.ratingCount})`
                        : "New listing"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Slot</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="px-4 py-2">
                      <Link href={`/listings/${item.id}`} className="vs-link font-medium">
                        Book Slot →
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </ResponsiveTableRegion>
        </div>
      )}

      {/* Results: Cards OR Comparison Table */}
      {filtered.length > 0 &&
        (usingShowcaseFallback || status === "ready") &&
        (viewMode === "table" ? (
          <ResponsiveTableRegion label="Verified Auditor Roster">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)]">
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Researcher &amp; Focus
                  </th>
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Tier / Score
                  </th>
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Hourly
                  </th>
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Daily
                  </th>
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Monthly
                  </th>
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Rating
                  </th>
                  <th className="vs-mono px-4 py-3 text-right text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vs-rule)]">
                {filtered.map((item) => {
                  const tierInfo = TIER_META[item.tierSnapshot] ?? TIER_META[4];
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-[var(--vs-surface-2)]/60">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/listings/${item.id}`}
                          className="font-semibold text-[var(--vs-fg)] no-underline hover:text-[var(--vs-accent-ink)]"
                        >
                          {item.headline}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {item.specializations.slice(0, 3).map((spec) => (
                            <span
                              key={spec}
                              className="vs-mono rounded border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-1.5 py-0.5 text-[0.6875rem] text-[var(--vs-body)]"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="vs-mono whitespace-nowrap px-4 py-3.5 text-xs">
                        <StatusPill tone={item.tierSnapshot === 1 ? "accent" : "neutral"}>
                          {tierInfo.code} · {item.scoreSnapshot}
                        </StatusPill>
                      </td>
                      <td className="vs-mono whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[var(--vs-fg)]">
                        {formatUsdcAtomic(item.rateCard?.hourlyRateAtomic)}
                      </td>
                      <td className="vs-mono whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[var(--vs-fg)]">
                        {formatUsdcAtomic(item.rateCard?.dailyRateAtomic)}
                      </td>
                      <td className="vs-mono whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[var(--vs-fg)]">
                        {formatUsdcAtomic(item.rateCard?.monthlyRateAtomic)}
                      </td>
                      <td className="vs-mono whitespace-nowrap px-4 py-3.5 text-xs text-[var(--vs-fg)]">
                        {item.ratingCount > 0
                          ? `${item.aggregateRating.toFixed(2)} ★ (${item.ratingCount})`
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <label className="vs-mono inline-flex items-center gap-1.5 text-[0.6875rem] text-[var(--vs-muted)] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={compareIds.includes(item.id)}
                              onChange={() => toggleCompare(item.id)}
                              className="vs-checkbox"
                            />
                            Compare
                          </label>
                          <Link href={`/listings/${item.id}`} className="vs-btn px-3 min-h-8 text-xs">
                            Book
                            <Arrow size={12} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ResponsiveTableRegion>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const tierInfo = TIER_META[item.tierSnapshot] ?? TIER_META[4];
              const isComparing = compareIds.includes(item.id);
              const initials = monogramForHeadline(item.headline);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule)] bg-[var(--vs-surface)] p-6 shadow-[var(--vs-shadow-subtle)] transition-colors hover:border-[var(--vs-control-border)] hover:bg-[var(--vs-surface-2)]/70"
                >
                  <div>
                    {/* Researcher Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-[var(--vs-rule)] pb-4">
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="vs-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-bg)] text-xs font-semibold text-[var(--vs-fg)]"
                        >
                          {initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <StatusPill tone={item.tierSnapshot === 1 ? "accent" : "neutral"}>
                              {tierInfo.code} · {item.scoreSnapshot} pts
                            </StatusPill>
                            {usingShowcaseFallback && (
                              <span className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-amber)]">
                                Showcase
                              </span>
                            )}
                          </div>
                          <span className="vs-mono mt-1.5 inline-flex items-center gap-1.5 text-[0.6875rem] text-[var(--vs-emerald)]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--vs-emerald)]" />
                            Open for slots
                          </span>
                        </div>
                      </div>

                      {item.ratingCount > 0 ? (
                        <span className="vs-mono inline-flex items-center gap-1 text-xs font-semibold text-[var(--vs-fg)]">
                          <Star className="h-3.5 w-3.5 fill-[var(--vs-amber)] text-[var(--vs-amber)]" />
                          {item.aggregateRating.toFixed(1)}
                          <span className="font-normal text-[var(--vs-muted)]">
                            ({item.ratingCount})
                          </span>
                        </span>
                      ) : (
                        <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">New</span>
                      )}
                    </div>

                    {/* Headline & Bio */}
                    <h3 className="m-0 mt-4 text-[1.0625rem] font-semibold leading-snug tracking-tight text-[var(--vs-fg)]">
                      <Link
                        href={`/listings/${item.id}`}
                        className="text-[var(--vs-fg)] no-underline hover:text-[var(--vs-accent-ink)]"
                      >
                        {item.headline}
                      </Link>
                    </h3>
                    <p className="m-0 mt-2 line-clamp-3 text-[0.875rem] leading-[1.55] text-[var(--vs-body)]">
                      {item.bio}
                    </p>

                    {/* Focus Domains (clean typographic row instead of chip clutter) */}
                    <p className="vs-mono m-0 mt-4 border-t border-[var(--vs-rule)] pt-3 text-[0.75rem] leading-relaxed text-[var(--vs-fg)]/85">
                      {item.specializations.join(" · ")}
                    </p>

                    {/* Engagement Scopes */}
                    <p className="vs-mono m-0 mt-2 text-[0.6875rem] text-[var(--vs-muted)]">
                      {item.serviceTypes
                        .map((st) => SERVICE_TYPE_META[st]?.shortLabel ?? st)
                        .join(" / ")}
                    </p>
                  </div>

                  {/* Rate Card Matrix & Footer CTA */}
                  <div className="mt-6 border-t border-[var(--vs-rule)] pt-4">
                    <div className="mb-2 flex items-center justify-between text-[0.6875rem]">
                      <span className="vs-mono uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                        USDC Rate Card
                      </span>
                      <span className="vs-mono font-semibold text-[var(--vs-fg)]">
                        {lowestRateLabel(item.rateCard)}
                      </span>
                    </div>
                    <dl className="vs-hairline-grid m-0 grid-cols-3 overflow-hidden rounded-md text-center">
                      <div className="vs-hairline-cell bg-[#0b0d12] px-2 py-2">
                        <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                          Hourly
                        </dt>
                        <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold text-[var(--vs-fg)]">
                          {formatUsdcAtomic(item.rateCard?.hourlyRateAtomic).replace(" USDC", "")}
                        </dd>
                      </div>
                      <div className="vs-hairline-cell bg-[#0b0d12] px-2 py-2">
                        <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                          Daily
                        </dt>
                        <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold text-[var(--vs-fg)]">
                          {formatUsdcAtomic(item.rateCard?.dailyRateAtomic).replace(" USDC", "")}
                        </dd>
                      </div>
                      <div className="vs-hairline-cell bg-[#0b0d12] px-2 py-2">
                        <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                          Monthly
                        </dt>
                        <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold text-[var(--vs-fg)]">
                          {formatUsdcAtomic(item.rateCard?.monthlyRateAtomic).replace(" USDC", "")}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <label className="vs-mono inline-flex items-center gap-1.5 text-xs text-[var(--vs-muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isComparing}
                          onChange={() => toggleCompare(item.id)}
                          className="vs-checkbox"
                        />
                        Compare
                      </label>

                      <Link href={`/listings/${item.id}`} className="vs-btn flex-1 px-4 text-xs">
                        View Dossier &amp; Book
                        <Arrow size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
            {filtered.length % 3 === 2 && (
              <article className="flex flex-col justify-between rounded-[var(--vs-radius-lg)] border border-dashed border-[var(--vs-rule-strong)] bg-[#0b0d12] p-6">
                <div>
                  <span className="vs-mono text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-accent-ink)]">
                    Auditor Intake · Score &ge; 50
                  </span>
                  <h3 className="m-0 mt-4 text-[1.1875rem] font-semibold leading-snug tracking-tight text-[var(--vs-fg)]">
                    Publish your own USDC rate card.
                  </h3>
                  <p className="m-0 mt-2.5 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
                    Verified Proof of Audits researchers (T1–T4) can open hourly, daily, or
                    retainer windows backed by Base Sepolia custody and isolated client ratings.
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-[var(--vs-rule)] pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="vs-mono text-[var(--vs-muted)]">Buyer fee markup</span>
                    <span className="vs-mono font-medium text-[var(--vs-emerald)]">0%</span>
                  </div>
                  <Link href="/auditor" className="vs-btn-secondary w-full px-4 text-xs">
                    Open Auditor Studio
                    <Arrow size={13} />
                  </Link>
                </div>
              </article>
            )}
          </div>
        ))}
    </div>
  );
}

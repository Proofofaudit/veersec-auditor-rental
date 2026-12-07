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
import {
  Arrow,
  ResponsiveTableRegion,
  StatusPill,
} from "@/components/ui/Primitives";
import { rentalApi } from "@/lib/api";
import {
  type RentalListing,
  SERVICE_TYPE_META,
  type ServiceType,
  TIER_META,
  VALID_SERVICE_TYPES,
  formatUsdcAtomic,
} from "@/lib/auditorRental";
import { SAMPLE_LISTINGS } from "@/lib/sampleListings";

const SERVICE_FILTERS: Array<{ id: "" | ServiceType; label: string }> = [
  { id: "", label: "All services" },
  ...VALID_SERVICE_TYPES.map((st) => ({
    id: st,
    label: SERVICE_TYPE_META[st].shortLabel,
  })),
];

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
  const [previewSample, setPreviewSample] = useState<boolean>(false);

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

  const activeSource = previewSample ? SAMPLE_LISTINGS : liveListings;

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
      {/* Status & Mode Banner */}
      {previewSample && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--vs-radius-md)] border border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] px-4 py-3 text-sm text-[var(--vs-amber)]">
          <div className="flex items-center gap-2.5">
            <Eye className="h-4 w-4 shrink-0" />
            <span>
              <strong>Preview Mode (Sample Roster)</strong> — Inspecting 5 illustrative auditor
              profiles locally. Live registry listings remain authoritative once the backend API is
              connected.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setPreviewSample(false);
              setCompareIds([]);
              void loadListings();
            }}
            className="vs-btn-secondary min-h-8 px-3 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Return to Live Registry
          </button>
        </div>
      )}

      {/* Filter & View Bar */}
      <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-white p-4 shadow-[var(--vs-shadow-subtle)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by service type">
            {SERVICE_FILTERS.map((item) => {
              const active = serviceFilter === item.id;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setServiceFilter(item.id)}
                  className={clsx(
                    "vs-focus vs-mono cursor-pointer rounded-full border px-3 py-1.5 text-[0.75rem] font-medium transition-colors",
                    active
                      ? "border-[var(--vs-accent)] bg-[var(--vs-accent)] text-white"
                      : "border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] text-[var(--vs-body)] hover:border-[var(--vs-control-border)] hover:text-[var(--vs-fg)]",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4 lg:flex lg:items-center">
            <div className="relative sm:col-span-2 lg:w-56">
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
                className="vs-input pl-8 text-xs"
              />
            </div>

            <select
              aria-label="Minimum auditor tier"
              value={minTier}
              onChange={(e) => setMinTier(e.target.value)}
              className="vs-input vs-mono text-xs lg:w-36"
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
              className="vs-input vs-mono text-xs lg:w-36"
            >
              <option value="">Any score</option>
              <option value="50">50+ score</option>
              <option value="300">300+ score</option>
              <option value="900">900+ score</option>
            </select>

            <div
              role="group"
              aria-label="Roster layout view"
              className="inline-flex rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={clsx(
                  "vs-focus inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer",
                  viewMode === "cards" ? "bg-white text-[var(--vs-fg)] shadow-sm" : "text-[var(--vs-muted)]",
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
                  "vs-focus inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer",
                  viewMode === "table" ? "bg-white text-[var(--vs-fg)] shadow-sm" : "text-[var(--vs-muted)]",
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--vs-rule)] pt-3 text-xs text-[var(--vs-muted)]">
          <span className="vs-mono">
            {previewSample
              ? `Showing ${filtered.length} sample listings (preview mode)`
              : status === "ready"
                ? `Showing ${filtered.length} of ${totalLive} live published listings`
                : status === "loading"
                  ? "Querying /_backend/api/auditor-rental/listings…"
                  : "Live API unreachable"}
          </span>

          {allowPreviewToggle && !previewSample && (
            <button
              type="button"
              onClick={() => setPreviewSample(true)}
              className="vs-link vs-mono bg-transparent border-0 text-xs cursor-pointer"
            >
              Preview sample roster UI →
            </button>
          )}
        </div>
      </div>

      {/* Loading / Error / Empty states (when not in sample preview) */}
      {!previewSample && status === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-44 items-center justify-center gap-3 rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-white p-8 text-sm text-[var(--vs-muted)]"
        >
          <Loader2 className="h-4 w-4 animate-spin text-[var(--vs-accent)]" />
          <span className="vs-mono text-[0.8125rem]">
            Querying /_backend/api/auditor-rental/listings…
          </span>
        </div>
      )}

      {!previewSample && status === "error" && (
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
                  Upstream API check failed ({errorMessage}). Retry the live backend or open the
                  sample roster preview to test booking flows locally.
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
                  onClick={() => setPreviewSample(true)}
                  className="vs-btn-accent px-4 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Load Sample Preview
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {!previewSample && status === "ready" && filtered.length === 0 && (
        <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-white p-8 shadow-[var(--vs-shadow-subtle)]">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                Live Registry · 0 Matching Listings
              </p>
              <h3 className="m-0 mt-2 text-lg font-semibold text-[var(--vs-fg)]">
                {liveListings.length === 0
                  ? "No auditors are published publicly yet."
                  : "No listings match your current filters."}
              </h3>
              <p className="m-0 mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--vs-body)]">
                {liveListings.length === 0
                  ? "Eligible researchers (score >= 50) can publish an availability listing in Auditor Studio, or you can inspect the full interface in Sample Preview Mode."
                  : "Clear one or more tier, score, or specialization filters to widen the roster."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {allowPreviewToggle && liveListings.length === 0 && (
                <button
                  type="button"
                  onClick={() => setPreviewSample(true)}
                  className="vs-btn-accent px-4 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Sample Roster
                </button>
              )}
              <Link href="/auditor" className="vs-btn-secondary px-4 text-xs">
                Open Auditor Studio
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-side Comparison Strip */}
      {compareItems.length >= 2 && (
        <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-accent-border)] bg-[var(--vs-accent-soft)] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-accent-ink)]">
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
                <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface)]">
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
                    <td key={item.id} className="vs-mono px-4 py-2 font-semibold">
                      {(TIER_META[item.tierSnapshot] ?? TIER_META[4]).code} · {item.scoreSnapshot} pts
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Hourly / Daily / Monthly</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="vs-mono px-4 py-2">
                      {formatUsdcAtomic(item.rateCard?.hourlyRateAtomic)} /{" "}
                      {formatUsdcAtomic(item.rateCard?.dailyRateAtomic)} /{" "}
                      {formatUsdcAtomic(item.rateCard?.monthlyRateAtomic)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Rental Rating</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="vs-mono px-4 py-2">
                      {item.ratingCount > 0
                        ? `${item.aggregateRating.toFixed(2)} ★ (${item.ratingCount})`
                        : "Unrated"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="vs-mono px-4 py-2 text-[var(--vs-muted)]">Book</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="px-4 py-2">
                      <Link href={`/listings/${item.id}`} className="vs-link font-medium">
                        Inspect &amp; Book →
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
      {filtered.length > 0 && (previewSample || status === "ready") && (
        viewMode === "table" ? (
          <ResponsiveTableRegion label="Verified Auditor Roster">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--vs-rule)] bg-[var(--vs-surface)]">
                  <th className="vs-mono px-4 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Auditor &amp; Focus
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
                    <tr key={item.id} className="hover:bg-[var(--vs-surface)]/70">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/listings/${item.id}`}
                          className="font-semibold text-[var(--vs-fg)] no-underline hover:text-[var(--vs-accent)]"
                        >
                          {item.headline}
                        </Link>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {item.specializations.slice(0, 3).map((spec) => (
                            <span
                              key={spec}
                              className="vs-mono rounded bg-[var(--vs-surface)] px-1.5 py-0.5 text-[0.6875rem] text-[var(--vs-body)]"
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
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-white p-6 shadow-[var(--vs-shadow-subtle)] transition-colors hover:border-[var(--vs-control-border)]"
                >
                  <div>
                    {/* Top Telemetry Strip */}
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--vs-rule)] pb-3.5">
                      <div className="flex items-center gap-2">
                        <StatusPill tone={item.tierSnapshot === 1 ? "accent" : "neutral"}>
                          {tierInfo.code} · {item.scoreSnapshot} pts
                        </StatusPill>
                        {previewSample && (
                          <span className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-amber)]">
                            Sample
                          </span>
                        )}
                      </div>

                      {item.ratingCount > 0 ? (
                        <span className="vs-mono inline-flex items-center gap-1 text-xs font-semibold text-[var(--vs-fg)]">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {item.aggregateRating.toFixed(1)}
                          <span className="text-[var(--vs-muted)] font-normal">
                            ({item.ratingCount})
                          </span>
                        </span>
                      ) : (
                        <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
                          New listing
                        </span>
                      )}
                    </div>

                    {/* Headline & Bio */}
                    <h3 className="m-0 mt-4 text-[1.0625rem] font-semibold leading-snug tracking-tight text-[var(--vs-fg)]">
                      <Link
                        href={`/listings/${item.id}`}
                        className="text-[var(--vs-fg)] no-underline hover:text-[var(--vs-accent)]"
                      >
                        {item.headline}
                      </Link>
                    </h3>
                    <p className="m-0 mt-2 line-clamp-3 text-[0.875rem] leading-[1.55] text-[var(--vs-body)]">
                      {item.bio}
                    </p>

                    {/* Specializations */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.specializations.map((spec) => (
                        <span
                          key={spec}
                          className="vs-mono rounded border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-2 py-0.5 text-[0.6875rem] text-[var(--vs-body)]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>

                    {/* Service Types */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.serviceTypes.map((st) => (
                        <span
                          key={st}
                          className="vs-mono rounded bg-[var(--vs-accent-soft)] px-2 py-0.5 text-[0.6875rem] font-medium text-[var(--vs-accent-ink)]"
                        >
                          {SERVICE_TYPE_META[st]?.shortLabel ?? st}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Rate Card Matrix & Footer CTA */}
                  <div className="mt-6 border-t border-[var(--vs-rule)] pt-4">
                    <dl className="vs-hairline-grid m-0 grid-cols-3 overflow-hidden rounded-md text-center">
                      <div className="vs-hairline-cell px-2 py-2">
                        <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                          Hourly
                        </dt>
                        <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold text-[var(--vs-fg)]">
                          {formatUsdcAtomic(item.rateCard?.hourlyRateAtomic).replace(" USDC", "")}
                        </dd>
                      </div>
                      <div className="vs-hairline-cell px-2 py-2">
                        <dt className="vs-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                          Daily
                        </dt>
                        <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold text-[var(--vs-fg)]">
                          {formatUsdcAtomic(item.rateCard?.dailyRateAtomic).replace(" USDC", "")}
                        </dd>
                      </div>
                      <div className="vs-hairline-cell px-2 py-2">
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
                        Inspect &amp; Book Slot
                        <Arrow size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}

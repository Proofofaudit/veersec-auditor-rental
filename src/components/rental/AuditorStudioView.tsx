"use client";

import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Loader2, Shield, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { SectionHead, StatusPill } from "@/components/ui/Primitives";
import { rentalApi } from "@/lib/api";
import {
  MIN_LISTING_SCORE,
  type RentalListing,
  SERVICE_TYPE_META,
  type ServiceType,
  TIER_META,
  VALID_SERVICE_TYPES,
  formatUsdcAtomic,
  parseUsdcToAtomic,
  scoreToTier,
  validateRateCard,
  validateServiceTypes,
} from "@/lib/auditorRental";

export function AuditorStudioView() {
  const { user, openAuthModal } = useAuthSession();

  const [headline, setHeadline] = useState("Lead Protocol Security Researcher & Invariant Reviewer");
  const [bio, setBio] = useState(
    "Available for pre-launch invariant audits, fix verification sprints, and commit-scoped diff reviews.",
  );
  const [specializationsText, setSpecializationsText] = useState(
    "DEX AMMs, Lending & Collateral, Foundry Invariants",
  );
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([
    "audit",
    "fix_implementation",
    "code_review",
  ]);
  const [hourlyUsdc, setHourlyUsdc] = useState("200");
  const [dailyUsdc, setDailyUsdc] = useState("1500");
  const [monthlyUsdc, setMonthlyUsdc] = useState("28000");

  const [myListings, setMyListings] = useState<RentalListing[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const loadMyListings = useCallback(async () => {
    if (!user) return;
    try {
      const res = await rentalApi.listListings({ page: 1, pageSize: 50 });
      const owned = (res.listings || []).filter((item) => item.auditorUserId === user.id);
      setMyListings(owned);
    } catch {
      // Backend optional during standalone frontend review
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    rentalApi
      .listListings({ page: 1, pageSize: 50 })
      .then((res) => {
        if (!active) return;
        const owned = (res.listings || []).filter((item) => item.auditorUserId === user.id);
        setMyListings(owned);
      })
      .catch(() => {
        // Backend optional during standalone frontend review
      });
    return () => {
      active = false;
    };
  }, [user]);

  const parsedPreview = useMemo(() => {
    const parseOpt = (raw: string): bigint | null => {
      const trimmed = raw.trim();
      if (!trimmed || trimmed === "0") return null;
      try {
        return parseUsdcToAtomic(trimmed);
      } catch {
        return -1n;
      }
    };
    const hourlyAtomic = parseOpt(hourlyUsdc);
    const dailyAtomic = parseOpt(dailyUsdc);
    const monthlyAtomic = parseOpt(monthlyUsdc);

    const rateValidation = validateRateCard({ hourlyAtomic, dailyAtomic, monthlyAtomic });
    const serviceValidation = validateServiceTypes(serviceTypes);
    const specializations = specializationsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      hourlyAtomic,
      dailyAtomic,
      monthlyAtomic,
      rateValidation,
      serviceValidation,
      specializations,
    };
  }, [hourlyUsdc, dailyUsdc, monthlyUsdc, serviceTypes, specializationsText]);

  const score = user?.globalScore ?? 0;
  const computedTier = scoreToTier(score);
  const tierInfo = TIER_META[computedTier] ?? TIER_META[5];
  const meetsGate = user ? score >= MIN_LISTING_SCORE : false;

  function toggleServiceType(st: ServiceType) {
    setServiceTypes((prev) =>
      prev.includes(st) ? prev.filter((item) => item !== st) : [...prev, st],
    );
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!parsedPreview.rateValidation.valid || !parsedPreview.serviceValidation.valid) {
      setFeedback({
        kind: "err",
        text: "Ensure at least one valid positive USDC rate and one service type are selected.",
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const created = await rentalApi.publishListing({
        headline: headline.trim(),
        bio: bio.trim(),
        specializations: parsedPreview.specializations,
        serviceTypes,
        rateCard: {
          hourlyAtomic:
            parsedPreview.hourlyAtomic && parsedPreview.hourlyAtomic > 0n
              ? parsedPreview.hourlyAtomic.toString()
              : null,
          dailyAtomic:
            parsedPreview.dailyAtomic && parsedPreview.dailyAtomic > 0n
              ? parsedPreview.dailyAtomic.toString()
              : null,
          monthlyAtomic:
            parsedPreview.monthlyAtomic && parsedPreview.monthlyAtomic > 0n
              ? parsedPreview.monthlyAtomic.toString()
              : null,
        },
      });
      setMyListings((prev) => [created, ...prev]);
      setFeedback({ kind: "ok", text: `Published listing ${created.id} to live roster.` });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Failed to publish listing.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateRateCard(listingId: string) {
    if (!parsedPreview.rateValidation.valid) {
      setFeedback({ kind: "err", text: "Provide at least one positive USDC rate." });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await rentalApi.updateRateCard(listingId, {
        hourlyAtomic:
          parsedPreview.hourlyAtomic && parsedPreview.hourlyAtomic > 0n
            ? parsedPreview.hourlyAtomic.toString()
            : null,
        dailyAtomic:
          parsedPreview.dailyAtomic && parsedPreview.dailyAtomic > 0n
            ? parsedPreview.dailyAtomic.toString()
            : null,
        monthlyAtomic:
          parsedPreview.monthlyAtomic && parsedPreview.monthlyAtomic > 0n
            ? parsedPreview.monthlyAtomic.toString()
            : null,
      });
      await loadMyListings();
      setFeedback({
        kind: "ok",
        text: "Rate card updated. New rates apply strictly to future bookings.",
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Rate update failed.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpublish(listingId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await rentalApi.unpublishListing(listingId);
      setMyListings((prev) => prev.filter((item) => item.id !== listingId));
      setFeedback({
        kind: "ok",
        text: "Listing unpublished from public browse. Existing bookings remain intact.",
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Failed to unpublish listing.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-10">
      <SectionHead
        index="01"
        eyebrow="Auditor Studio"
        title="Publish availability & rate card."
        titleMuted="Configure USDC pricing."
        lead="Auditors with canonical Proof of Audits score >= 50 can publish rental listings, maintain hourly/daily/monthly USDC rates, and manage live visibility."
      />

      {/* Tier Gate Telemetry Card */}
      <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5 shadow-[var(--vs-shadow-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 text-[var(--vs-accent)]" />
            <div>
              <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-fg)]">
                Researcher Tier Gate (Minimum {MIN_LISTING_SCORE} Reputation Score)
              </p>
              <p className="m-0 mt-1 text-sm text-[var(--vs-body)]">
                {!user
                  ? "Sign in with your Proof of Audits AUDITOR wallet to verify your canonical score."
                  : meetsGate
                    ? `Verified score ${score} pts (${tierInfo.name}) — eligible to publish and manage rental listings.`
                    : `Current score ${score} pts (${tierInfo.name}). Reach ${MIN_LISTING_SCORE} pts or confirm an active auditor profile before publishing.`}
              </p>
            </div>
          </div>

          {!user ? (
            <button type="button" onClick={openAuthModal} className="vs-btn px-4 text-xs">
              Connect Auditor Wallet
            </button>
          ) : (
            <StatusPill tone={meetsGate ? "emerald" : "amber"}>
              {user.role} · {score} pts · {tierInfo.code}
            </StatusPill>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.kind === "err" ? "alert" : "status"}
          className={clsx(
            "flex items-center gap-2.5 rounded-[var(--vs-radius-md)] border px-4 py-3 text-sm",
            feedback.kind === "err"
              ? "border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] text-[var(--vs-crimson)]"
              : "border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] text-[var(--vs-emerald)]",
          )}
        >
          {feedback.kind === "err" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={(e) => void handlePublish(e)}
          className="space-y-5 rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-6 shadow-[var(--vs-shadow-subtle)] lg:col-span-7"
        >
          <div>
            <label htmlFor="studio-headline" className="vs-mono block text-xs text-[var(--vs-muted)]">
              Listing Headline (3–300 chars)
            </label>
            <input
              id="studio-headline"
              type="text"
              required
              minLength={3}
              maxLength={300}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="vs-input mt-1"
            />
          </div>

          <div>
            <label htmlFor="studio-bio" className="vs-mono block text-xs text-[var(--vs-muted)]">
              Technical Scope &amp; Track Record
            </label>
            <textarea
              id="studio-bio"
              rows={3}
              maxLength={5000}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="vs-input mt-1"
            />
          </div>

          <div>
            <label htmlFor="studio-specs" className="vs-mono block text-xs text-[var(--vs-muted)]">
              Specializations (comma-separated tags)
            </label>
            <input
              id="studio-specs"
              type="text"
              value={specializationsText}
              onChange={(e) => setSpecializationsText(e.target.value)}
              className="vs-input mt-1"
            />
          </div>

          <div>
            <p className="vs-mono m-0 mb-2 text-xs text-[var(--vs-muted)]">
              Offered Service Types (at least 1 required)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {VALID_SERVICE_TYPES.map((st) => {
                const checked = serviceTypes.includes(st);
                return (
                  <label
                    key={st}
                    className={clsx(
                      "flex cursor-pointer items-center gap-2.5 rounded-md border p-3 text-xs transition-colors",
                      checked
                        ? "border-[var(--vs-accent)] bg-[var(--vs-accent-soft)] text-[var(--vs-fg)]"
                        : "border-[var(--vs-rule)] bg-[var(--vs-surface)] text-[var(--vs-body)]",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleServiceType(st)}
                      className="vs-checkbox"
                    />
                    <span className="font-medium">{SERVICE_TYPE_META[st].label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="studio-hourly" className="vs-mono block text-xs text-[var(--vs-muted)]">
                Hourly (USDC)
              </label>
              <input
                id="studio-hourly"
                type="text"
                value={hourlyUsdc}
                onChange={(e) => setHourlyUsdc(e.target.value)}
                placeholder="200"
                className="vs-input vs-mono mt-1"
              />
            </div>
            <div>
              <label htmlFor="studio-daily" className="vs-mono block text-xs text-[var(--vs-muted)]">
                Daily (USDC)
              </label>
              <input
                id="studio-daily"
                type="text"
                value={dailyUsdc}
                onChange={(e) => setDailyUsdc(e.target.value)}
                placeholder="1500"
                className="vs-input vs-mono mt-1"
              />
            </div>
            <div>
              <label htmlFor="studio-monthly" className="vs-mono block text-xs text-[var(--vs-muted)]">
                Monthly (USDC)
              </label>
              <input
                id="studio-monthly"
                type="text"
                value={monthlyUsdc}
                onChange={(e) => setMonthlyUsdc(e.target.value)}
                placeholder="28000"
                className="vs-input vs-mono mt-1"
              />
            </div>
          </div>

          <button type="submit" disabled={busy} className="vs-btn-accent px-5 text-sm">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish Listing to Marketplace
          </button>
        </form>

        {/* Live Listing Preview Card */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[#0b0d12] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="vs-mono inline-flex items-center gap-1.5 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--vs-accent)]" />
                Live Roster Card Preview
              </span>
              <StatusPill tone="neutral">{tierInfo.code}</StatusPill>
            </div>

            <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5">
              <h3 className="m-0 text-base font-semibold text-[var(--vs-fg)]">
                {headline || "Your listing headline"}
              </h3>
              <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--vs-body)]">{bio}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {parsedPreview.specializations.map((spec) => (
                  <span
                    key={spec}
                    className="vs-mono rounded border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-2 py-0.5 text-[0.6875rem]"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              <dl className="vs-hairline-grid m-0 mt-4 grid-cols-3 overflow-hidden rounded-md text-center">
                <div className="vs-hairline-cell p-2">
                  <dt className="vs-mono text-[0.625rem] uppercase text-[var(--vs-muted)]">Hourly</dt>
                  <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold">
                    {parsedPreview.hourlyAtomic && parsedPreview.hourlyAtomic > 0n
                      ? formatUsdcAtomic(parsedPreview.hourlyAtomic)
                      : "—"}
                  </dd>
                </div>
                <div className="vs-hairline-cell p-2">
                  <dt className="vs-mono text-[0.625rem] uppercase text-[var(--vs-muted)]">Daily</dt>
                  <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold">
                    {parsedPreview.dailyAtomic && parsedPreview.dailyAtomic > 0n
                      ? formatUsdcAtomic(parsedPreview.dailyAtomic)
                      : "—"}
                  </dd>
                </div>
                <div className="vs-hairline-cell p-2">
                  <dt className="vs-mono text-[0.625rem] uppercase text-[var(--vs-muted)]">Monthly</dt>
                  <dd className="vs-mono m-0 mt-0.5 text-xs font-semibold">
                    {parsedPreview.monthlyAtomic && parsedPreview.monthlyAtomic > 0n
                      ? formatUsdcAtomic(parsedPreview.monthlyAtomic)
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {myListings.length > 0 && (
            <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5 space-y-3">
              <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-fg)]">
                Your Active Listings ({myListings.length})
              </p>
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md border border-[var(--vs-rule)] bg-[#0b0d12] p-3.5 space-y-2.5"
                >
                  <p className="m-0 text-sm font-semibold text-[var(--vs-fg)]">{item.headline}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleUpdateRateCard(item.id)}
                      className="vs-btn-secondary min-h-8 px-3 text-xs"
                    >
                      Apply Form Rates
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleUnpublish(item.id)}
                      className="vs-btn-secondary min-h-8 px-3 text-xs text-[var(--vs-crimson)]"
                    >
                      Unpublish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

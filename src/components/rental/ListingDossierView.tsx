"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  Plus,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { Arrow, Section, StatusPill } from "@/components/ui/Primitives";
import { protocolsApi, rentalApi } from "@/lib/api";
import {
  type ProtocolRecord,
  RATE_BASES,
  type RateBasis,
  RENTAL_CHAIN_ID,
  type RentalBooking,
  type RentalListing,
  SERVICE_TYPE_META,
  type ServiceType,
  TIER_META,
  computeAcceptanceDeadline,
  computeAgreedPrice,
  computeEndTime,
  formatUsdcAtomic,
  listingRateToPolicyCard,
} from "@/lib/auditorRental";
import { upsertTrackedBooking } from "@/lib/bookingWorkspace";
import { SAMPLE_LISTINGS, isSampleListingId } from "@/lib/sampleListings";

function defaultFutureStartInput(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export function ListingDossierView({ listingId }: { listingId: string }) {
  const router = useRouter();
  const { user, openAuthModal } = useAuthSession();

  const [listing, setListing] = useState<RentalListing | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [protocols, setProtocols] = useState<ProtocolRecord[]>([]);
  const [protocolId, setProtocolId] = useState("");
  const [newProtocolName, setNewProtocolName] = useState("");
  const [newProtocolChain, setNewProtocolChain] = useState("base-sepolia");
  const [showCreateProtocol, setShowCreateProtocol] = useState(false);

  const [selectedServiceType, setSelectedServiceType] = useState<ServiceType>("audit");
  const [selectedRateBasis, setSelectedRateBasis] = useState<RateBasis>("daily");
  const [durationUnits, setDurationUnits] = useState<number>(3);
  const [startTimeInput, setStartTimeInput] = useState<string>(defaultFutureStartInput);

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [createdBooking, setCreatedBooking] = useState<RentalBooking | null>(null);

  useEffect(() => {
    let active = true;
    rentalApi
      .getListing(listingId)
      .then((data) => {
        if (!active) return;
        setListing(data);
        setIsSample(false);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        const sample = SAMPLE_LISTINGS.find((item) => item.id === listingId);
        if (sample) {
          setListing(sample);
          setIsSample(true);
          setError("");
        } else {
          setError(err instanceof Error ? err.message : "Listing not found.");
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId]);

  useEffect(() => {
    if (!user) return;
    protocolsApi
      .list()
      .then((list) => {
        if (Array.isArray(list)) {
          setProtocols(list);
          if (list.length > 0 && !protocolId) {
            setProtocolId(list[0].id);
          }
        }
      })
      .catch(() => {
        // Optional helper list; user can still paste protocol UUID
      });
  }, [user, protocolId]);

  const availableBases = useMemo(() => {
    if (!listing?.rateCard) return [];
    return RATE_BASES.filter((basis) => {
      const val =
        basis === "hourly"
          ? listing.rateCard?.hourlyRateAtomic
          : basis === "daily"
            ? listing.rateCard?.dailyRateAtomic
            : listing.rateCard?.monthlyRateAtomic;
      return val !== null && val !== undefined && BigInt(val) > 0n;
    });
  }, [listing]);

  const serviceType: ServiceType =
    listing && listing.serviceTypes.length > 0 && !listing.serviceTypes.includes(selectedServiceType)
      ? listing.serviceTypes[0]
      : selectedServiceType;

  const rateBasis: RateBasis =
    availableBases.length > 0 && !availableBases.includes(selectedRateBasis)
      ? availableBases[0]
      : selectedRateBasis;

  const pricing = useMemo(() => {
    if (!listing) return null;
    try {
      const card = listingRateToPolicyCard(listing.rateCard);
      const units = Math.max(1, Math.trunc(durationUnits || 1));
      const agreedAtomic = computeAgreedPrice(card, rateBasis, units);
      const start = new Date(startTimeInput);
      const validStart = !Number.isNaN(start.getTime());
      const end = validStart ? computeEndTime(start, rateBasis, units) : null;
      const deadline = end ? computeAcceptanceDeadline(end) : null;
      return { agreedAtomic, units, start, end, deadline, validStart };
    } catch {
      return null;
    }
  }, [listing, rateBasis, durationUnits, startTimeInput]);

  async function handleQuickCreateProtocol(e: React.FormEvent) {
    e.preventDefault();
    if (!newProtocolName.trim()) return;
    setSubmitting(true);
    setActionError("");
    try {
      const created = await protocolsApi.create({
        name: newProtocolName.trim(),
        chain: newProtocolChain,
        status: "active",
      });
      setProtocols((prev) => [created, ...prev]);
      setProtocolId(created.id);
      setNewProtocolName("");
      setShowCreateProtocol(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to register protocol.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!listing || !pricing || !pricing.validStart || !pricing.end) {
      setActionError("Choose a valid future start time and duration.");
      return;
    }

    setSubmitting(true);
    setActionError("");
    try {
      if (isSample || isSampleListingId(listing.id)) {
        const simulated: RentalBooking = {
          id: crypto.randomUUID(),
          listingId: listing.id,
          auditorId: listing.auditorId,
          protocolId: protocolId || "44444444-4444-4444-8444-444444444401",
          protocolUserId: user?.id || "preview-protocol-user",
          serviceType,
          rateBasis,
          durationUnits: pricing.units,
          agreedPriceAtomic: pricing.agreedAtomic.toString(),
          rateCardSnapshot: {
            hourlyAtomic: listing.rateCard?.hourlyRateAtomic ?? null,
            dailyAtomic: listing.rateCard?.dailyRateAtomic ?? null,
            monthlyAtomic: listing.rateCard?.monthlyRateAtomic ?? null,
          },
          startTime: pricing.start.toISOString(),
          endTime: pricing.end.toISOString(),
          acceptanceDeadline: null,
          status: "pending_escrow",
          chainId: RENTAL_CHAIN_ID,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        upsertTrackedBooking({
          booking: simulated,
          listingHeadline: listing.headline,
          protocolName:
            protocols.find((p) => p.id === protocolId)?.name || "Sample Protocol (Preview)",
          escrowStatus: "awaiting",
          lastActionNote: "Simulated slot reservation saved in browser preview workspace.",
        });
        setCreatedBooking(simulated);
        return;
      }

      if (!user) {
        openAuthModal();
        return;
      }
      if (!protocolId.trim()) {
        setActionError("Select or paste a valid Protocol UUID.");
        return;
      }

      const booking = await rentalApi.createBooking({
        listing_id: listing.id,
        protocol_id: protocolId.trim(),
        service_type: serviceType,
        start_time: pricing.start.toISOString(),
        duration_units: pricing.units,
        rate_basis: rateBasis,
      });

      upsertTrackedBooking({
        booking,
        listingHeadline: listing.headline,
        protocolName: protocols.find((p) => p.id === protocolId.trim())?.name,
        escrowStatus: "awaiting",
        lastActionNote: "Booking created on Proof of Audits backend (pending_escrow).",
      });
      setCreatedBooking(booking);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Booking creation failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Section tone="surface">
        <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-[var(--vs-muted)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--vs-accent)]" />
          <span className="vs-mono">Loading auditor dossier…</span>
        </div>
      </Section>
    );
  }

  if (error || !listing) {
    return (
      <Section tone="surface">
        <div className="mx-auto max-w-2xl rounded-[var(--vs-radius-lg)] border border-[var(--vs-crimson-border)] bg-[var(--vs-surface)] p-8">
          <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--vs-crimson)]">
            Listing Unavailable
          </p>
          <h1 className="vs-display m-0 mt-2 text-2xl text-[var(--vs-fg)]">
            Could not load this auditor listing.
          </h1>
          <p className="m-0 mt-2 text-sm text-[var(--vs-body)]">{error}</p>
          <div className="mt-6">
            <Link href="/listings" className="vs-btn-secondary px-4 text-sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Roster
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  const tierInfo = TIER_META[listing.tierSnapshot] ?? TIER_META[4];

  return (
    <Section tone="white" rules={false} className="py-10 sm:py-14">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/listings"
            className="vs-mono inline-flex items-center gap-1.5 text-xs font-medium text-[var(--vs-muted)] no-underline hover:text-[var(--vs-fg)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO AUDITOR ROSTER
          </Link>
          {isSample && (
            <StatusPill tone="amber">
              <Eye className="h-3 w-3" />
              Sample Preview Listing
            </StatusPill>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Dossier */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-6 sm:p-8 shadow-[var(--vs-shadow-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vs-rule)] pb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="vs-mono inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--vs-rule-strong)] bg-[var(--vs-surface-2)] text-xs font-semibold text-[var(--vs-fg)]"
                  >
                    {listing.headline
                      .replace(/[^a-zA-Z0-9\s]/g, " ")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0] ?? "")
                      .join("")
                      .toUpperCase() || "VS"}
                  </span>
                  <StatusPill tone={listing.tierSnapshot === 1 ? "accent" : "neutral"}>
                    {tierInfo.name} · {listing.scoreSnapshot} pts
                  </StatusPill>
                  <StatusPill tone="emerald">{listing.status}</StatusPill>
                </div>
                {listing.ratingCount > 0 ? (
                  <span className="vs-mono inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vs-fg)]">
                    <Star className="h-4 w-4 fill-[var(--vs-amber)] text-[var(--vs-amber)]" />
                    {listing.aggregateRating.toFixed(2)} ({listing.ratingCount} completed reviews)
                  </span>
                ) : (
                  <span className="vs-mono text-xs text-[var(--vs-muted)]">No completed ratings yet</span>
                )}
              </div>

              <h1 className="vs-display m-0 mt-5 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] text-[var(--vs-fg)]">
                {listing.headline}
              </h1>
              <p className="m-0 mt-4 text-base leading-[1.65] text-[var(--vs-body)]">{listing.bio}</p>

              <div className="mt-6">
                <p className="vs-mono m-0 mb-2 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                  Focus Specializations
                </p>
                <div className="flex flex-wrap gap-2">
                  {listing.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="vs-mono rounded-md border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-2.5 py-1 text-xs text-[var(--vs-fg)]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="vs-mono m-0 mb-2 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                  Published Service Types
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {listing.serviceTypes.map((st) => (
                    <div
                      key={st}
                      className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface)] p-3.5"
                    >
                      <p className="m-0 text-sm font-semibold text-[var(--vs-fg)]">
                        {SERVICE_TYPE_META[st]?.label ?? st}
                      </p>
                      <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--vs-body)]">
                        {SERVICE_TYPE_META[st]?.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Rate Card & Snapshot Rules */}
            <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vs-fg)]">
                  Current Rate Card (USDC · Base Sepolia 84532)
                </p>
                <span className="vs-mono text-[0.6875rem] text-[var(--vs-muted)]">
                  Listing ID: {listing.id.slice(0, 8)}…
                </span>
              </div>

              <dl className="vs-hairline-grid m-0 mt-4 grid-cols-1 overflow-hidden rounded-md sm:grid-cols-3">
                <div className="vs-hairline-cell p-4">
                  <dt className="vs-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Hourly
                  </dt>
                  <dd className="vs-mono m-0 mt-1 text-lg font-semibold text-[var(--vs-fg)]">
                    {formatUsdcAtomic(listing.rateCard?.hourlyRateAtomic)}
                  </dd>
                </div>
                <div className="vs-hairline-cell p-4">
                  <dt className="vs-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Daily (24h)
                  </dt>
                  <dd className="vs-mono m-0 mt-1 text-lg font-semibold text-[var(--vs-fg)]">
                    {formatUsdcAtomic(listing.rateCard?.dailyRateAtomic)}
                  </dd>
                </div>
                <div className="vs-hairline-cell p-4">
                  <dt className="vs-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--vs-muted)]">
                    Monthly
                  </dt>
                  <dd className="vs-mono m-0 mt-1 text-lg font-semibold text-[var(--vs-fg)]">
                    {formatUsdcAtomic(listing.rateCard?.monthlyRateAtomic)}
                  </dd>
                </div>
              </dl>

              <p className="m-0 mt-4 text-xs leading-relaxed text-[var(--vs-body)]">
                Rate cards are snapshotted into <code className="vs-mono">rate_card_snapshot</code>{" "}
                at booking creation. Future auditor rate updates never mutate locked escrow prices.
              </p>
            </div>
          </div>

          {/* Right: Sticky Booking Checkout */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-6 shadow-[var(--vs-shadow-subtle)]">
              <div className="flex items-center justify-between border-b border-[var(--vs-rule)] pb-3.5">
                <div>
                  <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
                    Slot Checkout
                  </p>
                  <h2 className="m-0 mt-0.5 text-lg font-semibold text-[var(--vs-fg)]">
                    Reserve &amp; Lock Escrow Slot
                  </h2>
                </div>
                <Lock className="h-4 w-4 text-[var(--vs-accent)]" />
              </div>

              {createdBooking ? (
                <div className="mt-5 space-y-4">
                  <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--vs-emerald)]">
                      <CheckCircle2 className="h-4 w-4" />
                      Slot Reserved (`{createdBooking.status}`)
                    </div>
                    <p className="m-0 mt-1.5 text-xs text-[var(--vs-body)]">
                      Booking ID: <code className="vs-mono">{createdBooking.id}</code>
                    </p>
                    <p className="vs-mono m-0 mt-1 text-xs font-semibold text-[var(--vs-fg)]">
                      Agreed Escrow: {formatUsdcAtomic(createdBooking.agreedPriceAtomic)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => router.push("/bookings")}
                      className="vs-btn-accent flex-1 text-xs"
                    >
                      Fund Escrow in Bookings Workspace
                      <Arrow size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatedBooking(null)}
                      className="vs-btn-secondary px-3 text-xs"
                    >
                      New Slot
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={(e) => void handleCreateBooking(e)} className="mt-5 space-y-4">
                  {/* Protocol selector */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="book-protocol" className="vs-mono text-xs text-[var(--vs-muted)]">
                        Protocol ID (UUID)
                      </label>
                      {user && (
                        <button
                          type="button"
                          onClick={() => setShowCreateProtocol((prev) => !prev)}
                          className="vs-link vs-mono inline-flex items-center gap-1 bg-transparent border-0 text-[0.6875rem] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          Register protocol
                        </button>
                      )}
                    </div>

                    {protocols.length > 0 ? (
                      <select
                        id="book-protocol"
                        value={protocolId}
                        onChange={(e) => setProtocolId(e.target.value)}
                        className="vs-input vs-mono mt-1 text-xs"
                      >
                        {protocols.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.chain})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="book-protocol"
                        type="text"
                        value={protocolId}
                        onChange={(e) => setProtocolId(e.target.value)}
                        placeholder={
                          isSample
                            ? "Optional in preview mode (auto-filled)"
                            : "Paste your Proof of Audits protocol UUID"
                        }
                        className="vs-input vs-mono mt-1 text-xs"
                      />
                    )}
                  </div>

                  {showCreateProtocol && (
                    <div className="rounded-md border border-[var(--vs-rule)] bg-[var(--vs-surface-2)] p-3 space-y-2.5">
                      <p className="vs-mono m-0 text-[0.6875rem] font-semibold uppercase text-[var(--vs-fg)]">
                        Quick Register Protocol (`POST /api/protocols`)
                      </p>
                      <input
                        type="text"
                        value={newProtocolName}
                        onChange={(e) => setNewProtocolName(e.target.value)}
                        placeholder="Protocol name (e.g. Acme Swap V3)"
                        className="vs-input text-xs"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newProtocolChain}
                          onChange={(e) => setNewProtocolChain(e.target.value)}
                          placeholder="base-sepolia"
                          className="vs-input vs-mono text-xs"
                        />
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={(e) => void handleQuickCreateProtocol(e)}
                          className="vs-btn px-3 text-xs shrink-0"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Service Type */}
                  <div>
                    <label htmlFor="book-service" className="vs-mono block text-xs text-[var(--vs-muted)]">
                      Service type
                    </label>
                    <select
                      id="book-service"
                      value={serviceType}
                      onChange={(e) => setSelectedServiceType(e.target.value as ServiceType)}
                      className="vs-input mt-1 text-sm"
                    >
                      {listing.serviceTypes.map((st) => (
                        <option key={st} value={st}>
                          {SERVICE_TYPE_META[st]?.label ?? st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Rate Basis & Duration */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="vs-mono block text-xs text-[var(--vs-muted)]">Rate basis</span>
                      <div className="mt-1 grid grid-cols-3 gap-1">
                        {RATE_BASES.map((basis) => {
                          const enabled = availableBases.includes(basis);
                          const selected = rateBasis === basis;
                          return (
                            <button
                              key={basis}
                              type="button"
                              disabled={!enabled}
                              onClick={() => setSelectedRateBasis(basis)}
                              className={clsx(
                                "vs-focus vs-mono rounded border py-2 text-[0.6875rem] font-medium capitalize transition-colors",
                                !enabled
                                  ? "cursor-not-allowed border-[var(--vs-rule)] bg-[var(--vs-bg)] text-[var(--vs-muted)] opacity-45"
                                  : selected
                                    ? "cursor-pointer border-white/75 bg-[var(--vs-fg)] text-[#08090c] font-semibold"
                                    : "cursor-pointer border-[var(--vs-rule-strong)] bg-[var(--vs-surface-2)] text-[var(--vs-body)] hover:text-[var(--vs-fg)]",
                              )}
                            >
                              {basis}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="book-units" className="vs-mono block text-xs text-[var(--vs-muted)]">
                        Duration ({rateBasis})
                      </label>
                      <input
                        id="book-units"
                        type="number"
                        min={1}
                        max={90}
                        value={durationUnits}
                        onChange={(e) => setDurationUnits(Math.max(1, Number(e.target.value)))}
                        className="vs-input vs-mono mt-1 text-sm"
                      />
                    </div>
                  </div>

                  {/* Start Time */}
                  <div>
                    <label htmlFor="book-start" className="vs-mono block text-xs text-[var(--vs-muted)]">
                      Slot start time (must be in the future)
                    </label>
                    <input
                      id="book-start"
                      type="datetime-local"
                      value={startTimeInput}
                      onChange={(e) => setStartTimeInput(e.target.value)}
                      className="vs-input vs-mono mt-1 text-xs"
                    />
                  </div>

                  {/* Order Summary Ledger */}
                  <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="vs-mono text-xs text-[var(--vs-muted)]">Total escrow</span>
                      <span className="vs-mono text-xl font-semibold text-[var(--vs-fg)]">
                        {pricing ? formatUsdcAtomic(pricing.agreedAtomic) : "—"}
                      </span>
                    </div>
                    {pricing?.end && (
                      <div className="vs-mono mt-2.5 space-y-1 border-t border-[var(--vs-rule)] pt-2.5 text-[0.6875rem] text-[var(--vs-body)]">
                        <div className="flex justify-between">
                          <span>Slot ends (UTC):</span>
                          <span>{pricing.end.toISOString().slice(0, 16).replace("T", " ")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Atomic units:</span>
                          <span>{pricing.agreedAtomic.toString()}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {actionError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] p-3 text-xs text-[var(--vs-crimson)]"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{actionError}</span>
                    </div>
                  )}

                  {!isSample && !user ? (
                    <button
                      type="button"
                      onClick={openAuthModal}
                      className="vs-btn-accent w-full text-sm"
                    >
                      Sign in as Protocol to Book Slot
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting || !pricing}
                      className="vs-btn-accent w-full text-sm"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isSample ? "Simulate Slot Reservation" : "Reserve Slot (Pending Escrow)"}
                      <Arrow size={14} />
                    </button>
                  )}

                  <p className="vs-mono m-0 flex items-center gap-1.5 text-[0.6875rem] text-[var(--vs-muted)]">
                    <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                    Non-overlap lock activates once escrow is funded on Base Sepolia (84532).
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

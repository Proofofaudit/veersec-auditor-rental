"use client";

import clsx from "clsx";
import { JsonRpcProvider } from "ethers";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  ShieldAlert,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { StatusPill } from "@/components/ui/Primitives";
import { rentalApi } from "@/lib/api";
import {
  BOOKING_STAGE_LABELS,
  type BookingStatus,
  RENTAL_CHAIN_ID,
  type RentalBooking,
  SERVICE_TYPE_META,
  computeAcceptanceDeadline,
  formatUsdcAtomic,
} from "@/lib/auditorRental";
import {
  type TrackedBooking,
  loadTrackedBookings,
  patchTrackedBookingStatus,
  removeTrackedBooking,
  upsertTrackedBooking,
} from "@/lib/bookingWorkspace";

const STATUS_TONE: Record<BookingStatus, "neutral" | "accent" | "emerald" | "amber" | "crimson"> = {
  pending_escrow: "amber",
  escrow_funded: "accent",
  delivered: "accent",
  completed: "emerald",
  cancelled: "neutral",
  disputed: "crimson",
  admin_review: "amber",
  refunded: "neutral",
};

const CORE_RAIL: BookingStatus[] = ["pending_escrow", "escrow_funded", "delivered", "completed"];

function makeDemoBookings(): TrackedBooking[] {
  const now = Date.now();
  const baseRate = {
    hourlyAtomic: "250000000",
    dailyAtomic: "1800000000",
    monthlyAtomic: "34000000000",
  };
  return [
    {
      booking: {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01",
        listingId: "11111111-1111-4111-8111-111111111101",
        auditorId: "22222222-2222-4222-8222-222222222201",
        protocolId: "44444444-4444-4444-8444-444444444401",
        protocolUserId: "preview-protocol",
        serviceType: "audit",
        rateBasis: "daily",
        durationUnits: 5,
        agreedPriceAtomic: "9000000000",
        rateCardSnapshot: baseRate,
        startTime: new Date(now + 2 * 86400_000).toISOString(),
        endTime: new Date(now + 7 * 86400_000).toISOString(),
        acceptanceDeadline: null,
        status: "pending_escrow",
        chainId: RENTAL_CHAIN_ID,
        createdAt: new Date(now - 3600_000).toISOString(),
        updatedAt: new Date(now - 3600_000).toISOString(),
      },
      listingHeadline: "Lead Invariant Architect & EVM Precision Hunter",
      protocolName: "Sample Vault Protocol",
      escrowStatus: "awaiting",
      lastActionNote: "Sample preview booking ready for Fund Escrow.",
      updatedLocalAt: new Date(now).toISOString(),
    },
    {
      booking: {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02",
        listingId: "11111111-1111-4111-8111-111111111102",
        auditorId: "22222222-2222-4222-8222-222222222202",
        protocolId: "44444444-4444-4444-8444-444444444401",
        protocolUserId: "preview-protocol",
        serviceType: "code_review",
        rateBasis: "hourly",
        durationUnits: 8,
        agreedPriceAtomic: "1680000000",
        rateCardSnapshot: baseRate,
        startTime: new Date(now - 2 * 86400_000).toISOString(),
        endTime: new Date(now - 86400_000).toISOString(),
        acceptanceDeadline: new Date(now + 6 * 86400_000).toISOString(),
        status: "delivered",
        chainId: RENTAL_CHAIN_ID,
        createdAt: new Date(now - 3 * 86400_000).toISOString(),
        updatedAt: new Date(now - 12 * 3600_000).toISOString(),
      },
      listingHeadline: "DeFi Oracle, Liquidation & Bridge Exit Reviewer",
      protocolName: "Sample Bridge V2",
      escrowStatus: "held",
      deliveryTxHash: "0x" + "ab".repeat(32),
      lastActionNote: "Sample delivery awaiting 7-day acceptance or dispute.",
      updatedLocalAt: new Date(now).toISOString(),
    },
  ];
}

export function BookingsWorkspace() {
  const { user, openAuthModal } = useAuthSession();
  const [entries, setEntries] = useState<TrackedBooking[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"" | BookingStatus>("");
  const [lookupId, setLookupId] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState("");

  // Form states for active booking actions
  const [escrowTxHash, setEscrowTxHash] = useState("");
  const [escrowContract, setEscrowContract] = useState("");
  const [escrowSender, setEscrowSender] = useState("");
  const [escrowLogIndex, setEscrowLogIndex] = useState("0");
  const [escrowBlockNumber, setEscrowBlockNumber] = useState("");
  const [escrowBlockHash, setEscrowBlockHash] = useState("");
  const [escrowAmountInput, setEscrowAmountInput] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [deliveryTxHash, setDeliveryTxHash] = useState("");
  const [artifactLinks, setArtifactLinks] = useState("");
  const [disputeReason, setDisputeReason] = useState("");
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingReview, setRatingReview] = useState("");
  const [resolveDecision, setResolveDecision] = useState<"release" | "refund">("release");
  const [resolveRecipient, setResolveRecipient] = useState("");
  const [resolveReason, setResolveReason] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const loaded = loadTrackedBookings();
      setEntries(loaded);
      if (loaded.length > 0) {
        setSelectedId(loaded[0].booking.id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredEntries = useMemo(() => {
    if (!statusFilter) return entries;
    return entries.filter((item) => item.booking.status === statusFilter);
  }, [entries, statusFilter]);

  const activeEntry = useMemo(
    () => entries.find((item) => item.booking.id === selectedId) ?? filteredEntries[0] ?? null,
    [entries, filteredEntries, selectedId],
  );

  const escrowAmountAtomic =
    escrowAmountInput ?? activeEntry?.booking.agreedPriceAtomic ?? "";

  const isPreviewEntry = (entry: TrackedBooking) =>
    entry.booking.id.startsWith("aaaaaaaa-") || entry.booking.protocolUserId === "preview-protocol";

  function handleLoadDemoSet() {
    const demos = makeDemoBookings();
    let updated = entries;
    for (const demo of demos) {
      updated = upsertTrackedBooking(demo);
    }
    setEntries(updated);
    setSelectedId(demos[0].booking.id);
    setFeedback({
      kind: "ok",
      text: "Loaded 2 sample preview bookings into local workspace storage.",
    });
  }

  function handleAddBookingById(e: React.FormEvent) {
    e.preventDefault();
    const id = lookupId.trim();
    if (!/^[0-9a-fA-F-]{36}$/.test(id)) {
      setFeedback({ kind: "err", text: "Enter a valid booking UUID (36 characters)." });
      return;
    }
    const stub: RentalBooking = {
      id,
      listingId: "00000000-0000-0000-0000-000000000000",
      auditorId: "00000000-0000-0000-0000-000000000000",
      protocolId: "00000000-0000-0000-0000-000000000000",
      protocolUserId: user?.id ?? "external",
      serviceType: "audit",
      rateBasis: "daily",
      durationUnits: 1,
      agreedPriceAtomic: "0",
      rateCardSnapshot: {},
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      acceptanceDeadline: null,
      status: "pending_escrow",
      chainId: RENTAL_CHAIN_ID,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const next = upsertTrackedBooking({
      booking: stub,
      listingHeadline: `Tracked Booking ${id.slice(0, 8)}…`,
      lastActionNote: "Added manually by UUID for lifecycle action dispatch.",
    });
    setEntries(next);
    setSelectedId(id);
    setLookupId("");
  }

  async function inspectBaseSepoliaTx() {
    if (!/^0x[0-9a-fA-F]{64}$/.test(escrowTxHash.trim())) {
      setFeedback({ kind: "err", text: "Enter a valid 66-character 0x transaction hash first." });
      return;
    }
    setBusyAction("inspect");
    setFeedback(null);
    try {
      const rpcUrl = process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC || "https://sepolia.base.org";
      const provider = new JsonRpcProvider(rpcUrl, RENTAL_CHAIN_ID);
      const receipt = await provider.getTransactionReceipt(escrowTxHash.trim());
      if (!receipt) {
        throw new Error("Transaction receipt not found yet on Base Sepolia.");
      }
      setEscrowBlockNumber(String(receipt.blockNumber));
      setEscrowBlockHash(receipt.blockHash);
      setEscrowSender(receipt.from);
      if (receipt.logs.length > 0) {
        setEscrowLogIndex(String(receipt.logs[0].index ?? 0));
        if (!escrowContract) {
          setEscrowContract(receipt.logs[0].address);
        }
      } else if (receipt.to && !escrowContract) {
        setEscrowContract(receipt.to);
      }
      setFeedback({
        kind: "ok",
        text: `Populated receipt fields from Base Sepolia block #${receipt.blockNumber}.`,
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Failed to inspect Base Sepolia receipt.",
      });
    } finally {
      setBusyAction("");
    }
  }

  async function runBookingAction(label: string, fn: () => Promise<void>) {
    setBusyAction(label);
    setFeedback(null);
    try {
      await fn();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Action failed.",
      });
    } finally {
      setBusyAction("");
    }
  }

  function exportBookingsJson() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `veersec-rental-bookings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vs-rule)] pb-5">
        <div>
          <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--vs-muted)]">
            Tracked Engagements ({entries.length})
          </p>
          <p className="m-0 mt-1 text-sm text-[var(--vs-body)]">
            Chain-verified Base Sepolia escrow funding, delivery proof submission, 7-day acceptance or dispute, and rating.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadDemoSet}
            className="vs-btn-secondary px-3.5 text-xs"
          >
            Load Preview Bookings
          </button>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={exportBookingsJson}
              className="vs-btn-secondary px-3.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          )}
        </div>
      </div>

      {/* Toolbar: Load by UUID + Status Filter + Escalate Stale (Admin) */}
      <div className="grid gap-4 rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-4 lg:grid-cols-12">
        <form onSubmit={handleAddBookingById} className="flex gap-2 lg:col-span-5">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--vs-muted)]"
            />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Track existing booking UUID…"
              aria-label="Track existing booking UUID"
              className="vs-input vs-mono pl-8 text-xs"
            />
          </div>
          <button type="submit" className="vs-btn-secondary px-3 text-xs shrink-0">
            <Plus className="h-3.5 w-3.5" />
            Track
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 lg:col-span-5">
          <select
            aria-label="Filter tracked bookings by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "" | BookingStatus)}
            className="vs-input vs-mono text-xs sm:w-52"
          >
            <option value="">All statuses ({entries.length})</option>
            {(Object.keys(BOOKING_STAGE_LABELS) as BookingStatus[]).map((st) => (
              <option key={st} value={st}>
                {BOOKING_STAGE_LABELS[st]}
              </option>
            ))}
          </select>

          {user?.role === "ADMIN" && (
            <button
              type="button"
              disabled={busyAction === "escalate"}
              onClick={() =>
                void runBookingAction("escalate", async () => {
                  const res = await rentalApi.escalateStale();
                  setFeedback({
                    kind: "ok",
                    text: `Escalated ${res.escalatedCount} stale delivery booking(s) to admin_review.`,
                  });
                })
              }
              className="vs-btn-secondary px-3 text-xs"
            >
              Escalate Stale Deliveries
            </button>
          )}
        </div>

        <div className="flex items-center justify-end lg:col-span-2">
          {!user ? (
            <button type="button" onClick={openAuthModal} className="vs-btn-accent w-full text-xs">
              Connect Session
            </button>
          ) : (
            <StatusPill tone="accent">{user.role} ACTIVE</StatusPill>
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

      {filteredEntries.length === 0 ? (
        <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-8 shadow-[var(--vs-shadow-subtle)]">
          <p className="vs-mono m-0 text-xs uppercase tracking-[0.12em] text-[var(--vs-muted)]">
            Empty Booking Ledger
          </p>
          <h3 className="m-0 mt-2 text-lg font-semibold text-[var(--vs-fg)]">
            No bookings tracked in this browser yet.
          </h3>
          <p className="m-0 mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--vs-body)]">
            Reserve a slot from any auditor dossier, paste an existing booking UUID above, or load
            the sample preview bookings to inspect every escrow transition.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/listings" className="vs-btn px-4 text-xs">
              Browse Auditor Roster
            </Link>
            <button
              type="button"
              onClick={handleLoadDemoSet}
              className="vs-btn-secondary px-4 text-xs"
            >
              Load Preview Bookings
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Tracked Booking List */}
          <div className="space-y-3 lg:col-span-4">
            {filteredEntries.map((entry) => {
              const selected = activeEntry?.booking.id === entry.booking.id;
              return (
                <button
                  key={entry.booking.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(entry.booking.id);
                    setEscrowAmountInput(null);
                  }}
                  className={clsx(
                    "vs-focus w-full cursor-pointer rounded-[var(--vs-radius-md)] border p-4 text-left transition-colors",
                    selected
                      ? "border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] shadow-sm"
                      : "border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] hover:bg-[var(--vs-surface-2)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill tone={STATUS_TONE[entry.booking.status]}>
                      {entry.booking.status}
                    </StatusPill>
                    <span className="vs-mono text-xs font-semibold text-[var(--vs-fg)]">
                      {formatUsdcAtomic(entry.booking.agreedPriceAtomic)}
                    </span>
                  </div>
                  <p className="m-0 mt-2.5 text-sm font-semibold text-[var(--vs-fg)]">
                    {entry.listingHeadline || "Auditor Booking"}
                  </p>
                  <p className="vs-mono m-0 mt-1 text-[0.6875rem] text-[var(--vs-muted)]">
                    {SERVICE_TYPE_META[entry.booking.serviceType]?.shortLabel} ·{" "}
                    {entry.booking.durationUnits} {entry.booking.rateBasis} ·{" "}
                    {entry.booking.id.slice(0, 8)}…
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Active Booking Lifecycle Detail */}
          {activeEntry && (
            <div className="space-y-6 lg:col-span-8">
              <div className="rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-6 shadow-[var(--vs-shadow-subtle)]">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--vs-rule)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={STATUS_TONE[activeEntry.booking.status]}>
                        {activeEntry.booking.status}
                      </StatusPill>
                      {isPreviewEntry(activeEntry) && (
                        <StatusPill tone="amber">Local Preview Booking</StatusPill>
                      )}
                    </div>
                    <h3 className="m-0 mt-2.5 text-lg font-semibold text-[var(--vs-fg)]">
                      {activeEntry.listingHeadline || "Auditor Rental Engagement"}
                    </h3>
                    <p className="vs-mono m-0 mt-1 text-xs text-[var(--vs-muted)]">
                      Booking: {activeEntry.booking.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const next = removeTrackedBooking(activeEntry.booking.id);
                      setEntries(next);
                      setSelectedId(next[0]?.booking.id ?? null);
                    }}
                    aria-label="Remove booking from local list"
                    className="vs-btn-secondary min-h-8 px-2.5 text-xs text-[var(--vs-muted)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Progress Rail */}
                <div className="mt-5">
                  <p className="vs-mono m-0 mb-2 text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
                    Escrow State Machine
                  </p>
                  <ol className="vs-hairline-grid m-0 grid-cols-2 list-none overflow-hidden rounded-md p-0 sm:grid-cols-4">
                    {CORE_RAIL.map((st, idx) => {
                      const activeIdx = CORE_RAIL.indexOf(activeEntry.booking.status);
                      const reached = activeIdx >= idx;
                      const current = activeEntry.booking.status === st;
                      return (
                        <li
                          key={st}
                          className={clsx(
                            "px-3 py-2.5",
                            current
                              ? "bg-[var(--vs-ice-soft)] text-[var(--vs-ice)]"
                              : reached
                                ? "bg-[var(--vs-emerald-soft)] text-[var(--vs-emerald)]"
                                : "bg-[#0b0d12] text-[var(--vs-muted)]",
                          )}
                        >
                          <span className="vs-mono block text-[0.625rem]">0{idx + 1}</span>
                          <span className="vs-mono text-xs font-semibold">{st}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Key Metrics */}
                <dl className="vs-hairline-grid m-0 mt-5 grid-cols-1 overflow-hidden rounded-md sm:grid-cols-3">
                  <div className="vs-hairline-cell p-3.5">
                    <dt className="vs-mono text-[0.6875rem] uppercase text-[var(--vs-muted)]">
                      Agreed Escrow
                    </dt>
                    <dd className="vs-mono m-0 mt-1 text-base font-semibold text-[var(--vs-fg)]">
                      {formatUsdcAtomic(activeEntry.booking.agreedPriceAtomic)}
                    </dd>
                  </div>
                  <div className="vs-hairline-cell p-3.5">
                    <dt className="vs-mono text-[0.6875rem] uppercase text-[var(--vs-muted)]">
                      Window (UTC)
                    </dt>
                    <dd className="vs-mono m-0 mt-1 text-xs font-medium text-[var(--vs-fg)]">
                      {activeEntry.booking.startTime.slice(0, 10)} →{" "}
                      {activeEntry.booking.endTime.slice(0, 10)}
                    </dd>
                  </div>
                  <div className="vs-hairline-cell p-3.5">
                    <dt className="vs-mono text-[0.6875rem] uppercase text-[var(--vs-muted)]">
                      Chain / Escrow
                    </dt>
                    <dd className="vs-mono m-0 mt-1 text-xs font-medium text-[var(--vs-fg)]">
                      84532 · {activeEntry.escrowStatus || "awaiting"}
                    </dd>
                  </div>
                </dl>

                {activeEntry.lastActionNote && (
                  <p className="vs-mono m-0 mt-4 rounded-md border border-[var(--vs-rule)] bg-[var(--vs-surface)] px-3 py-2 text-xs text-[var(--vs-body)]">
                    Last local update: {activeEntry.lastActionNote}
                  </p>
                )}

                {/* Action Panels Based on Status */}
                <div className="mt-6 space-y-5 border-t border-[var(--vs-rule)] pt-5">
                  {/* 1. Fund Escrow (pending_escrow) */}
                  {activeEntry.booking.status === "pending_escrow" && (
                    <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-fg)]">
                            Protocol Action · Fund Booking Escrow
                          </p>
                          <p className="m-0 mt-0.5 text-xs text-[var(--vs-body)]">
                            Verify a Base Sepolia (84532) transaction meeting at least{" "}
                            <code className="vs-mono">
                              {formatUsdcAtomic(activeEntry.booking.agreedPriceAtomic)}
                            </code>
                            .
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyAction === "inspect"}
                          onClick={() => void inspectBaseSepoliaTx()}
                          className="vs-btn-secondary min-h-8 px-3 text-xs"
                        >
                          {busyAction === "inspect" ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5" />
                          )}
                          Fetch Base Sepolia Receipt
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Tx Hash (0x...)
                          </label>
                          <input
                            type="text"
                            value={escrowTxHash}
                            onChange={(e) => setEscrowTxHash(e.target.value)}
                            placeholder="0x..."
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Amount (atomic USDC)
                          </label>
                          <input
                            type="text"
                            value={escrowAmountAtomic}
                            onChange={(e) => setEscrowAmountInput(e.target.value)}
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Escrow Contract Address
                          </label>
                          <input
                            type="text"
                            value={escrowContract}
                            onChange={(e) => setEscrowContract(e.target.value)}
                            placeholder="0x..."
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Sender Wallet Address
                          </label>
                          <input
                            type="text"
                            value={escrowSender}
                            onChange={(e) => setEscrowSender(e.target.value)}
                            placeholder="0x..."
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Block Number &amp; Log Index
                          </label>
                          <div className="mt-1 grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              value={escrowBlockNumber}
                              onChange={(e) => setEscrowBlockNumber(e.target.value)}
                              placeholder="Block #"
                              className="vs-input vs-mono text-xs"
                            />
                            <input
                              type="number"
                              value={escrowLogIndex}
                              onChange={(e) => setEscrowLogIndex(e.target.value)}
                              placeholder="Log index"
                              className="vs-input vs-mono text-xs"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Block Hash
                          </label>
                          <input
                            type="text"
                            value={escrowBlockHash}
                            onChange={(e) => setEscrowBlockHash(e.target.value)}
                            placeholder="0x..."
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={busyAction === "fund"}
                        onClick={() =>
                          void runBookingAction("fund", async () => {
                            if (isPreviewEntry(activeEntry)) {
                              const next = patchTrackedBookingStatus(
                                activeEntry.booking.id,
                                "escrow_funded",
                                {
                                  escrowStatus: "held",
                                  escrowTxHash: escrowTxHash || "0x" + "11".repeat(32),
                                  lastActionNote: "Simulated escrow funded -> status: escrow_funded",
                                },
                              );
                              setEntries(next);
                              setFeedback({
                                kind: "ok",
                                text: "Preview booking moved to escrow_funded.",
                              });
                              return;
                            }
                            const res = await rentalApi.fundEscrow(activeEntry.booking.id, {
                              amount_atomic: escrowAmountAtomic,
                              tx_hash: escrowTxHash.trim(),
                              log_index: Number(escrowLogIndex || 0),
                              block_number: Number(escrowBlockNumber || 0),
                              block_hash: escrowBlockHash.trim(),
                              contract_address: escrowContract.trim(),
                              sender_address: escrowSender.trim(),
                              idempotency_key: `fund:${activeEntry.booking.id}:${escrowTxHash.trim()}`,
                            });
                            const next = patchTrackedBookingStatus(
                              activeEntry.booking.id,
                              "escrow_funded",
                              {
                                escrowStatus: res.status,
                                escrowTxHash: escrowTxHash.trim(),
                                lastActionNote: `Escrow held (${res.escrowId})`,
                              },
                            );
                            setEntries(next);
                            setFeedback({ kind: "ok", text: "Escrow verified and held." });
                          })
                        }
                        className="vs-btn-accent px-4 text-xs"
                      >
                        {busyAction === "fund" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Confirm Escrow Funding
                      </button>
                    </div>
                  )}

                  {/* 2. Auditor Delivery (escrow_funded) */}
                  {activeEntry.booking.status === "escrow_funded" && (
                    <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5 space-y-3">
                      <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-fg)]">
                        Researcher Action · Submit Delivery Proof
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Delivery Proof / Commit Tx Hash
                          </label>
                          <input
                            type="text"
                            value={deliveryTxHash}
                            onChange={(e) => setDeliveryTxHash(e.target.value)}
                            placeholder="0x... (66-char hash)"
                            className="vs-input vs-mono mt-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="vs-mono block text-[0.6875rem] text-[var(--vs-muted)]">
                            Artifact URLs / Refs (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={artifactLinks}
                            onChange={(e) => setArtifactLinks(e.target.value)}
                            placeholder="https://github.com/.../pull/12, ipfs://..."
                            className="vs-input mt-1 text-xs"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyAction === "deliver"}
                        onClick={() =>
                          void runBookingAction("deliver", async () => {
                            const refs = artifactLinks
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                            const tx = deliveryTxHash.trim() || "0x" + "cd".repeat(32);
                            if (isPreviewEntry(activeEntry)) {
                              const deadline = computeAcceptanceDeadline(new Date()).toISOString();
                              const next = patchTrackedBookingStatus(
                                activeEntry.booking.id,
                                "delivered",
                                {
                                  deliveryTxHash: tx,
                                  lastActionNote: `Simulated delivery submitted; 7-day acceptance ends ${deadline.slice(0, 10)}`,
                                },
                              );
                              setEntries(next);
                              setFeedback({ kind: "ok", text: "Preview booking moved to delivered." });
                              return;
                            }
                            const res = await rentalApi.submitDelivery(activeEntry.booking.id, {
                              delivery_tx_hash: tx,
                              artifact_refs: refs,
                            });
                            const next = patchTrackedBookingStatus(
                              activeEntry.booking.id,
                              "delivered",
                              {
                                deliveryId: res.deliveryId,
                                deliveryTxHash: tx,
                                lastActionNote: `Delivered (${res.deliveryId})`,
                              },
                            );
                            setEntries(next);
                            setFeedback({ kind: "ok", text: "Delivery proof submitted." });
                          })
                        }
                        className="vs-btn px-4 text-xs"
                      >
                        Submit Delivery &amp; Start 7-Day Window
                      </button>
                    </div>
                  )}

                  {/* 3. Protocol Accept or Dispute (delivered) */}
                  {activeEntry.booking.status === "delivered" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] p-5 space-y-3">
                        <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-emerald)]">
                          Protocol · Accept Delivery
                        </p>
                        <p className="m-0 text-xs text-[var(--vs-body)]">
                          Releases held USDC escrow to the auditor, triggers EAS attestation, and
                          unlocks 1–5 star rating.
                        </p>
                        <button
                          type="button"
                          disabled={busyAction === "accept"}
                          onClick={() =>
                            void runBookingAction("accept", async () => {
                              if (!isPreviewEntry(activeEntry)) {
                                await rentalApi.acceptDelivery(activeEntry.booking.id);
                              }
                              const next = patchTrackedBookingStatus(
                                activeEntry.booking.id,
                                "completed",
                                {
                                  escrowStatus: "released",
                                  lastActionNote: "Delivery accepted; escrow released.",
                                },
                              );
                              setEntries(next);
                              setFeedback({
                                kind: "ok",
                                text: "Delivery accepted. Booking marked completed.",
                              });
                            })
                          }
                          className="vs-btn w-full text-xs"
                        >
                          Accept Delivery &amp; Release Escrow
                        </button>
                      </div>

                      <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] p-5 space-y-3">
                        <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-crimson)]">
                          Protocol · Dispute Delivery
                        </p>
                        <input
                          type="text"
                          value={disputeReason}
                          onChange={(e) => setDisputeReason(e.target.value)}
                          placeholder="State scope gap or non-delivery reason…"
                          className="vs-input text-xs"
                        />
                        <button
                          type="button"
                          disabled={busyAction === "dispute"}
                          onClick={() =>
                            void runBookingAction("dispute", async () => {
                              const reason = disputeReason.trim() || "Delivery quality dispute";
                              if (!isPreviewEntry(activeEntry)) {
                                await rentalApi.disputeBooking(activeEntry.booking.id, reason);
                              }
                              const next = patchTrackedBookingStatus(
                                activeEntry.booking.id,
                                "disputed",
                                {
                                  lastActionNote: `Disputed: ${reason}`,
                                },
                              );
                              setEntries(next);
                              setFeedback({
                                kind: "ok",
                                text: "Escrow frozen and routed to admin adjudication.",
                              });
                            })
                          }
                          className="vs-btn-secondary w-full border-[var(--vs-crimson-border)] text-xs text-[var(--vs-crimson)]"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Freeze Escrow &amp; Dispute
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 4. Rating (completed) */}
                  {activeEntry.booking.status === "completed" && !activeEntry.ratingStars && (
                    <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] p-5 space-y-3">
                      <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-fg)]">
                        Protocol · Rate This Engagement
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingStars(star)}
                            className={clsx(
                              "vs-mono inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs cursor-pointer",
                              ratingStars >= star
                                ? "border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] text-[var(--vs-amber)]"
                                : "border-[var(--vs-rule-strong)] bg-[var(--vs-bg)] text-[var(--vs-muted)]",
                            )}
                          >
                            <Star className="h-3 w-3 fill-current" />
                            {star}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={ratingReview}
                        onChange={(e) => setRatingReview(e.target.value)}
                        placeholder="Optional review of turnaround, communication, and verification depth…"
                        className="vs-input text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyAction === "rating"}
                        onClick={() =>
                          void runBookingAction("rating", async () => {
                            if (!isPreviewEntry(activeEntry)) {
                              await rentalApi.submitRating(activeEntry.booking.id, {
                                stars: ratingStars,
                                review: ratingReview.trim() || undefined,
                              });
                            }
                            const next = patchTrackedBookingStatus(
                              activeEntry.booking.id,
                              "completed",
                              {
                                ratingStars,
                                ratingReview: ratingReview.trim() || undefined,
                                lastActionNote: `Submitted ${ratingStars}/5 star rating.`,
                              },
                            );
                            setEntries(next);
                            setFeedback({ kind: "ok", text: "Rating recorded on listing." });
                          })
                        }
                        className="vs-btn-accent px-4 text-xs"
                      >
                        Submit {ratingStars}-Star Rating
                      </button>
                    </div>
                  )}

                  {/* 5. Cancel (pending_escrow or escrow_funded) */}
                  {(activeEntry.booking.status === "pending_escrow" ||
                    activeEntry.booking.status === "escrow_funded") && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-[var(--vs-rule)] pt-4">
                      <input
                        type="text"
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="Cancellation reason (min 3 chars)…"
                        className="vs-input flex-1 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyAction === "cancel"}
                        onClick={() =>
                          void runBookingAction("cancel", async () => {
                            const reason = cancelReason.trim() || "Mutual schedule cancellation";
                            if (!isPreviewEntry(activeEntry)) {
                              await rentalApi.cancelBooking(activeEntry.booking.id, reason);
                            }
                            const next = patchTrackedBookingStatus(
                              activeEntry.booking.id,
                              "cancelled",
                              {
                                escrowStatus:
                                  activeEntry.booking.status === "escrow_funded"
                                    ? "refunded"
                                    : "awaiting",
                                lastActionNote: `Cancelled: ${reason}`,
                              },
                            );
                            setEntries(next);
                            setFeedback({ kind: "ok", text: "Booking cancelled." });
                          })
                        }
                        className="vs-btn-secondary px-4 text-xs text-[var(--vs-crimson)]"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}

                  {/* 6. Admin Resolve (disputed or admin_review) */}
                  {(activeEntry.booking.status === "disputed" ||
                    activeEntry.booking.status === "admin_review") && (
                    <div className="rounded-[var(--vs-radius-md)] border border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] p-5 space-y-3">
                      <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--vs-amber)]">
                        Admin Adjudication · Resolve Escalation
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <select
                          value={resolveDecision}
                          onChange={(e) => setResolveDecision(e.target.value as "release" | "refund")}
                          className="vs-input vs-mono text-xs"
                        >
                          <option value="release">release (pay auditor -&gt; completed)</option>
                          <option value="refund">refund (return to protocol -&gt; refunded)</option>
                        </select>
                        <input
                          type="text"
                          value={resolveRecipient}
                          onChange={(e) => setResolveRecipient(e.target.value)}
                          placeholder="Recipient address (0x...)"
                          className="vs-input vs-mono text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={resolveReason}
                        onChange={(e) => setResolveReason(e.target.value)}
                        placeholder="Adjudication decision reason…"
                        className="vs-input text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyAction === "resolve"}
                        onClick={() =>
                          void runBookingAction("resolve", async () => {
                            const reason = resolveReason.trim() || "Admin dispute adjudication";
                            const targetStatus: BookingStatus =
                              resolveDecision === "release" ? "completed" : "refunded";
                            if (!isPreviewEntry(activeEntry)) {
                              await rentalApi.resolveBooking(activeEntry.booking.id, {
                                decision: resolveDecision,
                                reason,
                                recipient_address: resolveRecipient.trim(),
                                tx_hash: escrowTxHash.trim(),
                                log_index: Number(escrowLogIndex || 0),
                                block_number: Number(escrowBlockNumber || 0),
                                block_hash: escrowBlockHash.trim(),
                                contract_address: escrowContract.trim(),
                                sender_address: escrowSender.trim(),
                                idempotency_key: `resolve:${activeEntry.booking.id}:${resolveDecision}`,
                              });
                            }
                            const next = patchTrackedBookingStatus(
                              activeEntry.booking.id,
                              targetStatus,
                              {
                                escrowStatus: resolveDecision === "release" ? "released" : "refunded",
                                lastActionNote: `Admin resolved (${resolveDecision}): ${reason}`,
                              },
                            );
                            setEntries(next);
                            setFeedback({ kind: "ok", text: `Booking resolved as ${targetStatus}.` });
                          })
                        }
                        className="vs-btn px-4 text-xs"
                      >
                        Execute Admin Resolution
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

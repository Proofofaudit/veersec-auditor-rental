import { getAddress } from "ethers";

export const USDC_DECIMALS = 6;
export const RENTAL_CHAIN_ID = 84532;
export const MIN_LISTING_SCORE = 50;
export const ACCEPTANCE_WINDOW_SECONDS = 7 * 24 * 60 * 60; // 604800 seconds (7 days)

export const VALID_SERVICE_TYPES = [
  "audit",
  "fix_implementation",
  "consultation",
  "code_review",
] as const;

export type ServiceType = (typeof VALID_SERVICE_TYPES)[number];

export const RATE_BASES = ["hourly", "daily", "monthly"] as const;
export type RateBasis = (typeof RATE_BASES)[number];

export type BookingStatus =
  | "pending_escrow"
  | "escrow_funded"
  | "delivered"
  | "completed"
  | "cancelled"
  | "disputed"
  | "admin_review"
  | "refunded";

export const SERVICE_TYPE_META: Record<
  ServiceType,
  { label: string; shortLabel: string; description: string }
> = {
  audit: {
    label: "Audit Review",
    shortLabel: "Audit",
    description: "Focused review of smart contracts, invariants, and state transitions within an agreed window.",
  },
  fix_implementation: {
    label: "Fix Implementation & Verification",
    shortLabel: "Fix Sprint",
    description: "Remediation guidance, patch verification, and regression test validation after findings.",
  },
  consultation: {
    label: "Advisory Consultation",
    shortLabel: "Advisory",
    description: "Architecture review, threat modeling, upgrade design, and pre-deployment sanity checks.",
  },
  code_review: {
    label: "PR & Diff Review",
    shortLabel: "PR Diff",
    description: "Commit-scoped pull request differential review before shipping protocol changes.",
  },
};

export const TIER_META: Record<number, { code: string; name: string; scoreBand: string }> = {
  1: { code: "T1", name: "T1 Elite", scoreBand: "900+ score" },
  2: { code: "T2", name: "T2 Integration", scoreBand: "600–899 score" },
  3: { code: "T3", name: "T3 Fuzzer", scoreBand: "300–899 score" },
  4: { code: "T4", name: "T4 Sniper", scoreBand: "50–299 score" },
  5: { code: "T5", name: "Untiered", scoreBand: "< 50 score" },
};

export const BOOKING_STAGES: ReadonlyArray<{
  status: BookingStatus;
  name: string;
  escrowState: "awaiting" | "held" | "released" | "refunded";
  actor: string;
  summary: string;
}> = [
  {
    status: "pending_escrow",
    name: "Pending escrow",
    escrowState: "awaiting",
    actor: "Protocol",
    summary: "Slot reserved with snapshotted rate card and agreed USDC price. Free to cancel before funding.",
  },
  {
    status: "escrow_funded",
    name: "Escrow funded",
    escrowState: "held",
    actor: "Protocol -> Auditor",
    summary: "Base Sepolia (84532) chain event verified and recorded. Auditor slot lock prevents double-booking.",
  },
  {
    status: "delivered",
    name: "Delivered",
    escrowState: "held",
    actor: "Auditor",
    summary: "Auditor submits delivery proof tx hash and artifact refs, starting the 7-day acceptance window.",
  },
  {
    status: "completed",
    name: "Completed",
    escrowState: "released",
    actor: "Protocol",
    summary: "Protocol accepts delivery, escrow releases, EAS attestation runs, and 1–5 star rating unlocks.",
  },
  {
    status: "cancelled",
    name: "Cancelled",
    escrowState: "refunded",
    actor: "Protocol or Auditor",
    summary: "Cancelled prior to delivery from pending_escrow or escrow_funded with recorded reason.",
  },
  {
    status: "disputed",
    name: "Disputed",
    escrowState: "held",
    actor: "Protocol",
    summary: "Protocol flags a delivered booking; escrow remains frozen and routes to VeerSec admin review.",
  },
  {
    status: "admin_review",
    name: "Admin review",
    escrowState: "held",
    actor: "Escalation Scheduler",
    summary: "Stale deliveries past the 7-day acceptance deadline escalate here; funds never auto-release.",
  },
  {
    status: "refunded",
    name: "Refunded",
    escrowState: "refunded",
    actor: "Admin",
    summary: "Admin resolves dispute or stale review with an idempotent refund settlement back to protocol.",
  },
];

export const BOOKING_STAGE_LABELS: Record<BookingStatus, string> = Object.fromEntries(
  BOOKING_STAGES.map((stage) => [stage.status, stage.name]),
) as Record<BookingStatus, string>;

export interface RateCardAtomic {
  hourlyRateAtomic: string | null;
  dailyRateAtomic: string | null;
  monthlyRateAtomic: string | null;
}

export interface PolicyRateCard {
  hourlyAtomic?: bigint | null;
  dailyAtomic?: bigint | null;
  monthlyAtomic?: bigint | null;
}

export interface RentalListing {
  id: string;
  auditorId: string;
  auditorUserId: string;
  headline: string;
  bio: string;
  specializations: string[];
  serviceTypes: ServiceType[];
  tierSnapshot: number;
  scoreSnapshot: number;
  aggregateRating: number;
  ratingCount: number;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  rateCard: RateCardAtomic | null;
}

export interface BrowseListingsFilter {
  specialization?: string;
  minTier?: number;
  minScore?: number;
  serviceType?: ServiceType;
  page?: number;
  pageSize?: number;
}

export interface BrowseListingsResponse {
  listings: RentalListing[];
  total: number;
}

export interface RentalBooking {
  id: string;
  listingId: string;
  auditorId: string;
  protocolId: string;
  protocolUserId: string;
  serviceType: ServiceType;
  rateBasis: RateBasis;
  durationUnits: number;
  agreedPriceAtomic: string;
  rateCardSnapshot: Record<string, string | null>;
  startTime: string;
  endTime: string;
  acceptanceDeadline: string | null;
  status: BookingStatus;
  chainId: number;
  createdAt: string;
  updatedAt: string;
}

export interface EscrowResult {
  escrowId: string;
  status: string;
}

export interface DeliveryResult {
  deliveryId: string;
}

export interface AcceptDeliveryResult {
  bookingId: string;
  status: string;
}

export interface RatingResult {
  ratingId: string;
  aggregateRating: number;
}

export interface EscalateStaleResult {
  escalatedCount: number;
}

export interface AuthUser {
  id: string;
  email: string | null;
  wallet: string | null;
  role: "PENDING" | "AUDITOR" | "PROTOCOL" | "INVESTOR" | "AUDITING_FIRM" | "ADMIN" | string;
  createdAt?: string;
  auditorId?: string | null;
  displayName?: string | null;
  tier?: number | null;
  globalScore?: number | null;
}

export interface ProtocolRecord {
  id: string;
  name: string;
  chain: string;
  status?: string;
  tags?: string[];
  created_at?: string;
}

/**
 * Maps a VeerSec Reputation Score to its Auditor Tier (matches backend tierGate.ts).
 */
export function scoreToTier(score: number): number {
  if (!Number.isFinite(score) || score < 50) return 5;
  if (score < 300) return 4;
  if (score < 900) return 3;
  return 1;
}

/**
 * Formats a 6-decimal atomic USDC amount into a human-readable string (e.g. "1,800 USDC").
 */
export function formatUsdcAtomic(value: string | number | bigint | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const amount = BigInt(value);
  const negative = amount < 0n;
  const abs = negative ? -amount : amount;
  const unit = 1_000_000n;
  const whole = abs / unit;
  const fraction = (abs % unit).toString().padStart(USDC_DECIMALS, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole.toLocaleString("en-US")}${fraction ? `.${fraction}` : ""} USDC`;
}

/**
 * Converts a whole-or-decimal USDC amount into 6-decimal atomic BigInt units.
 */
export function parseUsdcToAtomic(input: string | number): bigint {
  const raw = String(input).trim();
  if (!/^\d+(?:\.\d{1,6})?$/.test(raw)) {
    throw new Error("Enter a valid non-negative USDC amount with up to 6 decimals.");
  }
  const [whole, frac = ""] = raw.split(".");
  return BigInt(whole) * 1_000_000n + BigInt(frac.padEnd(USDC_DECIMALS, "0"));
}

export function listingRateToPolicyCard(card: RateCardAtomic | null | undefined): PolicyRateCard {
  return {
    hourlyAtomic: card?.hourlyRateAtomic ? BigInt(card.hourlyRateAtomic) : null,
    dailyAtomic: card?.dailyRateAtomic ? BigInt(card.dailyRateAtomic) : null,
    monthlyAtomic: card?.monthlyRateAtomic ? BigInt(card.monthlyRateAtomic) : null,
  };
}

/**
 * Validates a rate card using backend policy rules.
 */
export function validateRateCard(card: PolicyRateCard): { valid: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const rates = [card.hourlyAtomic, card.dailyAtomic, card.monthlyAtomic];

  for (const value of rates) {
    if (value !== null && value !== undefined && value < 0n) {
      reasons.push("NEGATIVE_RATE");
    }
  }

  const hasNonZero = rates.some((value) => value !== null && value !== undefined && value > 0n);
  if (!hasNonZero) {
    reasons.push("NO_RATE_SET");
  }

  return { valid: reasons.length === 0, reasons };
}

/**
 * Validates service type selection using backend policy rules.
 */
export function validateServiceTypes(types: string[]): { valid: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (!Array.isArray(types) || types.length === 0) {
    reasons.push("NO_SERVICE_TYPE");
    return { valid: false, reasons };
  }
  for (const t of types) {
    if (!(VALID_SERVICE_TYPES as readonly string[]).includes(t)) {
      reasons.push(`INVALID_SERVICE_TYPE:${t}`);
    }
  }
  return { valid: reasons.length === 0, reasons };
}

/**
 * Exact BigInt slot pricing: price = units * rate for chosen rate basis.
 */
export function computeAgreedPrice(
  rateCard: PolicyRateCard,
  basis: RateBasis,
  units: number,
): bigint {
  if (!Number.isFinite(units) || !Number.isInteger(units) || units <= 0) {
    throw new Error("invalid_duration_units");
  }
  const rateMap: Record<RateBasis, bigint | null | undefined> = {
    hourly: rateCard.hourlyAtomic,
    daily: rateCard.dailyAtomic,
    monthly: rateCard.monthlyAtomic,
  };
  const rate = rateMap[basis];
  if (rate === null || rate === undefined || rate === 0n) {
    throw new Error("rate_not_available_for_basis");
  }
  return rate * BigInt(units);
}

/**
 * Computes end timestamp matching backend policy.ts integer date math.
 */
export function computeEndTime(startTime: Date, basis: RateBasis, units: number): Date {
  if (!Number.isFinite(units) || !Number.isInteger(units) || units <= 0) {
    throw new Error("invalid_duration_units");
  }
  const start = new Date(startTime.getTime());
  switch (basis) {
    case "hourly":
      return new Date(start.getTime() + units * 60 * 60 * 1000);
    case "daily":
      return new Date(start.getTime() + units * 24 * 60 * 60 * 1000);
    case "monthly": {
      const result = new Date(start);
      result.setMonth(result.getMonth() + units);
      return result;
    }
  }
}

export function computeAcceptanceDeadline(deliveredAt: Date): Date {
  return new Date(deliveredAt.getTime() + ACCEPTANCE_WINDOW_SECONDS * 1000);
}

export function shortAddress(address: string | null | undefined): string {
  if (!address) return "—";
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/**
 * Formats a canonical EIP-4361 SIWE message accepted by Proof of Audits /api/auth/siwe/verify.
 */
export function buildSiweMessage(params: {
  domain: string;
  address: string;
  statement: string;
  uri: string;
  chainId: number;
  nonce: string;
  issuedAt?: string;
}): string {
  const checksummed = getAddress(params.address);
  const issuedAt = params.issuedAt || new Date().toISOString();
  return [
    `${params.domain} wants you to sign in with your Ethereum account:`,
    checksummed,
    "",
    params.statement,
    "",
    `URI: ${params.uri}`,
    "Version: 1",
    `Chain ID: ${params.chainId}`,
    `Nonce: ${params.nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
}

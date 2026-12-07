import type {
  AcceptDeliveryResult,
  AuthUser,
  BrowseListingsFilter,
  BrowseListingsResponse,
  DeliveryResult,
  EscalateStaleResult,
  EscrowResult,
  ProtocolRecord,
  RateBasis,
  RatingResult,
  RentalBooking,
  RentalListing,
  ServiceType,
} from "./auditorRental";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getApiBase(): string {
  if (typeof window !== "undefined") {
    return "/_backend";
  }
  return (process.env.BACKEND_ORIGIN || "https://poa-api-yvaj37rapq-uc.a.run.app").replace(/\/+$/, "");
}

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const row = document.cookie.split("; ").find((entry) => entry.startsWith("veersec_csrf="));
  if (!row) return null;
  const value = row.slice("veersec_csrf=".length);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export class ApiRequestError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (MUTATING_METHODS.has(method)) {
    const csrf = getCsrfToken();
    if (csrf && !headers.has("x-csrf-token")) {
      headers.set("x-csrf-token", csrf);
    }
  }

  const res = await fetch(`${getApiBase()}${path}`, {
    ...init,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const canRefresh =
    !path.startsWith("/api/auth/siwe/") &&
    !path.startsWith("/api/auth/native/") &&
    !path.startsWith("/api/auth/refresh");

  if (res.status === 401 && !retried && canRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return request<T>(path, init, true);
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    let details: unknown;
    try {
      const payload = (await res.json()) as {
        error?: string | { message?: string };
        message?: string;
        code?: string;
        details?: unknown;
      };
      code = payload?.code;
      details = payload?.details;
      if (typeof payload?.message === "string" && payload.message) {
        message = payload.message;
      } else if (typeof payload?.error === "string" && payload.error) {
        message = payload.error;
      } else if (payload?.error && typeof payload.error === "object" && payload.error.message) {
        message = payload.error.message;
      }
    } catch {
      // keep HTTP status fallback
    }
    throw new ApiRequestError(message, res.status, code, details);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const authApi = {
  config: () => request<{ supportedChainIds: number[]; domain: string }>("/api/auth/config"),
  me: () => request<{ user: AuthUser }>("/api/auth/me"),
  siweChallenge: (body: { address: string; chainId: number }) =>
    request<{ nonce: string }>("/api/auth/siwe/challenge", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  siweVerify: (body: { message: string; signature: string }) =>
    request<{ user: AuthUser & { isNew?: boolean } }>("/api/auth/siwe/verify", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  nativeLogin: (body: { email: string; password: string }) =>
    request<{ user: AuthUser }>("/api/auth/native/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  nativeRegister: (body: { email: string; password: string }) =>
    request<{ user: AuthUser }>("/api/auth/native/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  selectRole: (role: "AUDITOR" | "PROTOCOL" | "INVESTOR" | "AUDITING_FIRM") =>
    request<{ user: { id: string; role: string } }>("/api/auth/role", {
      method: "POST",
      body: JSON.stringify({ role }),
    }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
};

export const protocolsApi = {
  list: () => request<ProtocolRecord[]>("/api/protocols"),
  create: (body: {
    name: string;
    chain: string;
    contact_discord?: string;
    contact_email?: string;
    tags?: string[];
    status?: string;
  }) =>
    request<ProtocolRecord>("/api/protocols", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const rentalApi = {
  listListings: (filter: BrowseListingsFilter = {}) => {
    const params = new URLSearchParams();
    if (filter.specialization) params.set("specialization", filter.specialization);
    if (filter.minTier !== undefined) params.set("minTier", String(filter.minTier));
    if (filter.minScore !== undefined) params.set("minScore", String(filter.minScore));
    if (filter.serviceType) params.set("serviceType", filter.serviceType);
    if (filter.page !== undefined) params.set("page", String(filter.page));
    if (filter.pageSize !== undefined) params.set("pageSize", String(filter.pageSize));
    const qs = params.toString();
    return request<BrowseListingsResponse>(
      `/api/auditor-rental/listings${qs ? `?${qs}` : ""}`,
    );
  },

  getListing: (listingId: string) =>
    request<RentalListing>(`/api/auditor-rental/listings/${encodeURIComponent(listingId)}`),

  publishListing: (input: {
    headline: string;
    bio?: string;
    specializations: string[];
    serviceTypes: ServiceType[];
    rateCard: {
      hourlyAtomic?: string | null;
      dailyAtomic?: string | null;
      monthlyAtomic?: string | null;
    };
  }) =>
    request<RentalListing>("/api/auditor-rental/listings", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  patchListing: (
    listingId: string,
    input: {
      headline?: string;
      bio?: string;
      specializations?: string[];
      serviceTypes?: ServiceType[];
    },
  ) =>
    request<RentalListing>(`/api/auditor-rental/listings/${encodeURIComponent(listingId)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  updateRateCard: (
    listingId: string,
    rateCard: {
      hourlyAtomic?: string | null;
      dailyAtomic?: string | null;
      monthlyAtomic?: string | null;
    },
  ) =>
    request<{
      id: string;
      listing_id: string;
      hourly_rate_atomic: string | null;
      daily_rate_atomic: string | null;
      monthly_rate_atomic: string | null;
      updated_at: string;
    }>(`/api/auditor-rental/listings/${encodeURIComponent(listingId)}/rate-card`, {
      method: "PUT",
      body: JSON.stringify(rateCard),
    }),

  unpublishListing: (listingId: string) =>
    request<{ id: string; status: string; updated_at: string }>(
      `/api/auditor-rental/listings/${encodeURIComponent(listingId)}/unpublish`,
      { method: "POST", body: JSON.stringify({}) },
    ),

  createBooking: (input: {
    listing_id: string;
    protocol_id: string;
    service_type: ServiceType;
    start_time: string;
    duration_units: number;
    rate_basis: RateBasis;
  }) =>
    request<RentalBooking>("/api/auditor-rental/bookings", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  fundEscrow: (
    bookingId: string,
    input: {
      amount_atomic: string;
      tx_hash: string;
      log_index: number;
      block_number: number;
      block_hash: string;
      contract_address: string;
      sender_address: string;
      idempotency_key: string;
    },
  ) =>
    request<EscrowResult>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/fund-escrow`,
      { method: "POST", body: JSON.stringify(input) },
    ),

  cancelBooking: (bookingId: string, reason: string) =>
    request<RentalBooking>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/cancel`,
      { method: "POST", body: JSON.stringify({ reason }) },
    ),

  submitDelivery: (
    bookingId: string,
    input: { delivery_tx_hash: string; artifact_refs?: unknown[] },
  ) =>
    request<DeliveryResult>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/deliver`,
      { method: "POST", body: JSON.stringify(input) },
    ),

  acceptDelivery: (bookingId: string) =>
    request<AcceptDeliveryResult>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/accept-delivery`,
      { method: "POST", body: JSON.stringify({}) },
    ),

  disputeBooking: (bookingId: string, reason: string) =>
    request<RentalBooking>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/dispute`,
      { method: "POST", body: JSON.stringify({ reason }) },
    ),

  resolveBooking: (
    bookingId: string,
    input: {
      decision: "release" | "refund";
      reason: string;
      recipient_address: string;
      tx_hash: string;
      log_index: number;
      block_number: number;
      block_hash: string;
      contract_address: string;
      sender_address: string;
      idempotency_key: string;
    },
  ) =>
    request<RentalBooking>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/resolve`,
      { method: "POST", body: JSON.stringify(input) },
    ),

  submitRating: (bookingId: string, input: { stars: number; review?: string }) =>
    request<RatingResult>(
      `/api/auditor-rental/bookings/${encodeURIComponent(bookingId)}/rating`,
      { method: "POST", body: JSON.stringify(input) },
    ),

  escalateStale: () =>
    request<EscalateStaleResult>("/api/auditor-rental/escalate-stale", {
      method: "POST",
      body: JSON.stringify({}),
    }),
};

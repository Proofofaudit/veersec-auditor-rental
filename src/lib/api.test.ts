import { afterEach, describe, expect, it, vi } from "vitest";
import { rentalApi } from "./api";

describe("rentalApi client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.cookie = "veersec_csrf=; max-age=0; path=/";
  });

  it("queries listings with filter params over /_backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ listings: [], total: 0 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await rentalApi.listListings({
      serviceType: "audit",
      minTier: 1,
      minScore: 900,
      specialization: "DEX AMMs",
      page: 2,
      pageSize: 12,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "/_backend/api/auditor-rental/listings?specialization=DEX+AMMs&minTier=1&minScore=900&serviceType=audit&page=2&pageSize=12",
    );
    expect(init.credentials).toBe("include");
  });

  it("attaches x-csrf-token header on mutating POST requests", async () => {
    document.cookie = "veersec_csrf=csrf-token-xyz; path=/";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "booking-1", status: "pending_escrow" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await rentalApi.createBooking({
      listing_id: "11111111-1111-4111-8111-111111111101",
      protocol_id: "22222222-2222-4222-8222-222222222201",
      service_type: "audit",
      start_time: "2026-12-10T10:00:00.000Z",
      duration_units: 3,
      rate_basis: "daily",
    });

    const [, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init.headers);
    expect(headers.get("x-csrf-token")).toBe("csrf-token-xyz");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("attempts /api/auth/refresh once on 401 before retrying", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({ error: "Token expired" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: "listing-1" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const listing = await rentalApi.getListing("listing-1");
    expect(listing).toEqual({ id: "listing-1" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toBe("/_backend/api/auth/refresh");
  });
});

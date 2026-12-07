import { describe, expect, it } from "vitest";
import {
  ACCEPTANCE_WINDOW_SECONDS,
  BOOKING_STAGES,
  MIN_LISTING_SCORE,
  RATE_BASES,
  RENTAL_CHAIN_ID,
  VALID_SERVICE_TYPES,
  buildSiweMessage,
  computeAcceptanceDeadline,
  computeAgreedPrice,
  computeEndTime,
  formatUsdcAtomic,
  parseUsdcToAtomic,
  scoreToTier,
  shortAddress,
  validateRateCard,
  validateServiceTypes,
} from "./auditorRental";

describe("auditorRental policy & BigInt pricing", () => {
  it("matches backend constants", () => {
    expect(RENTAL_CHAIN_ID).toBe(84532);
    expect(MIN_LISTING_SCORE).toBe(50);
    expect(ACCEPTANCE_WINDOW_SECONDS).toBe(604_800);
    expect(VALID_SERVICE_TYPES).toEqual([
      "audit",
      "fix_implementation",
      "consultation",
      "code_review",
    ]);
    expect(RATE_BASES).toEqual(["hourly", "daily", "monthly"]);
    expect(BOOKING_STAGES).toHaveLength(8);
  });

  it("maps reputation scores to canonical tiers", () => {
    expect(scoreToTier(0)).toBe(5);
    expect(scoreToTier(49)).toBe(5);
    expect(scoreToTier(50)).toBe(4);
    expect(scoreToTier(299)).toBe(4);
    expect(scoreToTier(300)).toBe(3);
    expect(scoreToTier(899)).toBe(3);
    expect(scoreToTier(900)).toBe(1);
  });

  it("formats and parses 6-decimal USDC atomic amounts without float drift", () => {
    expect(parseUsdcToAtomic("250")).toBe(250_000_000n);
    expect(parseUsdcToAtomic("125.5")).toBe(125_500_000n);
    expect(parseUsdcToAtomic("0.000001")).toBe(1n);
    expect(formatUsdcAtomic("1800000000")).toBe("1,800 USDC");
    expect(formatUsdcAtomic("125500000")).toBe("125.5 USDC");
    expect(formatUsdcAtomic(null)).toBe("—");
    expect(() => parseUsdcToAtomic("-5")).toThrow();
    expect(() => parseUsdcToAtomic("1.1234567")).toThrow();
  });

  it("validates rate cards and service types", () => {
    expect(validateRateCard({ hourlyAtomic: 100n })).toEqual({ valid: true, reasons: [] });
    expect(validateRateCard({ hourlyAtomic: null, dailyAtomic: 0n })).toEqual({
      valid: false,
      reasons: ["NO_RATE_SET"],
    });
    expect(validateRateCard({ hourlyAtomic: -1n, dailyAtomic: 500n })).toEqual({
      valid: false,
      reasons: ["NEGATIVE_RATE"],
    });
    expect(validateServiceTypes(["audit", "code_review"])).toEqual({ valid: true, reasons: [] });
    expect(validateServiceTypes([])).toEqual({ valid: false, reasons: ["NO_SERVICE_TYPE"] });
    expect(validateServiceTypes(["unknown"])).toEqual({
      valid: false,
      reasons: ["INVALID_SERVICE_TYPE:unknown"],
    });
  });

  it("computes agreed price and end times cleanly", () => {
    const card = {
      hourlyAtomic: 250_000_000n,
      dailyAtomic: 1_800_000_000n,
      monthlyAtomic: 34_000_000_000n,
    };
    expect(computeAgreedPrice(card, "hourly", 4)).toBe(1_000_000_000n);
    expect(computeAgreedPrice(card, "daily", 5)).toBe(9_000_000_000n);
    expect(computeAgreedPrice(card, "monthly", 2)).toBe(68_000_000_000n);
    expect(() => computeAgreedPrice({ hourlyAtomic: null }, "hourly", 2)).toThrow(
      "rate_not_available_for_basis",
    );
    expect(() => computeAgreedPrice(card, "daily", 0)).toThrow("invalid_duration_units");

    const start = new Date("2026-12-10T12:00:00.000Z");
    expect(computeEndTime(start, "hourly", 6).toISOString()).toBe("2026-12-10T18:00:00.000Z");
    expect(computeEndTime(start, "daily", 3).toISOString()).toBe("2026-12-13T12:00:00.000Z");
    expect(computeAcceptanceDeadline(start).toISOString()).toBe("2026-12-17T12:00:00.000Z");
  });

  it("builds EIP-4361 SIWE message with checksummed address", () => {
    const msg = buildSiweMessage({
      domain: "veersec.com",
      address: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
      statement: "Sign in to VeerSec",
      uri: "https://veersec.com",
      chainId: 84532,
      nonce: "abc123xyz",
      issuedAt: "2026-12-07T00:00:00.000Z",
    });

    expect(msg).toContain("veersec.com wants you to sign in with your Ethereum account:");
    expect(msg).toContain("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266");
    expect(msg).toContain("Chain ID: 84532");
    expect(msg).toContain("Nonce: abc123xyz");
    expect(shortAddress("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266")).toBe("0xf39F…2266");
  });
});

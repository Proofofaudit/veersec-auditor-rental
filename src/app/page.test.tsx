import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  rentalApi: {
    listListings: vi.fn().mockResolvedValue({ listings: [], total: 0 }),
  },
}));

import HomePage from "./page";

describe("VeerSec Auditor Rental HomePage", () => {
  it("renders Auditor Rental hero, showcase roster, dual audience tabs, and excludes ETHSecurity Intelligence copy", async () => {
    const { container } = render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Book vetted auditors on escrow\./i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Lead Invariant Architect & EVM Precision Hunter/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /For Protocols/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /For Auditors/i })).toBeInTheDocument();
    expect(screen.getByText(/01 · Pending escrow/i)).toBeInTheDocument();

    const text = container.textContent ?? "";
    expect(text).not.toMatch(/TheDAO|ETHSecurity Intelligence|55 ballot initiatives/i);
  });
});

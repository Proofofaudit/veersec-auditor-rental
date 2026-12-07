import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  rentalApi: {
    listListings: vi.fn().mockResolvedValue({ listings: [], total: 0 }),
  },
}));

import { MarketplaceFeed } from "./MarketplaceFeed";

describe("MarketplaceFeed", () => {
  it("shows onboarding state and switches cleanly into sample preview and table mode", async () => {
    render(<MarketplaceFeed />);
    expect(
      await screen.findByText(/No researchers have published live slots yet\./i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Preview Sample Roster" }));
    expect(
      screen.getByText(/Lead Invariant Architect & EVM Precision Hunter/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Table/i }));
    expect(screen.getByRole("region", { name: /Verified Auditor Roster/i })).toBeInTheDocument();
  });
});

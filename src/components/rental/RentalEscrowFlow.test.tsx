import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RentalEscrowFlow } from "./RentalEscrowFlow";

describe("RentalEscrowFlow", () => {
  it("switches sprint packages and start slots cleanly", () => {
    render(<RentalEscrowFlow />);
    expect(screen.getByText(/Focused Audit Review \(5 days\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /4h PR Diff/i }));
    expect(screen.getByText(/PR & Diff Review \(4 hours\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Dec 11 · 14:00 UTC/i }));
    expect(screen.getByRole("button", { name: /Dec 11 · 14:00 UTC/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

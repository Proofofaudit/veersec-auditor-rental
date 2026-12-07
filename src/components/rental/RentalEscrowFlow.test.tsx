import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RentalEscrowFlow } from "./RentalEscrowFlow";

describe("RentalEscrowFlow", () => {
  it("switches lifecycle tabs and updates ledger invariant", () => {
    render(<RentalEscrowFlow />);
    expect(screen.getByText(/escrow_funded · held/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Deliver & settle/i }));
    expect(screen.getByText(/completed · released/i)).toBeInTheDocument();
    expect(screen.getByText(/7 days \(604,800s\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Book slot/i }));
    expect(screen.getByText(/pending_escrow/i)).toBeInTheDocument();
  });
});

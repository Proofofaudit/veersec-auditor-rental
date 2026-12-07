import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { BookingsWorkspace } from "./BookingsWorkspace";

describe("BookingsWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads sample preview bookings and transitions through escrow lifecycle in preview mode", () => {
    render(<BookingsWorkspace />);
    expect(screen.getByText(/No bookings tracked in this browser yet\./i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Load Preview Bookings/i })[0]);
    expect(
      screen.getByRole("heading", { name: /Lead Invariant Architect & EVM Precision Hunter/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Confirm Escrow Funding/i }));
    expect(screen.getByText(/Preview booking moved to escrow_funded\./i)).toBeInTheDocument();
  });
});

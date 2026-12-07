import type { BookingStatus, RentalBooking } from "./auditorRental";

export const BOOKING_STORAGE_KEY = "veersec.auditor-rental.bookings.v1";

export interface TrackedBooking {
  booking: RentalBooking;
  listingHeadline?: string;
  protocolName?: string;
  escrowTxHash?: string;
  escrowStatus?: string;
  deliveryTxHash?: string;
  deliveryId?: string;
  ratingStars?: number;
  ratingReview?: string;
  lastActionNote?: string;
  updatedLocalAt: string;
}

export function loadTrackedBookings(): TrackedBooking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TrackedBooking[]) : [];
  } catch {
    return [];
  }
}

export function saveTrackedBookings(entries: TrackedBooking[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(entries));
}

export function upsertTrackedBooking(
  entry: Omit<TrackedBooking, "updatedLocalAt">,
): TrackedBooking[] {
  const existing = loadTrackedBookings();
  const nextItem: TrackedBooking = {
    ...entry,
    updatedLocalAt: new Date().toISOString(),
  };
  const idx = existing.findIndex((item) => item.booking.id === entry.booking.id);
  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? { ...item, ...nextItem } : item))
      : [nextItem, ...existing];
  saveTrackedBookings(next);
  return next;
}

export function patchTrackedBookingStatus(
  bookingId: string,
  status: BookingStatus,
  extras: Partial<Omit<TrackedBooking, "booking" | "updatedLocalAt">> = {},
): TrackedBooking[] {
  const existing = loadTrackedBookings();
  const next = existing.map((item) =>
    item.booking.id === bookingId
      ? {
          ...item,
          ...extras,
          booking: { ...item.booking, status, updatedAt: new Date().toISOString() },
          updatedLocalAt: new Date().toISOString(),
        }
      : item,
  );
  saveTrackedBookings(next);
  return next;
}

export function removeTrackedBooking(bookingId: string): TrackedBooking[] {
  const existing = loadTrackedBookings();
  const next = existing.filter((item) => item.booking.id !== bookingId);
  saveTrackedBookings(next);
  return next;
}

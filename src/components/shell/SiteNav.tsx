"use client";

import clsx from "clsx";
import { Menu, Wallet, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { Arrow, HY_CONTAINER, VeerSecMark } from "@/components/ui/Primitives";
import { shortAddress } from "@/lib/auditorRental";

const NAV_LINKS = [
  { href: "/listings", label: "Roster" },
  { href: "/bookings", label: "Bookings & Escrow" },
  { href: "/auditor", label: "Auditor Studio" },
  { href: "/contracts", label: "Architecture" },
];

export function SiteNav() {
  const pathname = usePathname() || "/";
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;
  const { user, openAuthModal } = useAuthSession();

  const accountLabel = user
    ? user.wallet
      ? `${shortAddress(user.wallet)} · ${user.role}`
      : `${user.email?.split("@")[0] ?? "Account"} · ${user.role}`
    : "Connect Wallet";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--vs-rule)] bg-[#08090c]/82 backdrop-blur-xl">
      <div className={`${HY_CONTAINER} flex h-16 items-center justify-between gap-6`}>
        <Link
          href="/"
          className="vs-focus inline-flex items-center gap-2.5 rounded-md text-[var(--vs-fg)] no-underline"
        >
          <VeerSecMark />
          <span className="text-[0.9375rem] font-semibold tracking-tight text-[var(--vs-fg)]">
            VeerSec
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[var(--vs-rule-strong)] sm:inline-block"
          />
          <span className="vs-mono hidden text-[0.75rem] font-normal text-[var(--vs-muted)] sm:inline">
            Auditor Rental
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "vs-focus relative rounded-md px-3.5 py-2 text-[0.875rem] font-medium no-underline transition-colors",
                  active
                    ? "text-[var(--vs-fg)]"
                    : "text-[var(--vs-muted)] hover:text-[var(--vs-fg)]",
                )}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[15px] h-px bg-[var(--vs-fg)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openAuthModal}
            className="vs-btn-secondary hidden min-h-9 px-3.5 text-[0.8125rem] md:inline-flex"
          >
            <Wallet className="h-3.5 w-3.5 text-[var(--vs-muted)]" />
            <span className="vs-mono text-[0.75rem]">{accountLabel}</span>
          </button>

          <Link
            href="/listings"
            className="vs-btn hidden min-h-9 px-4 text-[0.8125rem] lg:inline-flex"
          >
            Book Slot
            <Arrow size={13} />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpenForPath((cur) => (cur === pathname ? null : pathname))}
            className="vs-focus inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] text-[var(--vs-fg)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[var(--vs-rule)] bg-[#0b0d12] px-5 py-4 md:hidden"
        >
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenForPath(null)}
                    className={clsx(
                      "vs-focus block rounded-md px-3 py-2.5 text-[0.9375rem] font-medium no-underline",
                      active
                        ? "bg-[var(--vs-surface-2)] text-[var(--vs-fg)]"
                        : "text-[var(--vs-body)] hover:bg-[var(--vs-surface)] hover:text-[var(--vs-fg)]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-3 flex flex-col gap-2 border-t border-[var(--vs-rule)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setOpenForPath(null);
                  openAuthModal();
                }}
                className="vs-btn-secondary w-full justify-center px-4 text-sm"
              >
                <Wallet className="h-4 w-4 text-[var(--vs-muted)]" />
                {accountLabel}
              </button>
              <Link
                href="/listings"
                onClick={() => setOpenForPath(null)}
                className="vs-btn w-full justify-center px-4 text-sm"
              >
                Browse Roster
                <Arrow size={13} />
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { Arrow, HY_CONTAINER } from "@/components/ui/Primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="bg-[var(--vs-bg)] py-20">
      <div className={HY_CONTAINER}>
        <div className="max-w-2xl rounded-[var(--vs-radius-lg)] border border-[var(--vs-crimson-border)] bg-[var(--vs-surface)] p-8 shadow-[var(--vs-shadow-subtle)]">
          <p className="vs-mono m-0 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--vs-crimson)]">
            Runtime Error
          </p>
          <h1 className="vs-display m-0 mt-3 text-2xl text-[var(--vs-fg)]">
            Something interrupted this view.
          </h1>
          <p className="m-0 mt-2 text-sm leading-relaxed text-[var(--vs-body)]">
            {error.message || "An unexpected client error occurred while rendering this route."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => reset()} className="vs-btn px-4 text-sm">
              Retry View
            </button>
            <Link href="/" className="vs-btn-secondary px-4 text-sm">
              Overview
              <Arrow size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

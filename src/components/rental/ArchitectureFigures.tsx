export function ArchitectureFigures() {
  return (
    <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule)] bg-[var(--vs-rule)] md:grid-cols-3">
      {/* FIG 0.1 — Tier-Gated Intake */}
      <article className="flex flex-col justify-between bg-[var(--vs-bg)] p-7 sm:p-8">
        <div>
          <span className="vs-mono text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
            FIG 0.1
          </span>
          <div className="my-7 flex h-44 items-center justify-center">
            <svg viewBox="0 0 240 160" fill="none" className="h-full w-full max-w-[230px]" aria-hidden="true">
              {/* Isometric stacked verification planes */}
              <polygon
                points="120,24 202,60 120,96 38,60"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.025)"
              />
              <polygon
                points="120,48 202,84 120,120 38,84"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.015)"
              />
              <polygon
                points="120,72 202,108 120,144 38,108"
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.01)"
              />
              <circle cx="120" cy="60" r="18" stroke="rgba(232,85,58,0.65)" strokeWidth="1" />
              <circle cx="120" cy="60" r="4" fill="#e8553a" />
              <line x1="120" y1="24" x2="120" y2="144" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            </svg>
          </div>
        </div>
        <div>
          <h3 className="m-0 text-[1.0625rem] font-semibold tracking-tight text-[var(--vs-fg)]">
            Tier-gated reputation intake
          </h3>
          <p className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
            Only researchers meeting VeerSec reputation score &ge; 50 publish hourly, daily, or monthly USDC rate cards—while client rental reviews stay isolated from core tier scores.
          </p>
        </div>
      </article>

      {/* FIG 0.2 — GiST Non-Overlap Slot Lock */}
      <article className="flex flex-col justify-between bg-[var(--vs-bg)] p-7 sm:p-8">
        <div>
          <span className="vs-mono text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
            FIG 0.2
          </span>
          <div className="my-7 flex h-44 items-center justify-center">
            <svg viewBox="0 0 240 160" fill="none" className="h-full w-full max-w-[230px]" aria-hidden="true">
              {/* Isometric schedule time-range exclusion blocks */}
              <polygon
                points="78,42 132,66 78,90 24,66"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.02)"
              />
              <polygon
                points="24,66 78,90 78,120 24,96"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.01)"
              />
              <polygon
                points="146,54 204,80 146,106 88,80"
                stroke="rgba(255,255,255,0.34)"
                strokeWidth="1.1"
                fill="rgba(255,255,255,0.035)"
              />
              <polygon
                points="146,106 204,80 204,114 146,140"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.02)"
              />
              <polygon
                points="88,80 146,106 146,140 88,114"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
                fill="rgba(255,255,255,0.018)"
              />
              <path
                d="M112 30h44M156 30l-5-4M156 30l-5 4"
                stroke="#e8553a"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <circle cx="146" cy="80" r="3.5" fill="#f4f5f7" />
            </svg>
          </div>
        </div>
        <div>
          <h3 className="m-0 text-[1.0625rem] font-semibold tracking-tight text-[var(--vs-fg)]">
            Deterministic window locking
          </h3>
          <p className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
            Active bookings enforce PostgreSQL GiST <code className="vs-mono text-xs text-[var(--vs-fg)]">tstzrange</code> exclusion per auditor and snapshot pricing at reservation time.
          </p>
        </div>
      </article>

      {/* FIG 0.3 — Base Sepolia Custody & EAS Release */}
      <article className="flex flex-col justify-between bg-[var(--vs-bg)] p-7 sm:p-8">
        <div>
          <span className="vs-mono text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
            FIG 0.3
          </span>
          <div className="my-7 flex h-44 items-center justify-center">
            <svg viewBox="0 0 240 160" fill="none" className="h-full w-full max-w-[230px]" aria-hidden="true">
              {/* Isometric layered staircase -> verified delivery release */}
              {[0, 1, 2, 3, 4].map((idx) => {
                const yOffset = idx * 13;
                const xOffset = idx * 14;
                const isTop = idx === 4;
                return (
                  <g key={idx}>
                    <polygon
                      points={`${54 + xOffset},${114 - yOffset} ${138 + xOffset},${114 - yOffset} ${160 + xOffset},${98 - yOffset} ${76 + xOffset},${98 - yOffset}`}
                      stroke={isTop ? "rgba(52,211,153,0.65)" : "rgba(255,255,255,0.18)"}
                      strokeWidth={isTop ? "1.2" : "1"}
                      fill={isTop ? "rgba(52,211,153,0.06)" : "rgba(255,255,255,0.015)"}
                    />
                  </g>
                );
              })}
              <circle cx="176" cy="54" r="3.5" fill="#34d399" />
            </svg>
          </div>
        </div>
        <div>
          <h3 className="m-0 text-[1.0625rem] font-semibold tracking-tight text-[var(--vs-fg)]">
            Proof-bound USDC escrow
          </h3>
          <p className="m-0 mt-2 text-[0.875rem] leading-[1.6] text-[var(--vs-body)]">
            Base Sepolia event replay checks lock capital onchain. Submitting deliverables opens a 7-day acceptance window ending in EAS attestation—never silent auto-drain.
          </p>
        </div>
      </article>
    </div>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";

export type SurfaceTone = "white" | "surface" | "tint";

export const HY_CONTAINER = "mx-auto w-full max-w-[78rem] px-5 sm:px-8";

const TONE_CLASS: Record<SurfaceTone, string> = {
  white: "bg-[var(--vs-bg)] text-[var(--vs-fg)]",
  surface: "bg-[var(--vs-surface)] text-[var(--vs-fg)]",
  tint: "bg-[var(--vs-surface-2)] text-[var(--vs-fg)]",
};

export function Arrow({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VeerSecMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="5"
        fill="#13161f"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.4"
      />
      <path
        d="M7 8L12 16.25L17 8"
        stroke="#f4f5f7"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="6.5" r="1.9" fill="#e8553a" />
    </svg>
  );
}

export function Section({
  id,
  tone = "white",
  rules = true,
  labelledBy,
  className = "",
  children,
}: {
  id?: string;
  tone?: SurfaceTone;
  rules?: boolean;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`relative py-20 sm:py-24 ${rules ? "border-b border-[var(--vs-rule)]" : ""} ${TONE_CLASS[tone]} ${className}`}
    >
      <div className={HY_CONTAINER}>{children}</div>
    </section>
  );
}

export function SectionHead({
  id,
  index,
  eyebrow,
  title,
  titleMuted,
  lead,
  aside,
}: {
  id?: string;
  index?: string;
  eyebrow: string;
  title: string;
  titleMuted?: string;
  lead?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 border-b border-[var(--vs-rule)] pb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-[44rem]">
        <p className="vs-mono m-0 flex items-center gap-2 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
          {index && <span className="text-[var(--vs-accent)]">{index}</span>}
          {index && <span aria-hidden="true">/</span>}
          <span>{eyebrow}</span>
        </p>
        <h2
          id={id}
          className="vs-display m-0 mt-3 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.08] text-[var(--vs-fg)]"
        >
          {title}
          {titleMuted && (
            <>
              {" "}
              <span className="text-[var(--vs-muted)]">{titleMuted}</span>
            </>
          )}
        </h2>
        {lead && (
          <p className="m-0 mt-3.5 max-w-[60ch] text-[0.9375rem] leading-[1.6] text-[var(--vs-body)]">
            {lead}
          </p>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

export function Fig({
  fig,
  title,
  meta,
  caption,
  bodyClassName = "",
  children,
}: {
  fig: string;
  title: string;
  meta?: ReactNode;
  caption?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <figure className="m-0 overflow-hidden rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] shadow-[var(--vs-shadow-subtle)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vs-rule)] bg-[var(--vs-surface-2)] px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="vs-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[var(--vs-muted)]">
            {fig}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-[var(--vs-rule-strong)]" />
          <span className="text-[0.875rem] font-medium tracking-[-0.01em] text-[var(--vs-fg)]">
            {title}
          </span>
        </div>
        {meta && <div className="vs-mono text-[0.75rem] text-[var(--vs-muted)]">{meta}</div>}
      </div>

      <div className={`p-5 sm:p-7 ${bodyClassName}`}>{children}</div>

      {caption && (
        <figcaption className="border-t border-[var(--vs-rule)] bg-[var(--vs-surface-2)]/70 px-5 py-3 text-[0.8125rem] leading-[1.5] text-[var(--vs-muted)] sm:px-6">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export interface DataStripItem {
  value: string;
  label: string;
  href?: string;
}

export function DataStrip({ items, lead }: { items: DataStripItem[]; lead?: string }) {
  const colsClass =
    items.length === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : items.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className="mt-12">
      {lead && (
        <p className="vs-mono m-0 mb-2.5 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
          {lead}
        </p>
      )}
      <dl
        className={`vs-hairline-grid m-0 overflow-hidden rounded-[var(--vs-radius-md)] ${colsClass}`}
      >
        {items.map((item) => {
          const inner = (
            <div className="flex h-full flex-col justify-between gap-1.5 px-4 py-4 sm:px-5">
              <dt className="vs-mono text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--vs-muted)]">
                {item.label}
              </dt>
              <dd className="vs-mono m-0 text-[1.0625rem] font-semibold tracking-tight text-[var(--vs-fg)] sm:text-[1.125rem]">
                {item.value}
              </dd>
            </div>
          );

          return (
            <div key={item.label} className="vs-hairline-cell">
              {item.href ? (
                <Link
                  href={item.href}
                  className="vs-focus block h-full no-underline transition-colors hover:bg-[var(--vs-surface-2)]"
                >
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  titleMuted,
  lead,
  actions,
  artifact,
  strip,
  stripLead,
  layout = "split",
  tone = "white",
}: {
  eyebrow: string;
  title: string;
  titleMuted?: string;
  lead: string;
  actions?: ReactNode;
  artifact?: ReactNode;
  strip?: DataStripItem[];
  stripLead?: string;
  layout?: "split" | "stacked";
  tone?: SurfaceTone;
}) {
  return (
    <header className={`relative border-b border-[var(--vs-rule)] py-14 sm:py-20 ${TONE_CLASS[tone]}`}>
      <div className={HY_CONTAINER}>
        <div
          className={
            layout === "split" && artifact
              ? "grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
              : "flex flex-col gap-10"
          }
        >
          <div className={layout === "split" && artifact ? "lg:col-span-6" : "max-w-[54rem]"}>
            <p className="vs-mono m-0 text-[0.6875rem] uppercase tracking-[0.14em] text-[var(--vs-muted)]">
              {eyebrow}
            </p>

            <h1 className="vs-display m-0 mt-3.5 text-[clamp(2.35rem,4.5vw,3.75rem)] leading-[1.03] text-[var(--vs-fg)]">
              {title}
              {titleMuted && (
                <>
                  {" "}
                  <span className="text-[var(--vs-muted)]">{titleMuted}</span>
                </>
              )}
            </h1>

            <p className="m-0 mt-4 max-w-[58ch] text-[1.0625rem] leading-[1.6] text-[var(--vs-body)]">
              {lead}
            </p>

            {actions && <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>}
          </div>

          {artifact && (
            <div className={layout === "split" ? "lg:col-span-6" : "w-full"}>{artifact}</div>
          )}
        </div>

        {strip && strip.length > 0 && <DataStrip items={strip} lead={stripLead} />}
      </div>
    </header>
  );
}

export function ResponsiveTableRegion({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={`vs-focus overflow-x-auto rounded-[var(--vs-radius-md)] border border-[var(--vs-rule-strong)] bg-[var(--vs-surface)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "accent" | "emerald" | "amber" | "crimson";
  children: ReactNode;
}) {
  const styles = {
    neutral: "border-[var(--vs-rule-strong)] bg-[var(--vs-surface-2)] text-[var(--vs-body)]",
    accent: "border-[var(--vs-ice-border)] bg-[var(--vs-ice-soft)] text-[var(--vs-ice)]",
    emerald: "border-[var(--vs-emerald-border)] bg-[var(--vs-emerald-soft)] text-[var(--vs-emerald)]",
    amber: "border-[var(--vs-amber-border)] bg-[var(--vs-amber-soft)] text-[var(--vs-amber)]",
    crimson: "border-[var(--vs-crimson-border)] bg-[var(--vs-crimson-soft)] text-[var(--vs-crimson)]",
  }[tone];

  return (
    <span
      className={`vs-mono inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[0.6875rem] font-medium ${styles}`}
    >
      {children}
    </span>
  );
}

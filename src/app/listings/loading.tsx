import { HY_CONTAINER } from "@/components/ui/Primitives";

export default function ListingsLoading() {
  return (
    <section className="bg-[var(--vs-bg)] py-16">
      <div className={HY_CONTAINER}>
        <div className="h-14 animate-pulse rounded-[var(--vs-radius-md)] border border-[var(--vs-rule)] bg-[var(--vs-surface)]" />
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-72 animate-pulse rounded-[var(--vs-radius-lg)] border border-[var(--vs-rule)] bg-[var(--vs-surface)]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

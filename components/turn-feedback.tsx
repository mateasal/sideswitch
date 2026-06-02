import type { TurnFeedback } from "@/lib/schemas";

type Props = {
  feedback: TurnFeedback;
};

const rows: Array<{ key: keyof TurnFeedback; label: string; color: string }> = [
  { key: "strength", label: "Strength", color: "text-[#22513a]" },
  { key: "weakness", label: "Weakness", color: "text-[#842f2f]" },
  { key: "tip", label: "Tip", color: "text-accent" },
];

export function TurnFeedback({ feedback }: Props) {
  return (
    <div className="ml-auto max-w-[85%]">
      <details className="rounded-xl border border-border bg-[#fbfaf7] px-4 py-2 text-sm">
        <summary className="cursor-pointer select-none text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Coach feedback
        </summary>
        <dl className="mt-3 space-y-2">
          {rows.map((row) => (
            <div key={row.key} className="grid grid-cols-[80px_1fr] gap-2">
              <dt
                className={`text-xs font-semibold uppercase tracking-[0.08em] ${row.color}`}
              >
                {row.label}
              </dt>
              <dd className="leading-6 text-foreground">{feedback[row.key]}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

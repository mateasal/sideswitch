import { cn } from "@/lib/utils";

type Props = {
  score: number; // 0..100
  delta?: number | null;
  threshold?: number;
};

export function PersuasionMeter({ score, delta, threshold }: Props) {
  const clamped = Math.max(0, Math.min(100, score));

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Persuasion
        </span>
        <span className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tabular-nums text-foreground">
            {clamped}
          </span>
          {typeof delta === "number" && delta !== 0 ? (
            <span
              className={cn(
                "text-xs font-semibold tabular-nums",
                delta > 0 ? "text-[#22513a]" : "text-[#842f2f]",
              )}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          ) : null}
        </span>
      </div>

      <div className="relative h-3 w-full overflow-hidden rounded-full border border-border bg-[#f1ede4]">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
        {typeof threshold === "number" ? (
          <div
            className="absolute top-0 h-full w-px bg-[#a89f8c]"
            style={{ left: `${threshold}%` }}
            aria-hidden
          />
        ) : null}
      </div>
    </div>
  );
}

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CopyLinkButton } from "@/components/copy-link-button";
import type { Outcome } from "@/lib/schemas";
import { cn } from "@/lib/utils";

type Props = {
  finalScore: number;
  outcome: Outcome | string | null;
  verdict: string | null;
  shareSummary: string | null;
  shareUrl: string;
};

const outcomeStyles: Record<string, { label: string; className: string }> = {
  convinced: {
    label: "You convinced them",
    className: "border-[#8eb39c] bg-[#edf5ef] text-[#22513a]",
  },
  partial: {
    label: "You moved them",
    className: "border-[#c7b16d] bg-[#fbf4d8] text-[#725a11]",
  },
  unmoved: {
    label: "They held firm",
    className: "border-[#d8a1a1] bg-[#fbefef] text-[#842f2f]",
  },
};

export function GameResult({
  finalScore,
  outcome,
  verdict,
  shareSummary,
  shareUrl,
}: Props) {
  const style =
    outcomeStyles[outcome ?? "unmoved"] ?? outcomeStyles.unmoved;

  return (
    <Card className="space-y-5 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Final score
          </p>
          <p className="text-4xl font-semibold tabular-nums text-foreground">
            {finalScore}
            <span className="text-lg text-muted">/100</span>
          </p>
        </div>
        <Badge className={cn(style.className)}>{style.label}</Badge>
      </div>

      {verdict ? (
        <p className="text-base leading-7 text-foreground">{verdict}</p>
      ) : null}

      {shareSummary ? (
        <p className="rounded-lg border border-border bg-[#fbfaf7] p-4 text-sm leading-7 text-muted">
          {shareSummary}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <CopyLinkButton url={shareUrl} />
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold text-foreground transition hover:bg-[#f3f0e9]"
        >
          Play again
        </Link>
      </div>
    </Card>
  );
}

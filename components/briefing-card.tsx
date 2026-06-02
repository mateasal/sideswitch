import { Card } from "@/components/ui/card";
import type { Briefing } from "@/lib/schemas";

type Props = {
  briefing: Briefing;
  userStance: string; // "for" | "against"
  category?: string;
  defaultOpen?: boolean;
};

type Section = {
  title: string;
  items: string[];
  titleColor: string;
  bulletColor: string;
  bgColor: string;
};

export function BriefingCard({
  briefing,
  userStance,
  category,
  defaultOpen = true,
}: Props) {
  // Show the user's own arguments first (green), then the counter-arguments (amber).
  const yourArguments =
    userStance === "for" ? briefing.caseFor : briefing.caseAgainst;
  const theirArguments =
    userStance === "for" ? briefing.caseAgainst : briefing.caseFor;

  const sections: Section[] = [
    {
      title: "Key facts",
      items: briefing.keyFacts,
      titleColor: "text-muted",
      bulletColor: "text-muted",
      bgColor: "bg-[#f8f6f1]",
    },
    {
      title: "Your strongest arguments",
      items: yourArguments,
      titleColor: "text-[#22513a]",
      bulletColor: "text-foreground",
      bgColor: "bg-[#f0f7f2]",
    },
    {
      title: "Expect these counter-arguments",
      items: theirArguments,
      titleColor: "text-[#725a11]",
      bulletColor: "text-foreground",
      bgColor: "bg-[#fdf7e8]",
    },
  ];

  return (
    <details
      open={defaultOpen}
      className="group rounded-lg border border-border bg-surface shadow-sm"
    >
      <summary className="flex cursor-pointer select-none list-none items-center justify-between px-5 py-4 text-sm font-semibold text-foreground hover:bg-[#f6f3ed] [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
            Prepare yourself
          </span>
          {category ? (
            <span className="rounded border border-border bg-[#f1ede4] px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              {category}
            </span>
          ) : null}
        </span>
        <span className="ml-4 text-muted transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>

      <div className="space-y-3 px-5 pb-5 pt-1">
        {sections.map((section) => (
          <div
            key={section.title}
            className={`rounded-lg p-4 ${section.bgColor}`}
          >
            <p
              className={`mb-2 text-xs font-semibold uppercase tracking-[0.12em] ${section.titleColor}`}
            >
              {section.title}
            </p>
            <ul className="space-y-1.5">
              {section.items.map((item, i) => (
                <li
                  key={i}
                  className={`flex gap-2 text-sm leading-6 ${section.bulletColor}`}
                >
                  <span className="mt-1 shrink-0 text-[10px] text-muted">●</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

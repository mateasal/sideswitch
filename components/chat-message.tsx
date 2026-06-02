import { cn } from "@/lib/utils";

type Props = {
  role: "user" | "opponent";
  speaker: string;
  text: string;
};

export function ChatMessage({ role, speaker, text }: Props) {
  const isUser = role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7",
          isUser
            ? "rounded-br-sm bg-accent text-accent-foreground"
            : "rounded-bl-sm border border-border bg-surface text-foreground",
        )}
      >
        <p
          className={cn(
            "mb-1 text-xs font-semibold uppercase tracking-[0.12em]",
            isUser ? "text-[#cfe0d9]" : "text-muted",
          )}
        >
          {speaker}
        </p>
        <p>{text}</p>
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BriefingCard } from "@/components/briefing-card";
import { StartGameButton } from "@/components/start-game-button";
import { BriefingSchema } from "@/lib/schemas";
import { getTodaysTopic, stanceLabel, userStanceFor } from "@/lib/topics";

export default async function Home() {
  const topic = await getTodaysTopic();
  const userStance = topic ? userStanceFor(topic.aiStance) : "for";
  const briefing = topic?.briefing
    ? BriefingSchema.safeParse(topic.briefing).data ?? null
    : null;

  return (
    <main className="min-h-screen px-5 py-12 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">
            SideSwitch · Daily debate
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Can you change an opinion?
          </h1>
          <p className="text-lg leading-8 text-muted">
            Pick up today&apos;s claim and argue your case turn by turn. The
            opponent pushes back and scores how persuasive you are. Win them
            over before you run out of turns.
          </p>
        </div>

        {topic ? (
          <>
            <Card className="space-y-5 p-6 shadow-sm">
              <Badge className="border-border bg-[#f1ede4] text-muted">
                {topic.category}
              </Badge>
              <p className="text-2xl font-semibold leading-snug text-foreground">
                {topic.claim}
              </p>
              {topic.framing ? (
                <p className="text-sm leading-7 text-muted">{topic.framing}</p>
              ) : null}
              <p className="rounded-lg border border-border bg-[#fbfaf7] p-4 text-sm leading-7 text-foreground">
                You&apos;ll argue{" "}
                <strong>{stanceLabel(userStance, topic.claim)}</strong>.
              </p>
              <StartGameButton />
            </Card>

            {briefing ? (
              <BriefingCard
                briefing={briefing}
                userStance={userStance}
                category={topic.category}
                defaultOpen={true}
              />
            ) : null}
          </>
        ) : (
          <Card className="p-6 text-sm leading-7 text-muted shadow-sm">
            No debate topic is available yet. Seed one with{" "}
            <code className="rounded bg-[#f1ede4] px-1.5 py-0.5">
              npm run seed
            </code>
            .
          </Card>
        )}
      </section>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function StartGameButton({
  topicId,
  label = "Start the debate",
}: {
  topicId?: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(topicId ? { topicId } : {}),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not start the game.");
      }
      router.push(`/play/${payload.slug}`);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not start the game.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button onClick={start} disabled={loading} className="w-full sm:w-auto">
        {loading ? "Starting…" : label}
      </Button>
      {error ? (
        <p className="text-sm font-medium text-[#842f2f]">{error}</p>
      ) : null}
    </div>
  );
}

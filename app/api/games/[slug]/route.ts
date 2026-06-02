import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const game = await prisma.game.findUnique({
    where: { slug },
    include: {
      topic: true,
      turns: { orderBy: { turnNumber: "asc" } },
    },
  });

  if (!game) {
    return NextResponse.json({ error: "Game not found." }, { status: 404 });
  }

  return NextResponse.json({ game });
}

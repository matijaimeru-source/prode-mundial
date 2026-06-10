import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const matches = await prisma.match.findMany({
    orderBy: { startsAt: "asc" },
    include: {
      predictions: {
        where: { userId: session.userId },
      },
    },
  });

  const now = new Date();
  const result = matches.map((match) => ({
    ...match,
    prediction: match.predictions[0] || null,
    isLocked: new Date(match.startsAt) <= now,
    predictions: undefined,
  }));

  return NextResponse.json(result);
}

import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [totalPlayers, totalMatches, totalPredictions, pendingResults] =
    await Promise.all([
      prisma.user.count({ where: { role: "PLAYER", active: true } }),
      prisma.match.count(),
      prisma.prediction.count(),
      prisma.match.count({
        where: { actualGoalsA: null },
      }),
    ]);

  return NextResponse.json({
    totalPlayers,
    totalMatches,
    totalPredictions,
    pendingResults,
  });
}

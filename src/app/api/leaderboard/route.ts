import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    where: { role: "PLAYER", active: true },
    include: {
      predictions: true,
    },
  });

  const leaderboard = users
    .map((user) => {
      const predictions = user.predictions;
      const totalPoints = predictions.reduce((sum, p) => sum + p.points, 0);
      const exact = predictions.filter((p) => p.resultType === "EXACT").length;
      const outcome = predictions.filter(
        (p) => p.resultType === "OUTCOME"
      ).length;
      const wrong = predictions.filter((p) => p.resultType === "WRONG").length;
      const pending = predictions.filter(
        (p) => p.resultType === "PENDING"
      ).length;

      return {
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        points: totalPoints,
        exact,
        outcome,
        wrong,
        pending,
        totalPredictions: predictions.length,
      };
    })
    .sort((a, b) => {
      // 1. Más puntos
      if (b.points !== a.points) return b.points - a.points;
      // 2. Más exactos
      if (b.exact !== a.exact) return b.exact - a.exact;
      // 3. Más aciertos de ganador
      if (b.outcome !== a.outcome) return b.outcome - a.outcome;
      // 4. Menos errados
      if (a.wrong !== b.wrong) return a.wrong - b.wrong;
      // 5. Alfabético
      return a.displayName.localeCompare(b.displayName);
    })
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  return NextResponse.json(leaderboard);
}

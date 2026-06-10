import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { ResultType } from "@/types";
import PlayerHome from "./PlayerHome";

async function getPlayerData(userId: string) {
  const now = new Date();

  const [predictions, matches, allUsers] = await Promise.all([
    prisma.prediction.findMany({ where: { userId } }),
    prisma.match.findMany({
      orderBy: { startsAt: "asc" },
      include: {
        predictions: { where: { userId } },
      },
    }),
    prisma.user.findMany({
      where: { role: "PLAYER", active: true },
      include: { predictions: true },
    }),
  ]);

  // Stats del jugador
  const totalPoints = predictions.reduce((sum, p) => sum + p.points, 0);
  const exact = predictions.filter((p) => p.resultType === "EXACT").length;
  const outcome = predictions.filter((p) => p.resultType === "OUTCOME").length;
  const wrong = predictions.filter((p) => p.resultType === "WRONG").length;
  const pending = predictions.filter((p) => p.resultType === "PENDING").length;

  // Partidos con su predicción y estado de bloqueo (serialize dates for Client Components)
  const matchesWithPredictions = matches.map((m) => ({
    ...m,
    startsAt: m.startsAt.toISOString(),
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
    prediction: m.predictions[0]
      ? {
          ...m.predictions[0],
          resultType: m.predictions[0].resultType as ResultType,
          createdAt: m.predictions[0].createdAt.toISOString(),
          updatedAt: m.predictions[0].updatedAt.toISOString(),
        }
      : null,
    isLocked: new Date(m.startsAt) <= now,
    predictions: undefined,
  }));

  // Próximos partidos disponibles para pronosticar
  const upcoming = matchesWithPredictions.filter(
    (m) => !m.isLocked && !m.prediction
  );

  // Leaderboard
  const leaderboard = allUsers
    .map((user) => {
      const preds = user.predictions;
      return {
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        points: preds.reduce((sum, p) => sum + p.points, 0),
        exact: preds.filter((p) => p.resultType === "EXACT").length,
        outcome: preds.filter((p) => p.resultType === "OUTCOME").length,
        wrong: preds.filter((p) => p.resultType === "WRONG").length,
        pending: preds.filter((p) => p.resultType === "PENDING").length,
        rank: 0,
      };
    })
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.exact !== a.exact) return b.exact - a.exact;
      if (b.outcome !== a.outcome) return b.outcome - a.outcome;
      if (a.wrong !== b.wrong) return a.wrong - b.wrong;
      return a.displayName.localeCompare(b.displayName);
    })
    .map((e, i) => ({ ...e, rank: i + 1 }))
    .slice(0, 5);

  return {
    stats: { totalPoints, exact, outcome, wrong, pending },
    upcoming,
    leaderboard,
    matchesWithPredictions,
  };
}

export default async function PlayerPage() {
  const session = await getSession();
  const data = await getPlayerData(session!.userId);

  return (
    <PlayerHome
      userId={session!.userId}
      displayName={session!.displayName}
      stats={data.stats}
      upcomingMatches={data.upcoming}
      leaderboard={data.leaderboard}
    />
  );
}

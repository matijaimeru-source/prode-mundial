import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { ResultType } from "@/types";
import PlayerMatches from "./PlayerMatches";

async function getMatches(userId: string) {
  const now = new Date();
  const matches = await prisma.match.findMany({
    orderBy: { startsAt: "asc" },
    include: {
      predictions: { where: { userId } },
    },
  });

  return matches.map((m) => ({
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
}

export default async function PlayerMatchesPage() {
  const session = await getSession();
  const matches = await getMatches(session!.userId);

  return <PlayerMatches matches={matches} userId={session!.userId} />;
}

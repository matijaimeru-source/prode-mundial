import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ResultType } from "@/types";
import MatchDetail from "./MatchDetail";

async function getMatchWithPredictions(id: string) {
  const match = await prisma.match.findUnique({
    where: { id },
    include: {
      predictions: {
        include: {
          user: {
            select: { id: true, username: true, displayName: true },
          },
        },
        orderBy: { points: "desc" },
      },
    },
  });

  if (!match) return null;

  // Serialize Date objects for Client Component
  return {
    ...match,
    startsAt: match.startsAt.toISOString(),
    createdAt: match.createdAt.toISOString(),
    updatedAt: match.updatedAt.toISOString(),
    predictions: match.predictions.map((p) => ({
      ...p,
      resultType: p.resultType as ResultType,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
  };
}

export default async function AdminMatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const match = await getMatchWithPredictions(params.id);
  if (!match) notFound();
  return <MatchDetail match={match} />;
}

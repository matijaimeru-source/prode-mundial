import { prisma } from "@/lib/prisma";
import MatchesManagement from "./MatchesManagement";

async function getMatches() {
  const raw = await prisma.match.findMany({
    orderBy: { startsAt: "asc" },
    include: { _count: { select: { predictions: true } } },
  });
  // Serialize Date objects for Client Component compatibility
  return raw.map((m) => ({
    ...m,
    startsAt: m.startsAt.toISOString(),
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  }));
}

export default async function AdminMatchesPage() {
  const matches = await getMatches();
  return <MatchesManagement initialMatches={matches} />;
}

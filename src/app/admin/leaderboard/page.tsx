import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { LeaderboardEntry } from "@/types";
import ResetPanel from "./ResetPanel";

async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const users = await prisma.user.findMany({
    where: { role: "PLAYER", active: true },
    include: { predictions: true },
  });

  return users
    .map((user) => {
      const predictions = user.predictions;
      const points = predictions.reduce((sum, p) => sum + p.points, 0);
      const exact = predictions.filter((p) => p.resultType === "EXACT").length;
      const outcome = predictions.filter((p) => p.resultType === "OUTCOME").length;
      const wrong = predictions.filter((p) => p.resultType === "WRONG").length;
      const pending = predictions.filter((p) => p.resultType === "PENDING").length;

      return {
        rank: 0,
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        points,
        exact,
        outcome,
        wrong,
        pending,
      };
    })
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.exact !== a.exact) return b.exact - a.exact;
      if (b.outcome !== a.outcome) return b.outcome - a.outcome;
      if (a.wrong !== b.wrong) return a.wrong - b.wrong;
      return a.displayName.localeCompare(b.displayName);
    })
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

export default async function AdminLeaderboardPage() {
  const leaderboard = await getLeaderboard();

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Tabla de posiciones</h1>
        <p className="text-gray-500 text-sm">{leaderboard.length} jugadores</p>
      </div>

      <Card>
        <LeaderboardTable entries={leaderboard} />
      </Card>

      <ResetPanel />
    </div>
  );
}

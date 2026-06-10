import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { LeaderboardEntry } from "@/types";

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

export default async function PlayerLeaderboardPage() {
  const session = await getSession();
  const leaderboard = await getLeaderboard();

  const myEntry = leaderboard.find((e) => e.userId === session!.userId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Tabla de posiciones</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {leaderboard.length} jugadores
        </p>
      </div>

      {/* Tu posición */}
      {myEntry && (
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-2xl p-4">
          <div className="text-xs font-semibold text-green-200 mb-1">Tu posición</div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-2xl font-black">
                {myEntry.rank <= 3
                  ? ["🥇", "🥈", "🥉"][myEntry.rank - 1]
                  : `#${myEntry.rank}`}
              </div>
              <div>
                <div className="font-bold text-lg leading-tight">{myEntry.displayName}</div>
                <div className="text-green-200 text-xs">Puesto #{myEntry.rank}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black">{myEntry.points}</div>
              <div className="text-green-200 text-xs">puntos</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-white/20">
            <div className="text-center">
              <div className="text-xl font-black">{myEntry.exact}</div>
              <div className="text-xs text-green-200">Exactos</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-black">{myEntry.outcome}</div>
              <div className="text-xs text-green-200">Aciertos</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-black">{myEntry.wrong}</div>
              <div className="text-xs text-green-200">Errados</div>
            </div>
          </div>
        </div>
      )}

      {/* Tabla completa */}
      <Card>
        <LeaderboardTable
          entries={leaderboard}
          currentUserId={session!.userId}
        />
      </Card>

      {/* Leyenda de puntos */}
      <Card className="bg-amber-50 border border-amber-100">
        <h3 className="font-bold text-amber-800 text-sm mb-2">Sistema de puntos</h3>
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-green-600 font-bold">3 pts</span>
            <span className="text-gray-600">Resultado exacto</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-bold">1 pt</span>
            <span className="text-gray-600">Acertó ganador o empate</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-red-500 font-bold">0 pts</span>
            <span className="text-gray-600">No acertó</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

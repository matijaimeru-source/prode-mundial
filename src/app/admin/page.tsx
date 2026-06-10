import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/Card";
import Link from "next/link";

async function getStats() {
  const [totalPlayers, totalMatches, totalPredictions, pendingResults] =
    await Promise.all([
      prisma.user.count({ where: { role: "PLAYER", active: true } }),
      prisma.match.count(),
      prisma.prediction.count(),
      prisma.match.count({ where: { actualGoalsA: null } }),
    ]);
  return { totalPlayers, totalMatches, totalPredictions, pendingResults };
}

async function getRecentMatches() {
  return prisma.match.findMany({
    orderBy: { startsAt: "asc" },
    take: 5,
    include: { _count: { select: { predictions: true } } },
  });
}

export default async function AdminDashboard() {
  const [stats, matches] = await Promise.all([getStats(), getRecentMatches()]);

  const statCards = [
    {
      label: "Jugadores activos",
      value: stats.totalPlayers,
      icon: "👥",
      color: "bg-blue-50 text-blue-700",
      href: "/admin/users",
    },
    {
      label: "Partidos cargados",
      value: stats.totalMatches,
      icon: "⚽",
      color: "bg-green-50 text-green-700",
      href: "/admin/matches",
    },
    {
      label: "Pronósticos hechos",
      value: stats.totalPredictions,
      icon: "📝",
      color: "bg-purple-50 text-purple-700",
      href: "/admin/matches",
    },
    {
      label: "Sin resultado",
      value: stats.pendingResults,
      icon: "⏳",
      color: stats.pendingResults > 0 ? "bg-amber-50 text-amber-700" : "bg-gray-50 text-gray-500",
      href: "/admin/matches",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Resumen del prode
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${card.color}`}
              >
                {card.icon}
              </div>
              <div className="text-3xl font-black text-gray-900">
                {card.value}
              </div>
              <div className="text-xs text-gray-500 font-medium mt-0.5 leading-tight">
                {card.label}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Acciones rápidas */}
      <Card>
        <h2 className="font-bold text-gray-800 mb-4">Acciones rápidas</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Link
            href="/admin/matches"
            className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-800 font-semibold text-sm px-4 py-3 rounded-xl transition-colors"
          >
            <span className="text-lg">⚽</span>
            <span>Cargar resultado</span>
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold text-sm px-4 py-3 rounded-xl transition-colors"
          >
            <span className="text-lg">👤</span>
            <span>Nuevo jugador</span>
          </Link>
          <Link
            href="/admin/leaderboard"
            className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-sm px-4 py-3 rounded-xl transition-colors"
          >
            <span className="text-lg">🏆</span>
            <span>Ver posiciones</span>
          </Link>
        </div>
      </Card>

      {/* Próximos partidos sin resultado */}
      {matches.filter((m) => m.actualGoalsA === null).length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">
              Partidos sin resultado
            </h2>
            <Link
              href="/admin/matches"
              className="text-sm text-green-600 font-semibold hover:underline"
            >
              Ver todos →
            </Link>
          </div>
          <div className="space-y-2">
            {matches
              .filter((m) => m.actualGoalsA === null)
              .map((match) => (
                <Link
                  key={match.id}
                  href={`/admin/matches/${match.id}`}
                  className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-xl hover:bg-amber-100 transition-colors"
                >
                  <div>
                    <div className="font-semibold text-sm text-gray-800">
                      {match.teamAFlag} {match.teamA} vs {match.teamBFlag}{" "}
                      {match.teamB}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {new Date(match.startsAt).toLocaleDateString("es-AR", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" · "}
                      {match._count.predictions} pronóstico
                      {match._count.predictions !== 1 ? "s" : ""}
                    </div>
                  </div>
                  <span className="text-amber-500 font-bold text-sm">
                    ⏳
                  </span>
                </Link>
              ))}
          </div>
        </Card>
      )}
    </div>
  );
}

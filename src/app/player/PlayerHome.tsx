"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { MatchCard } from "@/components/MatchCard";
import { PredictionForm } from "@/components/PredictionForm";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { Toast } from "@/components/Toast";
import { Match, Prediction, LeaderboardEntry } from "@/types";

interface PlayerStats {
  totalPoints: number;
  exact: number;
  outcome: number;
  wrong: number;
  pending: number;
}

interface MatchWithPrediction extends Match {
  prediction: Prediction | null;
  isLocked: boolean;
}

interface PlayerHomeProps {
  userId: string;
  displayName: string;
  stats: PlayerStats;
  upcomingMatches: MatchWithPrediction[];
  leaderboard: LeaderboardEntry[];
}

export default function PlayerHome({
  userId,
  displayName,
  stats,
  upcomingMatches,
  leaderboard,
}: PlayerHomeProps) {
  const router = useRouter();
  const [predictingMatch, setPredictingMatch] = useState<Match | null>(null);
  const [editingPrediction, setEditingPrediction] = useState<{
    match: Match;
    prediction: Prediction;
  } | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  function onPredictionSuccess(prediction: Prediction) {
    setPredictingMatch(null);
    setEditingPrediction(null);
    setToast({ msg: "¡Pronóstico guardado! 🎯", type: "success" });
    router.refresh();
  }

  const statCards = [
    { label: "Puntos", value: stats.totalPoints, color: "text-amber-600", bg: "bg-amber-50", icon: "⭐" },
    { label: "Exactos", value: stats.exact, color: "text-green-700", bg: "bg-green-50", icon: "🎯" },
    { label: "Aciertos", value: stats.outcome, color: "text-blue-700", bg: "bg-blue-50", icon: "✓" },
    { label: "Pendientes", value: stats.pending, color: "text-gray-600", bg: "bg-gray-50", icon: "⏳" },
  ];

  return (
    <div className="space-y-5">
      {/* Saludo */}
      <div>
        <h1 className="text-2xl font-black text-gray-900">
          ¡Hola, {displayName.split(" ")[0]}! 👋
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Acá está tu prode del Mundial
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`${card.bg} rounded-2xl p-3 text-center`}
          >
            <div className="text-xl mb-0.5">{card.icon}</div>
            <div className={`text-2xl font-black ${card.color}`}>{card.value}</div>
            <div className="text-xs text-gray-500 font-medium leading-tight mt-0.5">
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Pronósticos pendientes */}
      {upcomingMatches.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">
              Pronósticos disponibles
            </h2>
            <Link
              href="/player/matches"
              className="text-sm text-green-600 font-semibold hover:underline"
            >
              Ver todos →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingMatches.slice(0, 3).map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                prediction={match.prediction}
                onPredict={(m) => setPredictingMatch(m)}
              />
            ))}
            {upcomingMatches.length > 3 && (
              <Link
                href="/player/matches"
                className="block text-center text-sm text-green-600 font-semibold py-2 hover:underline"
              >
                Ver {upcomingMatches.length - 3} partidos más →
              </Link>
            )}
          </div>
        </div>
      )}

      {upcomingMatches.length === 0 && (
        <Card className="text-center py-6">
          <div className="text-3xl mb-2">🎉</div>
          <p className="font-semibold text-gray-700">Todos tus pronósticos están cargados</p>
          <p className="text-sm text-gray-400 mt-1">
            <Link href="/player/matches" className="text-green-600 hover:underline">
              Ver todos los partidos →
            </Link>
          </p>
        </Card>
      )}

      {/* Tabla de posiciones (preview) */}
      {leaderboard.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">Top posiciones</h2>
            <Link
              href="/player/leaderboard"
              className="text-sm text-green-600 font-semibold hover:underline"
            >
              Ver completa →
            </Link>
          </div>
          <Card>
            <LeaderboardTable
              entries={leaderboard}
              currentUserId={userId}
              compact
            />
          </Card>
        </div>
      )}

      {/* Modal de pronóstico */}
      {predictingMatch && (
        <PredictionForm
          match={predictingMatch}
          onSuccess={onPredictionSuccess}
          onCancel={() => setPredictingMatch(null)}
        />
      )}

      {editingPrediction && (
        <PredictionForm
          match={editingPrediction.match}
          prediction={editingPrediction.prediction}
          onSuccess={onPredictionSuccess}
          onCancel={() => setEditingPrediction(null)}
        />
      )}

      {toast && (
        <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

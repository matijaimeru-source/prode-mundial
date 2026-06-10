"use client";

import { Match, Prediction } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn, formatDate, formatTime, isMatchLocked } from "@/lib/utils";
import { getResultTypeLabel, getResultTypeBadgeClass } from "@/lib/scoring";

interface MatchCardProps {
  match: Match;
  prediction?: Prediction | null;
  onPredict?: (match: Match) => void;
  onEdit?: (match: Match, prediction: Prediction) => void;
  showResult?: boolean;
}

const teamColors: Record<string, string> = {
  ARGENTINA: "from-blue-50 to-white border-blue-200",
  PARAGUAY: "from-red-50 to-white border-red-200",
  BOTH: "from-green-50 to-white border-green-200",
  OTHER: "from-gray-50 to-white border-gray-200",
};

const teamAccent: Record<string, string> = {
  ARGENTINA: "text-blue-700 bg-blue-600",
  PARAGUAY: "text-red-700 bg-red-600",
  BOTH: "text-green-700 bg-green-600",
  OTHER: "text-gray-700 bg-gray-600",
};

export function MatchCard({
  match,
  prediction,
  onPredict,
  onEdit,
  showResult = true,
}: MatchCardProps) {
  const locked = isMatchLocked(match.startsAt);
  const hasResult =
    match.actualGoalsA !== null && match.actualGoalsB !== null;
  const relatedTeam = match.relatedTeam || "BOTH";

  const cardBorder = teamColors[relatedTeam] || teamColors.BOTH;

  return (
    <Card
      padding="none"
      className={cn(
        "bg-gradient-to-br border overflow-hidden",
        cardBorder
      )}
    >
      {/* Header del partido */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Badge
            variant={
              relatedTeam === "ARGENTINA"
                ? "blue"
                : relatedTeam === "PARAGUAY"
                ? "red"
                : "green"
            }
          >
            {match.phase}
          </Badge>
        </div>
        <div className="text-xs text-gray-500 font-medium">
          {formatDate(match.startsAt)} · {formatTime(match.startsAt)}
        </div>
      </div>

      {/* Equipos y marcador */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        {/* Equipo A */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="text-3xl sm:text-4xl leading-none">
            {match.teamAFlag || "⚽"}
          </div>
          <div className="text-sm font-bold text-gray-800 text-center leading-tight">
            {match.teamA}
          </div>
        </div>

        {/* Marcador */}
        <div className="flex flex-col items-center gap-1">
          {hasResult && showResult ? (
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-gray-900">
                {match.actualGoalsA}
              </span>
              <span className="text-gray-400 font-bold">-</span>
              <span className="text-2xl font-black text-gray-900">
                {match.actualGoalsB}
              </span>
            </div>
          ) : locked ? (
            <div className="flex flex-col items-center">
              <span className="text-xl">🔒</span>
              <span className="text-xs text-gray-500 font-medium mt-0.5">
                {hasResult ? "Finalizado" : "En juego"}
              </span>
            </div>
          ) : (
            <div className="text-gray-400 font-bold text-lg">VS</div>
          )}
        </div>

        {/* Equipo B */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="text-3xl sm:text-4xl leading-none">
            {match.teamBFlag || "⚽"}
          </div>
          <div className="text-sm font-bold text-gray-800 text-center leading-tight">
            {match.teamB}
          </div>
        </div>
      </div>

      {/* Predicción del usuario */}
      {prediction && (
        <div className="px-4 pb-3">
          <div className="bg-white/70 rounded-xl p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Tu pronóstico:</span>
              <span className="font-bold text-gray-900">
                {prediction.predictedGoalsA} - {prediction.predictedGoalsB}
              </span>
            </div>
            {hasResult ? (
              <span
                className={cn(
                  "text-xs font-semibold px-2 py-0.5 rounded-full border",
                  getResultTypeBadgeClass(prediction.resultType)
                )}
              >
                {prediction.points > 0 ? `+${prediction.points} pts` : "0 pts"}{" "}
                · {getResultTypeLabel(prediction.resultType)}
              </span>
            ) : !locked && onEdit ? (
              <button
                onClick={() => onEdit(match, prediction)}
                className="text-xs font-semibold text-green-600 hover:text-green-800 underline"
              >
                Editar
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* Acción: Cargar pronóstico */}
      {!prediction && !locked && onPredict && (
        <div className="px-4 pb-4">
          <button
            onClick={() => onPredict(match)}
            className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
          >
            Cargar pronóstico
          </button>
        </div>
      )}

      {!prediction && locked && !hasResult && (
        <div className="px-4 pb-3">
          <p className="text-xs text-center text-gray-400 italic">
            Sin pronóstico · Partido en curso
          </p>
        </div>
      )}

      {!prediction && hasResult && (
        <div className="px-4 pb-3">
          <p className="text-xs text-center text-gray-400 italic">
            No cargaste pronóstico · 0 pts
          </p>
        </div>
      )}
    </Card>
  );
}

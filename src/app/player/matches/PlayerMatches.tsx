"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MatchCard } from "@/components/MatchCard";
import { PredictionForm } from "@/components/PredictionForm";
import { EmptyState } from "@/components/EmptyState";
import { Toast } from "@/components/Toast";
import { Match, Prediction } from "@/types";

interface MatchWithPrediction extends Match {
  prediction: Prediction | null;
  isLocked: boolean;
}

interface PlayerMatchesProps {
  matches: MatchWithPrediction[];
  userId: string;
}

type FilterType = "all" | "pending" | "done" | "finished";

export default function PlayerMatches({ matches, userId }: PlayerMatchesProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>("all");
  const [predictingMatch, setPredictingMatch] = useState<Match | null>(null);
  const [editingState, setEditingState] = useState<{
    match: Match;
    prediction: Prediction;
  } | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const filtered = matches.filter((m) => {
    if (filter === "pending") return !m.isLocked && !m.prediction;
    if (filter === "done") return !!m.prediction || m.isLocked;
    if (filter === "finished") return m.actualGoalsA !== null;
    return true;
  });

  function onPredictionSuccess(prediction: Prediction) {
    setPredictingMatch(null);
    setEditingState(null);
    setToast({ msg: "¡Pronóstico guardado! 🎯", type: "success" });
    router.refresh();
  }

  const filterButtons: { key: FilterType; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "pending", label: "Pendientes" },
    { key: "done", label: "Cargados" },
    { key: "finished", label: "Finalizados" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Partidos</h1>
        <p className="text-gray-500 text-sm mt-0.5">{matches.length} partidos en total</p>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setFilter(btn.key)}
            className={`shrink-0 text-sm font-semibold px-4 py-2 rounded-xl transition-colors ${
              filter === btn.key
                ? "bg-green-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Lista de partidos */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="⚽"
          title="No hay partidos"
          description="No encontramos partidos con ese filtro"
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              prediction={match.prediction}
              onPredict={(m) => setPredictingMatch(m)}
              onEdit={(m, p) => setEditingState({ match: m, prediction: p })}
            />
          ))}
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

      {editingState && (
        <PredictionForm
          match={editingState.match}
          prediction={editingState.prediction}
          onSuccess={onPredictionSuccess}
          onCancel={() => setEditingState(null)}
        />
      )}

      {toast && (
        <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Match, Prediction } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface PredictionFormProps {
  match: Match;
  prediction?: Prediction | null;
  onSuccess: (prediction: Prediction) => void;
  onCancel: () => void;
}

export function PredictionForm({
  match,
  prediction,
  onSuccess,
  onCancel,
}: PredictionFormProps) {
  const [goalsA, setGoalsA] = useState(
    prediction ? String(prediction.predictedGoalsA) : ""
  );
  const [goalsB, setGoalsB] = useState(
    prediction ? String(prediction.predictedGoalsB) : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function validateGoals(val: string): boolean {
    const n = Number(val);
    return val !== "" && Number.isInteger(n) && n >= 0 && n <= 99;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!validateGoals(goalsA) || !validateGoals(goalsB)) {
      setError("Ingresá goles válidos (números enteros entre 0 y 99)");
      return;
    }

    setLoading(true);

    try {
      let res: Response;

      if (prediction) {
        // Editar predicción existente
        res = await fetch(`/api/player/predictions/${prediction.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            predictedGoalsA: Number(goalsA),
            predictedGoalsB: Number(goalsB),
          }),
        });
      } else {
        // Nueva predicción
        res = await fetch("/api/player/predictions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchId: match.id,
            predictedGoalsA: Number(goalsA),
            predictedGoalsB: Number(goalsB),
          }),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error al guardar");
        return;
      }

      onSuccess(data);
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl animate-slide-up">
        {/* Handle para mobile */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        <div className="p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-1">
            {prediction ? "Editar pronóstico" : "Cargar pronóstico"}
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            {match.teamAFlag} {match.teamA} vs {match.teamBFlag} {match.teamB}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <Input
                  label={`${match.teamA}`}
                  type="number"
                  min="0"
                  max="99"
                  step="1"
                  value={goalsA}
                  onChange={(e) => setGoalsA(e.target.value)}
                  placeholder="0"
                  className="text-center text-2xl font-bold"
                  inputMode="numeric"
                />
              </div>
              <div className="pb-3 text-2xl font-bold text-gray-300">—</div>
              <div className="flex-1">
                <Input
                  label={`${match.teamB}`}
                  type="number"
                  min="0"
                  max="99"
                  step="1"
                  value={goalsB}
                  onChange={(e) => setGoalsB(e.target.value)}
                  placeholder="0"
                  className="text-center text-2xl font-bold"
                  inputMode="numeric"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={onCancel}
                className="flex-1"
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="flex-1"
                loading={loading}
              >
                {prediction ? "Guardar cambios" : "Guardar pronóstico"}
              </Button>
            </div>
          </form>

          <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl p-3">
            <p className="text-xs text-amber-700 font-medium text-center">
              🏆 Exacto: 3 pts · Ganador/empate: 1 pt · Errado: 0 pts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

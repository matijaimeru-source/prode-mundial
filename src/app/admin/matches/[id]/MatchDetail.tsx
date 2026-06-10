"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/Toast";
import { formatDateTime, cn } from "@/lib/utils";
import { getResultTypeLabel } from "@/lib/scoring";
import type { ResultType } from "@/types";

interface User {
  id: string;
  username: string;
  displayName: string;
}

interface PredictionWithUser {
  id: string;
  userId: string;
  matchId: string;
  predictedGoalsA: number;
  predictedGoalsB: number;
  points: number;
  resultType: ResultType;
  createdAt: string;
  updatedAt: string;
  user: User;
}

interface MatchDetailProps {
  match: {
    id: string;
    teamA: string;
    teamB: string;
    teamAFlag: string | null;
    teamBFlag: string | null;
    startsAt: string; // serialized ISO string from server
    phase: string;
    relatedTeam: string;
    actualGoalsA: number | null;
    actualGoalsB: number | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    predictions: PredictionWithUser[];
  };
}

export default function MatchDetail({ match }: MatchDetailProps) {
  const router = useRouter();
  const [goalsA, setGoalsA] = useState(
    match.actualGoalsA !== null ? String(match.actualGoalsA) : ""
  );
  const [goalsB, setGoalsB] = useState(
    match.actualGoalsB !== null ? String(match.actualGoalsB) : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const hasResult = match.actualGoalsA !== null;

  async function handleSaveResult(e: FormEvent) {
    e.preventDefault();
    setError("");

    const gA = Number(goalsA);
    const gB = Number(goalsB);

    if (goalsA === "" || goalsB === "") {
      setError("Ingresá los goles de ambos equipos");
      return;
    }
    if (!Number.isInteger(gA) || !Number.isInteger(gB) || gA < 0 || gB < 0) {
      setError("Los goles deben ser números enteros no negativos");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/matches/${match.id}/result`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actualGoalsA: gA, actualGoalsB: gB }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al guardar resultado");
        return;
      }
      setToast({ msg: "Resultado guardado y puntos calculados ✓", type: "success" });
      setTimeout(() => router.refresh(), 1500);
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleClearResult() {
    if (!confirm("¿Borrás el resultado? Esto resetea todos los puntos del partido.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/matches/${match.id}/result`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setToast({ msg: "Resultado borrado", type: "success" });
      setTimeout(() => router.refresh(), 1000);
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  const resultTypeBadgeVariant = (rt: ResultType): "exact" | "outcome" | "wrong" | "pending" => {
    if (rt === "EXACT") return "exact";
    if (rt === "OUTCOME") return "outcome";
    if (rt === "WRONG") return "wrong";
    return "pending";
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/matches"
          className="text-sm text-gray-500 hover:text-gray-700 font-medium"
        >
          ← Partidos
        </Link>
      </div>

      {/* Info del partido */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant={hasResult ? "green" : "yellow"}>
            {hasResult ? "Finalizado" : new Date(match.startsAt) <= new Date() ? "En curso" : "Próximo"}
          </Badge>
          <span className="text-xs text-gray-400">{match.phase}</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex-1 text-center">
            <div className="text-4xl">{match.teamAFlag || "⚽"}</div>
            <div className="font-bold text-gray-900 mt-1">{match.teamA}</div>
          </div>
          {hasResult ? (
            <div className="text-3xl font-black text-gray-900 px-4">
              {match.actualGoalsA} – {match.actualGoalsB}
            </div>
          ) : (
            <div className="text-gray-300 font-bold text-2xl px-4">VS</div>
          )}
          <div className="flex-1 text-center">
            <div className="text-4xl">{match.teamBFlag || "⚽"}</div>
            <div className="font-bold text-gray-900 mt-1">{match.teamB}</div>
          </div>
        </div>

        <p className="text-sm text-gray-500 text-center">
          {formatDateTime(match.startsAt)}
        </p>
      </Card>

      {/* Cargar / editar resultado */}
      <Card>
        <h2 className="font-bold text-gray-800 mb-4">
          {hasResult ? "Modificar resultado" : "Cargar resultado"}
        </h2>
        <form onSubmit={handleSaveResult}>
          <div className="flex items-end gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                {match.teamAFlag} {match.teamA}
              </label>
              <input
                type="number"
                min="0"
                max="99"
                step="1"
                inputMode="numeric"
                value={goalsA}
                onChange={(e) => setGoalsA(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-2xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0"
              />
            </div>
            <div className="pb-3 text-2xl font-bold text-gray-300">–</div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                {match.teamBFlag} {match.teamB}
              </label>
              <input
                type="number"
                min="0"
                max="99"
                step="1"
                inputMode="numeric"
                value={goalsB}
                onChange={(e) => setGoalsB(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-2xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</p>
          )}

          <div className="flex gap-3">
            {hasResult && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleClearResult}
                disabled={loading}
                className="flex-1"
              >
                Borrar resultado
              </Button>
            )}
            <Button type="submit" loading={loading} className="flex-1">
              {hasResult ? "Actualizar resultado" : "Guardar resultado"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Pronósticos de los jugadores */}
      <Card>
        <h2 className="font-bold text-gray-800 mb-4">
          Pronósticos ({match.predictions.length})
        </h2>

        {match.predictions.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">
            Nadie cargó pronóstico para este partido
          </p>
        ) : (
          <div className="space-y-2">
            {match.predictions.map((pred) => (
              <div
                key={pred.id}
                className={cn(
                  "flex items-center justify-between gap-3 p-3 rounded-xl border",
                  pred.resultType === "EXACT"
                    ? "bg-green-50 border-green-100"
                    : pred.resultType === "OUTCOME"
                    ? "bg-blue-50 border-blue-100"
                    : pred.resultType === "WRONG"
                    ? "bg-red-50 border-red-100"
                    : "bg-gray-50 border-gray-100"
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-gray-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {pred.user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-gray-900 truncate">
                      {pred.user.displayName}
                    </div>
                    <div className="text-xs text-gray-400">
                      Pronóstico: {pred.predictedGoalsA} – {pred.predictedGoalsB}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={resultTypeBadgeVariant(pred.resultType)}>
                    {getResultTypeLabel(pred.resultType)}
                  </Badge>
                  {hasResult && (
                    <span
                      className={cn(
                        "font-bold text-sm",
                        pred.points === 3
                          ? "text-green-700"
                          : pred.points === 1
                          ? "text-blue-700"
                          : "text-gray-400"
                      )}
                    >
                      {pred.points} pts
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {toast && (
        <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

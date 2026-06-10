"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/Toast";
import { Match } from "@/types";
import { formatDateTime, toLocalDatetimeString } from "@/lib/utils";

// Uses string dates (serialized from server page)
type MatchWithCount = Match & { _count: { predictions: number } };

interface MatchesManagementProps {
  initialMatches: MatchWithCount[];
}

const relatedTeamOptions = [
  { value: "ARGENTINA", label: "🇦🇷 Argentina" },
  { value: "PARAGUAY", label: "🇵🇾 Paraguay" },
  { value: "BOTH", label: "🇦🇷🇵🇾 Ambas" },
  { value: "OTHER", label: "🌍 Otro" },
];

const phaseOptions = [
  "Fase de grupos",
  "Octavos de final",
  "Cuartos de final",
  "Semifinal",
  "Tercer puesto",
  "Final",
];

function defaultForm() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(20, 0, 0, 0);
  return {
    teamA: "",
    teamB: "",
    teamAFlag: "",
    teamBFlag: "",
    startsAt: toLocalDatetimeString(tomorrow),
    phase: "Fase de grupos",
    relatedTeam: "BOTH",
  };
}

export default function MatchesManagement({ initialMatches }: MatchesManagementProps) {
  const [matches, setMatches] = useState<MatchWithCount[]>(initialMatches);
  const [showCreate, setShowCreate] = useState(false);
  const [editMatch, setEditMatch] = useState<MatchWithCount | null>(null);
  const [form, setForm] = useState(defaultForm());
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  function openCreate() {
    setForm(defaultForm());
    setFormError("");
    setShowCreate(true);
    setEditMatch(null);
  }

  function openEdit(match: MatchWithCount) {
    setForm({
      teamA: match.teamA,
      teamB: match.teamB,
      teamAFlag: match.teamAFlag || "",
      teamBFlag: match.teamBFlag || "",
      startsAt: toLocalDatetimeString(new Date(match.startsAt)),
      phase: match.phase,
      relatedTeam: match.relatedTeam,
    });
    setFormError("");
    setEditMatch(match);
    setShowCreate(false);
  }

  function closeModal() {
    setShowCreate(false);
    setEditMatch(null);
    setFormError("");
  }

  function setField(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.teamA || !form.teamB || !form.startsAt || !form.phase || !form.relatedTeam) {
      setFormError("Completá todos los campos obligatorios");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Error al crear partido");
        return;
      }
      setMatches(
        [...matches, { ...data, _count: { predictions: 0 } }].sort(
          (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
        )
      );
      closeModal();
      setToast({ msg: "Partido creado", type: "success" });
    } catch {
      setFormError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(e: FormEvent) {
    e.preventDefault();
    if (!editMatch) return;
    setFormError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/matches/${editMatch.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Error al actualizar");
        return;
      }
      setMatches(
        matches
          .map((m) =>
            m.id === editMatch.id ? { ...data, _count: m._count } : m
          )
          .sort(
            (a, b) =>
              new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
          )
      );
      closeModal();
      setToast({ msg: "Partido actualizado", type: "success" });
    } catch {
      setFormError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(match: MatchWithCount) {
    if (
      !confirm(
        `¿Eliminás el partido ${match.teamA} vs ${match.teamB}? Esto borra también todos los pronósticos.`
      )
    )
      return;
    try {
      const res = await fetch(`/api/admin/matches/${match.id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setMatches(matches.filter((m) => m.id !== match.id));
      setToast({ msg: "Partido eliminado", type: "success" });
    } catch {
      setToast({ msg: "Error al eliminar", type: "error" });
    }
  }

  const getStatusBadge = (match: MatchWithCount) => {
    if (match.actualGoalsA !== null) {
      return <Badge variant="green">Finalizado ✓</Badge>;
    }
    if (new Date(match.startsAt) <= new Date()) {
      return <Badge variant="yellow">En curso ⏱</Badge>;
    }
    return <Badge variant="gray">Próximo</Badge>;
  };

  const MatchForm = ({ onSubmit }: { onSubmit: (e: FormEvent) => void }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Equipo A *" value={form.teamA} onChange={(e) => setField("teamA", e.target.value)} placeholder="Argentina" />
        <Input label="Equipo B *" value={form.teamB} onChange={(e) => setField("teamB", e.target.value)} placeholder="Brasil" />
        <Input label="Bandera A (emoji)" value={form.teamAFlag} onChange={(e) => setField("teamAFlag", e.target.value)} placeholder="🇦🇷" />
        <Input label="Bandera B (emoji)" value={form.teamBFlag} onChange={(e) => setField("teamBFlag", e.target.value)} placeholder="🇧🇷" />
      </div>
      <Input label="Fecha y hora *" type="datetime-local" value={form.startsAt} onChange={(e) => setField("startsAt", e.target.value)} />
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-gray-700">Fase *</label>
        <select
          value={form.phase}
          onChange={(e) => setField("phase", e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {phaseOptions.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-gray-700">Selección relacionada *</label>
        <select
          value={form.relatedTeam}
          onChange={(e) => setField("relatedTeam", e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {relatedTeamOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      {formError && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>}
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">Cancelar</Button>
        <Button type="submit" loading={loading} className="flex-1">
          {editMatch ? "Guardar cambios" : "Crear partido"}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Partidos</h1>
          <p className="text-gray-500 text-sm">{matches.length} partidos cargados</p>
        </div>
        <Button onClick={openCreate}>+ Nuevo partido</Button>
      </div>

      <div className="space-y-3">
        {matches.length === 0 && (
          <Card>
            <p className="text-center text-gray-400 py-8">No hay partidos. ¡Creá el primero!</p>
          </Card>
        )}
        {matches.map((match) => (
          <Card key={match.id} padding="none" className="overflow-hidden">
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {getStatusBadge(match)}
                    <span className="text-xs text-gray-400">{match.phase}</span>
                  </div>
                  <div className="font-bold text-gray-900">
                    {match.teamAFlag} {match.teamA} vs {match.teamBFlag} {match.teamB}
                  </div>
                  <div className="text-sm text-gray-500 mt-0.5">
                    {formatDateTime(match.startsAt)}
                    {match.actualGoalsA !== null && (
                      <span className="ml-2 font-semibold text-green-700">
                        {match.actualGoalsA} - {match.actualGoalsB}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {match._count.predictions} pronóstico{match._count.predictions !== 1 ? "s" : ""}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <Link
                    href={`/admin/matches/${match.id}`}
                    className="text-xs font-semibold text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors text-center"
                  >
                    {match.actualGoalsA !== null ? "Ver detalle" : "Cargar resultado"}
                  </Link>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(match)}>
                    ✏️ Editar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(match)} className="text-red-500 hover:text-red-700">
                    🗑️ Borrar
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Modals */}
      {(showCreate || editMatch) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-slide-up my-auto">
            <h2 className="text-xl font-bold mb-5">
              {editMatch ? "Editar partido" : "Nuevo partido"}
            </h2>
            <MatchForm onSubmit={editMatch ? handleEdit : handleCreate} />
          </div>
        </div>
      )}

      {toast && (
        <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/Toast";

export default function ResetPanel() {
  const router = useRouter();
  const [showReset, setShowReset] = useState(false);
  const [resetType, setResetType] = useState<"predictions" | "all">("predictions");
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    if (confirmText !== "CONFIRMAR RESET") return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: resetType, confirmText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({ msg: data.error || "Error al resetear", type: "error" });
        return;
      }
      setToast({ msg: data.message, type: "success" });
      setShowReset(false);
      setConfirmText("");
      setTimeout(() => router.refresh(), 1500);
    } catch {
      setToast({ msg: "Error de conexión", type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Card className="border border-red-100 bg-red-50">
        <h2 className="font-bold text-red-800 mb-2">Zona de peligro</h2>
        <p className="text-sm text-red-600 mb-4">
          Estas acciones son irreversibles. Úsalas con cuidado.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="danger"
            size="sm"
            onClick={() => { setResetType("predictions"); setShowReset(true); setConfirmText(""); }}
          >
            Resetear pronósticos y resultados
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => { setResetType("all"); setShowReset(true); setConfirmText(""); }}
            className="bg-red-800 hover:bg-red-900"
          >
            Borrar todo (jugadores + partidos)
          </Button>
        </div>
      </Card>

      {showReset && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-slide-up">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">⚠️</div>
              <h2 className="text-xl font-black text-red-700">¡Acción irreversible!</h2>
              <p className="text-sm text-gray-600 mt-2">
                {resetType === "predictions"
                  ? "Esto borrará todos los pronósticos y resultados de partidos."
                  : "Esto borrará todos los jugadores, partidos y pronósticos."}
              </p>
            </div>

            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Escribí exactamente: <span className="font-mono text-red-600">CONFIRMAR RESET</span>
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="CONFIRMAR RESET"
                  autoComplete="off"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowReset(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="danger"
                  className="flex-1"
                  disabled={confirmText !== "CONFIRMAR RESET" || loading}
                  loading={loading}
                >
                  Confirmar reset
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />
      )}
    </>
  );
}

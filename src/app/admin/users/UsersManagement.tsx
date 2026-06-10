"use client";

import { useState, type FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/Toast";

// Matches the serialized (string dates) shape from the server page
interface SerializedUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UsersManagementProps {
  initialUsers: SerializedUser[];
}

type ModalType = "create" | "edit" | "pin" | null;

export default function UsersManagement({ initialUsers }: UsersManagementProps) {
  const [users, setUsers] = useState<SerializedUser[]>(initialUsers);
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedUser, setSelectedUser] = useState<SerializedUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // Form state
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [pin, setPin] = useState("");

  function openCreate() {
    setUsername("");
    setDisplayName("");
    setPin("");
    setFormError("");
    setModal("create");
  }

  function openEdit(user: SerializedUser) {
    setSelectedUser(user);
    setDisplayName(user.displayName);
    setFormError("");
    setModal("edit");
  }

  function openPin(user: SerializedUser) {
    setSelectedUser(user);
    setPin("");
    setFormError("");
    setModal("pin");
  }

  function closeModal() {
    setModal(null);
    setSelectedUser(null);
    setFormError("");
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!username.trim() || !displayName.trim() || !pin) {
      setFormError("Todos los campos son requeridos");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setFormError("El PIN debe ser de 4 dígitos numéricos");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, displayName, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Error al crear jugador");
        return;
      }
      setUsers([...users, data].sort((a, b) =>
        a.displayName.localeCompare(b.displayName)
      ));
      closeModal();
      setToast({ msg: `Jugador ${data.displayName} creado`, type: "success" });
    } catch {
      setFormError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(e: FormEvent) {
    e.preventDefault();
    if (!selectedUser || !displayName.trim()) {
      setFormError("El nombre no puede estar vacío");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Error al actualizar");
        return;
      }
      setUsers(
        users
          .map((u) => (u.id === data.id ? data : u))
          .sort((a, b) => a.displayName.localeCompare(b.displayName))
      );
      closeModal();
      setToast({ msg: "Nombre actualizado", type: "success" });
    } catch {
      setFormError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePin(e: FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    if (!/^\d{4}$/.test(pin)) {
      setFormError("El PIN debe ser de 4 dígitos numéricos");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Error al cambiar PIN");
        return;
      }
      closeModal();
      setToast({ msg: "PIN actualizado correctamente", type: "success" });
    } catch {
      setFormError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(user: SerializedUser) {
    const action = user.active ? "desactivar" : "activar";
    if (!confirm(`¿Querés ${action} a ${user.displayName}?`)) return;

    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setUsers(users.map((u) => (u.id === user.id ? { ...u, active: data.active } : u)));
      setToast({
        msg: `${user.displayName} ${data.active ? "activado" : "desactivado"}`,
        type: "success",
      });
    } catch {
      setToast({ msg: "Error de conexión", type: "error" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Jugadores</h1>
          <p className="text-gray-500 text-sm">{users.length} jugadores registrados</p>
        </div>
        <Button onClick={openCreate} size="md">
          + Nuevo jugador
        </Button>
      </div>

      <div className="space-y-3">
        {users.length === 0 && (
          <Card>
            <p className="text-center text-gray-400 py-8">
              No hay jugadores aún. ¡Creá el primero!
            </p>
          </Card>
        )}
        {users.map((user) => (
          <Card key={user.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-base font-bold text-white shrink-0 ${
                  user.active ? "bg-green-600" : "bg-gray-300"
                }`}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-gray-900 truncate">
                  {user.displayName}
                </div>
                <div className="text-sm text-gray-400">@{user.username}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!user.active && (
                <Badge variant="gray">Inactivo</Badge>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => openEdit(user)}
              >
                ✏️
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => openPin(user)}
                title="Cambiar PIN"
              >
                🔑
              </Button>
              <Button
                size="sm"
                variant={user.active ? "secondary" : "outline"}
                onClick={() => handleToggleActive(user)}
              >
                {user.active ? "Desactivar" : "Activar"}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal crear */}
      {modal === "create" && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-slide-up">
            <h2 className="text-xl font-bold mb-5">Nuevo jugador</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Usuario (sin espacios)"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
                placeholder="juan.perez"
                autoComplete="off"
              />
              <Input
                label="Nombre para mostrar"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Juan Pérez"
              />
              <Input
                label="PIN (4 dígitos)"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="text-center tracking-widest"
              />
              {formError && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" loading={loading} className="flex-1">
                  Crear jugador
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal editar nombre */}
      {modal === "edit" && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-slide-up">
            <h2 className="text-xl font-bold mb-5">
              Editar: @{selectedUser.username}
            </h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <Input
                label="Nombre para mostrar"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Juan Pérez"
              />
              {formError && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" loading={loading} className="flex-1">
                  Guardar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal cambiar PIN */}
      {modal === "pin" && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-slide-up">
            <h2 className="text-xl font-bold mb-2">Cambiar PIN</h2>
            <p className="text-gray-500 text-sm mb-5">
              @{selectedUser.username} · {selectedUser.displayName}
            </p>
            <form onSubmit={handleChangePin} className="space-y-4">
              <Input
                label="Nuevo PIN (4 dígitos)"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="text-center tracking-widest"
              />
              {formError && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" loading={loading} className="flex-1">
                  Cambiar PIN
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

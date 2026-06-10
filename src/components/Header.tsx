"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface HeaderProps {
  displayName: string;
  role: "ADMIN" | "PLAYER";
}

export function Header({ displayName, role }: HeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="bg-green-700 text-white shadow-md sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">⚽</span>
          <div>
            <div className="font-bold text-base leading-tight">Prode Mundial</div>
            <div className="text-xs text-green-200 leading-tight">
              {role === "ADMIN" ? "Panel admin" : "Mi prode"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <div className="text-sm font-semibold leading-tight">{displayName}</div>
            <div className="text-xs text-green-200 leading-tight">
              {role === "ADMIN" ? "Administrador" : "Jugador"}
            </div>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 bg-green-800 hover:bg-green-900 active:bg-black/20 text-white text-sm font-medium px-3 py-2 rounded-xl transition-colors disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}

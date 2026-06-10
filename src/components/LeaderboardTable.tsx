"use client";

import { LeaderboardEntry } from "@/types";
import { cn } from "@/lib/utils";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  compact?: boolean;
}

export function LeaderboardTable({
  entries,
  currentUserId,
  compact = false,
}: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <div className="text-4xl mb-2">🏆</div>
        <p className="text-sm">Aún no hay jugadores en la tabla</p>
      </div>
    );
  }

  const medalFor = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
            <th className="pb-2 px-2">#</th>
            <th className="pb-2 px-2">Jugador</th>
            <th className="pb-2 px-2 text-center">Pts</th>
            {!compact && (
              <>
                <th className="pb-2 px-2 text-center">Exactos</th>
                <th className="pb-2 px-2 text-center">Aciertos</th>
                <th className="pb-2 px-2 text-center">Errados</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const isCurrentUser = entry.userId === currentUserId;
            return (
              <tr
                key={entry.userId}
                className={cn(
                  "border-b border-gray-50 transition-colors",
                  isCurrentUser
                    ? "bg-green-50 border-green-100"
                    : "hover:bg-gray-50"
                )}
              >
                <td className="py-3 px-2">
                  <span
                    className={cn(
                      "font-bold",
                      entry.rank <= 3 ? "text-lg" : "text-sm text-gray-500"
                    )}
                  >
                    {medalFor(entry.rank)}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0",
                        isCurrentUser ? "bg-green-600" : "bg-gray-400"
                      )}
                    >
                      {entry.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div
                        className={cn(
                          "font-semibold leading-tight",
                          isCurrentUser ? "text-green-800" : "text-gray-800"
                        )}
                      >
                        {entry.displayName}
                        {isCurrentUser && (
                          <span className="ml-1 text-xs text-green-600 font-normal">
                            (vos)
                          </span>
                        )}
                      </div>
                      {!compact && (
                        <div className="text-xs text-gray-400">
                          @{entry.username}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-2 text-center">
                  <span
                    className={cn(
                      "font-bold text-base",
                      isCurrentUser ? "text-green-700" : "text-gray-900"
                    )}
                  >
                    {entry.points}
                  </span>
                </td>
                {!compact && (
                  <>
                    <td className="py-3 px-2 text-center">
                      <span className="text-green-600 font-semibold">
                        {entry.exact}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="text-blue-600 font-semibold">
                        {entry.outcome}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="text-red-500 font-semibold">
                        {entry.wrong}
                      </span>
                    </td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

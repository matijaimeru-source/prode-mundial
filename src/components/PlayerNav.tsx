"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/player", label: "Inicio", icon: "🏠", exact: true },
  { href: "/player/matches", label: "Partidos", icon: "⚽" },
  { href: "/player/leaderboard", label: "Posiciones", icon: "🏆" },
];

export function PlayerNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200">
      <div className="flex max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-2.5 px-1 text-center transition-colors",
                isActive
                  ? "text-green-700 bg-green-50"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <span className="text-2xl leading-none">{item.icon}</span>
              <span className="text-xs font-medium leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "📊", exact: true },
  { href: "/admin/matches", label: "Partidos", icon: "⚽", exact: false },
  { href: "/admin/users", label: "Jugadores", icon: "👥", exact: false },
  { href: "/admin/leaderboard", label: "Posiciones", icon: "🏆", exact: false },
];

function isNavActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname.startsWith(href);
}

export function AdminNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Bottom nav para mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 sm:hidden">
        <div className="flex">
          {navItems.map((item) => {
            const active = isNavActive(pathname, item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex-1 flex flex-col items-center gap-0.5 py-2 px-1 text-center transition-colors",
                  active
                    ? "text-green-700 bg-green-50"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <span className="text-xl leading-none">{item.icon}</span>
                <span className="text-xs font-medium leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Sidebar para desktop */}
      <aside className="hidden sm:flex flex-col w-56 min-h-[calc(100vh-64px)] bg-white border-r border-gray-200 py-6 px-3">
        {navItems.map((item) => {
          const active = isNavActive(pathname, item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mb-1",
                active
                  ? "bg-green-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </aside>
    </>
  );
}

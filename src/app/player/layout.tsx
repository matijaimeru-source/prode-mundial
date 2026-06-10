import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Header } from "@/components/Header";
import { PlayerNav } from "@/components/PlayerNav";

export default async function PlayerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");

  return (
    <div className="min-h-screen bg-slate-50">
      <Header displayName={session.displayName} role="PLAYER" />
      <main className="max-w-lg mx-auto px-4 pt-4 pb-28">{children}</main>
      <PlayerNav />
    </div>
  );
}

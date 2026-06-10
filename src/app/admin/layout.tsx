import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Header } from "@/components/Header";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header displayName={session.displayName} role="ADMIN" />
      <div className="flex max-w-screen-xl mx-auto">
        <AdminNav />
        <main className="flex-1 min-w-0 p-4 sm:p-6 pb-24 sm:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}

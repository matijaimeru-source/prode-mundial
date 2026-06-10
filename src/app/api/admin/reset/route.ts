import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { type, confirmText } = body;

  if (confirmText !== "CONFIRMAR RESET") {
    return NextResponse.json(
      { error: "Confirmación inválida. Escribí exactamente: CONFIRMAR RESET" },
      { status: 400 }
    );
  }

  if (type === "predictions") {
    // Solo borrar predicciones y resetear resultados
    await prisma.prediction.deleteMany();
    await prisma.match.updateMany({
      data: { actualGoalsA: null, actualGoalsB: null, status: "UPCOMING" },
    });
    return NextResponse.json({
      ok: true,
      message: "Predicciones y resultados reseteados",
    });
  }

  if (type === "all") {
    // Borrar todo excepto el admin
    await prisma.prediction.deleteMany();
    await prisma.match.deleteMany();
    await prisma.user.deleteMany({ where: { role: "PLAYER" } });
    return NextResponse.json({
      ok: true,
      message: "Todo el contenido fue eliminado",
    });
  }

  return NextResponse.json({ error: "Tipo de reset inválido" }, { status: 400 });
}

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { recalculateMatchPredictions } from "@/lib/scoring";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { actualGoalsA, actualGoalsB } = body;

  if (actualGoalsA === undefined || actualGoalsB === undefined) {
    return NextResponse.json(
      { error: "Los goles de ambos equipos son requeridos" },
      { status: 400 }
    );
  }

  const goalsA = Number(actualGoalsA);
  const goalsB = Number(actualGoalsB);

  if (!Number.isInteger(goalsA) || !Number.isInteger(goalsB)) {
    return NextResponse.json(
      { error: "Los goles deben ser números enteros" },
      { status: 400 }
    );
  }

  if (goalsA < 0 || goalsB < 0) {
    return NextResponse.json(
      { error: "Los goles no pueden ser negativos" },
      { status: 400 }
    );
  }

  const match = await prisma.match.findUnique({ where: { id: params.id } });
  if (!match) {
    return NextResponse.json(
      { error: "Partido no encontrado" },
      { status: 404 }
    );
  }

  // Guardar resultado y marcar como FINISHED
  await prisma.match.update({
    where: { id: params.id },
    data: {
      actualGoalsA: goalsA,
      actualGoalsB: goalsB,
      status: "FINISHED",
    },
  });

  // Recalcular puntos de todos los jugadores para este partido
  await recalculateMatchPredictions(params.id, goalsA, goalsB);

  const updatedMatch = await prisma.match.findUnique({
    where: { id: params.id },
    include: {
      predictions: {
        include: {
          user: { select: { id: true, username: true, displayName: true } },
        },
      },
    },
  });

  return NextResponse.json(updatedMatch);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Borrar resultado y resetear predicciones a PENDING
  await prisma.match.update({
    where: { id: params.id },
    data: {
      actualGoalsA: null,
      actualGoalsB: null,
      status: "UPCOMING",
    },
  });

  await prisma.prediction.updateMany({
    where: { matchId: params.id },
    data: { points: 0, resultType: "PENDING" },
  });

  return NextResponse.json({ ok: true });
}

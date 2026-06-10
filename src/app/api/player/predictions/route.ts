import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { matchId, predictedGoalsA, predictedGoalsB } = body;

  if (!matchId || predictedGoalsA === undefined || predictedGoalsB === undefined) {
    return NextResponse.json(
      { error: "Todos los campos son requeridos" },
      { status: 400 }
    );
  }

  const goalsA = Number(predictedGoalsA);
  const goalsB = Number(predictedGoalsB);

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

  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) {
    return NextResponse.json(
      { error: "Partido no encontrado" },
      { status: 404 }
    );
  }

  // Verificar que el partido no haya empezado
  if (new Date(match.startsAt) <= new Date()) {
    return NextResponse.json(
      { error: "El partido ya empezó. No podés cargar predicciones." },
      { status: 400 }
    );
  }

  // Verificar que no exista ya una predicción
  const existing = await prisma.prediction.findUnique({
    where: { userId_matchId: { userId: session.userId, matchId } },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Ya tenés una predicción para este partido. Usá editar." },
      { status: 409 }
    );
  }

  const prediction = await prisma.prediction.create({
    data: {
      userId: session.userId,
      matchId,
      predictedGoalsA: goalsA,
      predictedGoalsB: goalsB,
      points: 0,
      resultType: "PENDING",
    },
  });

  // Si el partido ya tiene resultado, calcular puntos inmediatamente
  if (match.actualGoalsA !== null && match.actualGoalsB !== null) {
    const { calculateScore } = await import("@/lib/scoring");
    const result = calculateScore(
      goalsA,
      goalsB,
      match.actualGoalsA,
      match.actualGoalsB
    );
    const updated = await prisma.prediction.update({
      where: { id: prediction.id },
      data: { points: result.points, resultType: result.resultType },
    });
    return NextResponse.json(updated, { status: 201 });
  }

  return NextResponse.json(prediction, { status: 201 });
}

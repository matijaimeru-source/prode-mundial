import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { predictedGoalsA, predictedGoalsB } = body;

  if (predictedGoalsA === undefined || predictedGoalsB === undefined) {
    return NextResponse.json(
      { error: "Los goles son requeridos" },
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

  const prediction = await prisma.prediction.findUnique({
    where: { id: params.id },
    include: { match: true },
  });

  if (!prediction) {
    return NextResponse.json(
      { error: "Predicción no encontrada" },
      { status: 404 }
    );
  }

  // Solo el dueño puede editar
  if (prediction.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Verificar que el partido no haya empezado
  if (new Date(prediction.match.startsAt) <= new Date()) {
    return NextResponse.json(
      { error: "El partido ya empezó. No podés editar tu predicción." },
      { status: 400 }
    );
  }

  const updated = await prisma.prediction.update({
    where: { id: params.id },
    data: {
      predictedGoalsA: goalsA,
      predictedGoalsB: goalsB,
      points: 0,
      resultType: "PENDING",
    },
  });

  return NextResponse.json(updated);
}

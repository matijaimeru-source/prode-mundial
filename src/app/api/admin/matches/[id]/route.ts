import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const match = await prisma.match.findUnique({
    where: { id: params.id },
    include: {
      predictions: {
        include: {
          user: {
            select: { id: true, username: true, displayName: true },
          },
        },
      },
    },
  });

  if (!match) {
    return NextResponse.json({ error: "Partido no encontrado" }, { status: 404 });
  }

  return NextResponse.json(match);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { teamA, teamB, teamAFlag, teamBFlag, startsAt, phase, relatedTeam } =
    body;

  const updateData: Record<string, unknown> = {};

  if (teamA !== undefined) updateData.teamA = teamA.trim();
  if (teamB !== undefined) updateData.teamB = teamB.trim();
  if (teamAFlag !== undefined) updateData.teamAFlag = teamAFlag?.trim() || null;
  if (teamBFlag !== undefined) updateData.teamBFlag = teamBFlag?.trim() || null;
  if (phase !== undefined) updateData.phase = phase.trim();

  if (relatedTeam !== undefined) {
    const validTeams = ["ARGENTINA", "PARAGUAY", "BOTH", "OTHER"];
    if (!validTeams.includes(relatedTeam)) {
      return NextResponse.json(
        { error: "Selección relacionada inválida" },
        { status: 400 }
      );
    }
    updateData.relatedTeam = relatedTeam;
  }

  if (startsAt !== undefined) {
    const date = new Date(startsAt);
    if (isNaN(date.getTime())) {
      return NextResponse.json({ error: "Fecha inválida" }, { status: 400 });
    }
    updateData.startsAt = date;
  }

  const match = await prisma.match.update({
    where: { id: params.id },
    data: updateData,
  });

  return NextResponse.json(match);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Eliminar predicciones primero
  await prisma.prediction.deleteMany({ where: { matchId: params.id } });
  await prisma.match.delete({ where: { id: params.id } });

  return NextResponse.json({ ok: true });
}

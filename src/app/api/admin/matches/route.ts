import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const matches = await prisma.match.findMany({
    orderBy: { startsAt: "asc" },
    include: {
      _count: { select: { predictions: true } },
    },
  });

  return NextResponse.json(matches);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { teamA, teamB, teamAFlag, teamBFlag, startsAt, phase, relatedTeam } =
    body;

  if (!teamA || !teamB || !startsAt || !phase || !relatedTeam) {
    return NextResponse.json(
      { error: "Todos los campos obligatorios son requeridos" },
      { status: 400 }
    );
  }

  const validTeams = ["ARGENTINA", "PARAGUAY", "BOTH", "OTHER"];
  if (!validTeams.includes(relatedTeam)) {
    return NextResponse.json(
      { error: "Selección relacionada inválida" },
      { status: 400 }
    );
  }

  const startsAtDate = new Date(startsAt);
  if (isNaN(startsAtDate.getTime())) {
    return NextResponse.json(
      { error: "Fecha y hora inválidas" },
      { status: 400 }
    );
  }

  const match = await prisma.match.create({
    data: {
      teamA: teamA.trim(),
      teamB: teamB.trim(),
      teamAFlag: teamAFlag?.trim() || null,
      teamBFlag: teamBFlag?.trim() || null,
      startsAt: startsAtDate,
      phase: phase.trim(),
      relatedTeam,
      status: "UPCOMING",
    },
  });

  return NextResponse.json(match, { status: 201 });
}

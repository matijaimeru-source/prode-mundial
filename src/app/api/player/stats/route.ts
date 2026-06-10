import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const predictions = await prisma.prediction.findMany({
    where: { userId: session.userId },
  });

  const totalPredictions = predictions.length;
  const totalPoints = predictions.reduce((sum, p) => sum + p.points, 0);
  const exact = predictions.filter((p) => p.resultType === "EXACT").length;
  const outcome = predictions.filter((p) => p.resultType === "OUTCOME").length;
  const wrong = predictions.filter((p) => p.resultType === "WRONG").length;
  const pending = predictions.filter((p) => p.resultType === "PENDING").length;

  return NextResponse.json({
    totalPoints,
    exact,
    outcome,
    wrong,
    pending,
    totalPredictions,
  });
}

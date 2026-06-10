import type { ResultType } from "@/types";

export type { ResultType };

export interface ScoringResult {
  points: number;
  resultType: ResultType;
}

/**
 * Calcula los puntos de una predicción dado el resultado real.
 *
 * Reglas:
 * - Resultado exacto: 3 puntos
 * - Acierta ganador/empate (no exacto): 1 punto
 * - No acierta: 0 puntos
 */
export function calculateScore(
  predictedGoalsA: number,
  predictedGoalsB: number,
  actualGoalsA: number,
  actualGoalsB: number
): ScoringResult {
  // Resultado exacto
  if (
    predictedGoalsA === actualGoalsA &&
    predictedGoalsB === actualGoalsB
  ) {
    return { points: 3, resultType: "EXACT" };
  }

  // Resultado del partido: 1 = A gana, -1 = B gana, 0 = empate
  const predictedOutcome = Math.sign(predictedGoalsA - predictedGoalsB);
  const actualOutcome = Math.sign(actualGoalsA - actualGoalsB);

  // Acierta ganador o empate
  if (predictedOutcome === actualOutcome) {
    return { points: 1, resultType: "OUTCOME" };
  }

  return { points: 0, resultType: "WRONG" };
}

/**
 * Recalcula y actualiza los puntos de todas las predicciones de un partido.
 * Debe llamarse cada vez que se carga o modifica el resultado real.
 */
export async function recalculateMatchPredictions(
  matchId: string,
  actualGoalsA: number,
  actualGoalsB: number
): Promise<void> {
  const { prisma } = await import("./prisma");

  const predictions = await prisma.prediction.findMany({
    where: { matchId },
  });

  await Promise.all(
    predictions.map(async (prediction) => {
      const result = calculateScore(
        prediction.predictedGoalsA,
        prediction.predictedGoalsB,
        actualGoalsA,
        actualGoalsB
      );

      await prisma.prediction.update({
        where: { id: prediction.id },
        data: {
          points: result.points,
          resultType: result.resultType,
        },
      });
    })
  );
}

export function getResultTypeLabel(resultType: ResultType): string {
  switch (resultType) {
    case "EXACT":
      return "Resultado exacto";
    case "OUTCOME":
      return "Acertó ganador";
    case "WRONG":
      return "No acertó";
    case "PENDING":
      return "Pendiente";
  }
}

export function getResultTypeBadgeClass(resultType: ResultType): string {
  switch (resultType) {
    case "EXACT":
      return "bg-green-100 text-green-800 border-green-200";
    case "OUTCOME":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "WRONG":
      return "bg-red-100 text-red-800 border-red-200";
    case "PENDING":
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

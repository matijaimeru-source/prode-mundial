// String literal types for use in logic/display (not directly from Prisma)
export type Role = "ADMIN" | "PLAYER";
export type RelatedTeam = "ARGENTINA" | "PARAGUAY" | "BOTH" | "OTHER";
export type MatchStatus = "UPCOMING" | "LIVE" | "FINISHED";
export type ResultType = "EXACT" | "OUTCOME" | "WRONG" | "PENDING";

// These interfaces reflect serialized Prisma data passed to Client Components.
// Prisma stores enum-like fields as plain strings, so we use string here
// and use type assertions where we need the specific union type.
export interface User {
  id: string;
  username: string;
  displayName: string;
  role: string; // "ADMIN" | "PLAYER"
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Match {
  id: string;
  teamA: string;
  teamB: string;
  teamAFlag: string | null;
  teamBFlag: string | null;
  startsAt: string;
  phase: string;
  relatedTeam: string; // "ARGENTINA" | "PARAGUAY" | "BOTH" | "OTHER"
  actualGoalsA: number | null;
  actualGoalsB: number | null;
  status: string; // "UPCOMING" | "LIVE" | "FINISHED"
  createdAt: string;
  updatedAt: string;
}

export interface Prediction {
  id: string;
  userId: string;
  matchId: string;
  predictedGoalsA: number;
  predictedGoalsB: number;
  points: number;
  resultType: ResultType; // properly typed since we control scoring logic
  createdAt: string;
  updatedAt: string;
}

export interface MatchWithPrediction extends Match {
  prediction: Prediction | null;
  isLocked: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  points: number;
  exact: number;
  outcome: number;
  wrong: number;
  pending: number;
}

export interface PlayerStats {
  totalPoints: number;
  exact: number;
  outcome: number;
  wrong: number;
  pending: number;
  totalPredictions: number;
}

export interface AdminStats {
  totalPlayers: number;
  totalMatches: number;
  totalPredictions: number;
  pendingResults: number;
}

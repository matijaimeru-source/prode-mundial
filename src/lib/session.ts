import { SignJWT, jwtVerify } from "jose";

const getSecret = () =>
  new TextEncoder().encode(
    process.env.JWT_SECRET ||
      "prode-mundial-2026-secret-key-cambiar-en-produccion"
  );

export interface SessionPayload {
  userId: string;
  username: string;
  displayName: string;
  role: "ADMIN" | "PLAYER";
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      userId: payload.userId as string,
      username: payload.username as string,
      displayName: payload.displayName as string,
      role: payload.role as "ADMIN" | "PLAYER",
    };
  } catch {
    return null;
  }
}

/**
 * Obtiene la sesión del usuario desde las cookies del servidor.
 * Solo funciona en Server Components y Route Handlers.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const { cookies } = await import("next/headers");
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

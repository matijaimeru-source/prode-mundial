import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: { role: "PLAYER" },
    orderBy: { displayName: "asc" },
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      active: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(users);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { username, displayName, pin } = body;

  if (!username || !displayName || !pin) {
    return NextResponse.json(
      { error: "Todos los campos son requeridos" },
      { status: 400 }
    );
  }

  if (!/^\d{4}$/.test(pin)) {
    return NextResponse.json(
      { error: "El PIN debe ser de exactamente 4 dígitos" },
      { status: 400 }
    );
  }

  const cleanUsername = username.toLowerCase().trim();

  if (!/^[a-z0-9_]+$/.test(cleanUsername)) {
    return NextResponse.json(
      { error: "El usuario solo puede tener letras, números y guión bajo" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { username: cleanUsername },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Ese nombre de usuario ya existe" },
      { status: 409 }
    );
  }

  const pinHash = await bcrypt.hash(pin, 12);

  const user = await prisma.user.create({
    data: {
      username: cleanUsername,
      displayName: displayName.trim(),
      pinHash,
      role: "PLAYER",
      active: true,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      role: true,
      active: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(user, { status: 201 });
}

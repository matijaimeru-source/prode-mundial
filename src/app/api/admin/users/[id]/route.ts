import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { displayName, pin, active } = body;

  const updateData: Record<string, unknown> = {};

  if (displayName !== undefined) {
    if (!displayName.trim()) {
      return NextResponse.json(
        { error: "El nombre no puede estar vacío" },
        { status: 400 }
      );
    }
    updateData.displayName = displayName.trim();
  }

  if (pin !== undefined) {
    if (!/^\d{4}$/.test(pin)) {
      return NextResponse.json(
        { error: "El PIN debe ser de exactamente 4 dígitos" },
        { status: 400 }
      );
    }
    updateData.pinHash = await bcrypt.hash(pin, 12);
  }

  if (active !== undefined) {
    updateData.active = active;
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data: updateData,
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

  return NextResponse.json(user);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // No eliminar, solo desactivar
  const user = await prisma.user.update({
    where: { id: params.id },
    data: { active: false },
    select: { id: true, active: true },
  });

  return NextResponse.json(user);
}

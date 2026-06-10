import { prisma } from "@/lib/prisma";
import UsersManagement from "./UsersManagement";

async function getUsers() {
  const raw = await prisma.user.findMany({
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
  return raw.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  }));
}

export default async function AdminUsersPage() {
  const users = await getUsers();
  return <UsersManagement initialUsers={users} />;
}

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Limpiar datos existentes
  await prisma.prediction.deleteMany();
  await prisma.match.deleteMany();
  await prisma.user.deleteMany();

  // Hash PINs
  const adminHash = await bcrypt.hash("1234", 12);
  const pin1111 = await bcrypt.hash("1111", 12);
  const pin2222 = await bcrypt.hash("2222", 12);
  const pin3333 = await bcrypt.hash("3333", 12);

  // Crear admin
  await prisma.user.create({
    data: {
      username: "admin",
      displayName: "Administrador",
      pinHash: adminHash,
      role: "ADMIN",
      active: true,
    },
  });

  // Crear jugadores de ejemplo
  await prisma.user.createMany({
    data: [
      {
        username: "juan",
        displayName: "Juan García",
        pinHash: pin1111,
        role: "PLAYER",
        active: true,
      },
      {
        username: "mari",
        displayName: "María López",
        pinHash: pin2222,
        role: "PLAYER",
        active: true,
      },
      {
        username: "pedro",
        displayName: "Pedro Martínez",
        pinHash: pin3333,
        role: "PLAYER",
        active: true,
      },
    ],
  });

  // Crear partidos de ejemplo
  const now = new Date();
  const future1 = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 días
  const future2 = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000); // +5 días
  const future3 = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000); // +8 días
  const future4 = new Date(now.getTime() + 11 * 24 * 60 * 60 * 1000); // +11 días

  await prisma.match.createMany({
    data: [
      {
        teamA: "Argentina",
        teamB: "Rival 1",
        teamAFlag: "🇦🇷",
        teamBFlag: "🇲🇽",
        startsAt: future1,
        phase: "Fase de grupos",
        relatedTeam: "ARGENTINA",
        status: "UPCOMING",
      },
      {
        teamA: "Paraguay",
        teamB: "Rival 1",
        teamAFlag: "🇵🇾",
        teamBFlag: "🇧🇴",
        startsAt: future2,
        phase: "Fase de grupos",
        relatedTeam: "PARAGUAY",
        status: "UPCOMING",
      },
      {
        teamA: "Argentina",
        teamB: "Rival 2",
        teamAFlag: "🇦🇷",
        teamBFlag: "🇨🇱",
        startsAt: future3,
        phase: "Fase de grupos",
        relatedTeam: "ARGENTINA",
        status: "UPCOMING",
      },
      {
        teamA: "Paraguay",
        teamB: "Rival 2",
        teamAFlag: "🇵🇾",
        teamBFlag: "🇺🇾",
        startsAt: future4,
        phase: "Fase de grupos",
        relatedTeam: "PARAGUAY",
        status: "UPCOMING",
      },
    ],
  });

  console.log("✅ Seed completado!");
  console.log("👤 Admin: admin / 1234");
  console.log("👤 Jugador: juan / 1111");
  console.log("👤 Jugadora: mari / 2222");
  console.log("👤 Jugador: pedro / 3333");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

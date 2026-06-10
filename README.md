# Prode Mundial Interno ⚽🏆

Plataforma para un prode interno del Mundial. Los empleados cargan sus pronósticos antes del inicio de cada partido, y el administrador carga el resultado real para calcular los puntos automáticamente.

## Requisitos

- Node.js 18+
- npm 8+

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Generar el cliente de Prisma
npx prisma generate

# 3. Crear la base de datos y correr migraciones
npx prisma migrate dev --name init

# 4. Cargar datos de ejemplo (admin + jugadores + partidos)
npx prisma db seed

# 5. Iniciar el servidor de desarrollo
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en el navegador.

---

## Usuarios iniciales

| Usuario | PIN  | Rol           |
|---------|------|---------------|
| admin   | 1234 | Administrador |
| juan    | 1111 | Jugador       |
| mari    | 2222 | Jugadora      |
| pedro   | 3333 | Jugador       |

---

## Cómo usar

### Como administrador

1. Entrá con `admin` / `1234`
2. En **Jugadores**: creá, editá o desactivá jugadores
3. En **Partidos**: creá partidos con nombre, bandera, fecha/hora y fase
4. Cuando termine un partido, entrá al detalle y cargá el resultado final
5. El sistema calcula automáticamente los puntos de todos los jugadores
6. En **Posiciones** podés ver la tabla completa

### Como jugador

1. Entrá con tu usuario y PIN
2. En **Inicio** ves los pronósticos pendientes y la tabla de posiciones
3. Tocá "Cargar pronóstico" y elegí los goles de cada equipo
4. Podés editar hasta que empiece el partido
5. Una vez iniciado, el pronóstico queda bloqueado
6. En **Partidos** ves el estado de todos los partidos
7. En **Posiciones** ves la tabla completa con tu posición destacada

---

## Sistema de puntos

| Resultado | Puntos |
|-----------|--------|
| Resultado exacto (ej: 2-1 predijiste 2-1) | **3 puntos** |
| Acertó ganador o empate (ej: 2-1 predijiste 1-0) | **1 punto** |
| No acertó | **0 puntos** |
| Sin pronóstico | **0 puntos** |

**Desempate en tabla:**
1. Más puntos
2. Más resultados exactos
3. Más aciertos de ganador/empate
4. Menos errados
5. Orden alfabético

---

## Comandos útiles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build
npm start

# Base de datos
npx prisma migrate dev        # Aplicar migraciones
npx prisma db seed            # Cargar datos de ejemplo
npx prisma studio             # Explorador visual de la base de datos
npx prisma migrate reset      # Resetear todo (¡cuidado!)

# Ver la base de datos
npx prisma studio
```

---

## Stack técnico

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **Base de datos**: SQLite
- **ORM**: Prisma
- **Auth**: JWT en cookie httpOnly (sin dependencias externas)
- **Hash de PINs**: bcryptjs

---

## Estructura del proyecto

```
src/
├── app/
│   ├── login/              # Página de login
│   ├── admin/              # Panel admin (dashboard, partidos, jugadores, posiciones)
│   ├── player/             # Panel jugador (home, partidos, posiciones)
│   └── api/                # API routes (auth, admin, player, leaderboard)
├── components/
│   ├── ui/                 # Componentes base (Button, Input, Badge, Card)
│   └── ...                 # Componentes de la app
├── lib/
│   ├── prisma.ts           # Cliente Prisma singleton
│   ├── scoring.ts          # Lógica de puntuación
│   ├── session.ts          # JWT + cookies
│   └── utils.ts            # Utilidades varias
├── middleware.ts            # Protección de rutas
└── types/                  # Tipos TypeScript
prisma/
├── schema.prisma           # Modelo de la base de datos
└── seed.ts                 # Datos de ejemplo
```

---

## Notas de seguridad

- Los PINs se guardan hasheados con bcrypt (12 rounds)
- Las sesiones son JWT firmados con clave secreta, guardados en cookies httpOnly
- Las rutas están protegidas por middleware según el rol
- Las API routes validan la sesión y el rol en cada request
- No se permiten goles negativos ni predicciones después del inicio del partido

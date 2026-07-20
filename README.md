# Blackroom Next.js Starter

โครงเริ่มต้นระบบตรวจสอบตารางและจองห้อง Blackroom สำหรับนักศึกษาสาขาวิศวกรรมซอฟต์แวร์

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM 7
- PostgreSQL
- Docker Compose
- Zod

> Auth.js และ Google Login จะเชื่อมในเฟสถัดไป หลังเตรียม Google OAuth Client ID/Secret

## Requirements

- Node.js 20.19 ขึ้นไป แนะนำ Node.js 22
- npm
- Docker Desktop
- VS Code

ตรวจเวอร์ชัน:

```bash
node -v
npm -v
docker --version
docker compose version
```

## 1. เปิดโปรเจกต์

```bash
cd blackroom-nextjs-starter
npm install
```

## 2. สร้างไฟล์ Environment

PowerShell:

```powershell
Copy-Item .env.example .env
```

Command Prompt:

```bat
copy .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

ค่า Database สำหรับ Local ถูกตั้งไว้เป็น:

```env
DATABASE_URL="postgresql://blackroom:blackroom@localhost:5432/blackroom?schema=public"
```

## 3. เปิด PostgreSQL

```bash
npm run db:up
```

เช็ก Container:

```bash
docker compose ps
```

ดู Log:

```bash
npm run db:logs
```

## 4. Generate Prisma Client

```bash
npm run db:generate
```

## 5. สร้าง Initial Migration

```bash
npm run db:migrate -- --name init
```

หลังสร้าง Initial Migration แล้ว ให้สร้าง Custom Migration สำหรับป้องกันเวลาจองชนกัน:

```bash
npx prisma migrate dev --create-only --name add_reservation_no_overlap
```

เปิดไฟล์ `migration.sql` ที่เพิ่งสร้าง แล้วนำ SQL จากไฟล์นี้ไปวาง:

```text
prisma/sql/reservation-overlap.sql
```

จากนั้น Apply Migration:

```bash
npx prisma migrate dev
```

## 6. Seed ห้อง Blackroom

```bash
npm run db:seed
```

## 7. Run Development Server

```bash
npm run dev
```

เปิด:

```text
http://localhost:3000
```

Health Check:

```text
http://localhost:3000/api/health
```

ผลที่ถูกต้อง:

```json
{
  "status": "ok",
  "app": "blackroom",
  "database": "connected"
}
```

## Prisma Studio

```bash
npm run db:studio
```

## คำสั่งหลัก

| Command | หน้าที่ |
|---|---|
| `npm run dev` | เปิด Development Server |
| `npm run build` | Generate Prisma และ Build Production |
| `npm run lint` | ตรวจ ESLint |
| `npm run typecheck` | ตรวจ TypeScript |
| `npm run check` | รัน Lint, Typecheck และ Build |
| `npm run db:up` | เปิด PostgreSQL |
| `npm run db:down` | ปิด PostgreSQL |
| `npm run db:validate` | ตรวจสอบ Prisma Schema |
| `npm run db:migrate -- --name <name>` | สร้าง Migration |
| `npm run db:seed` | เพิ่มข้อมูลเริ่มต้น |
| `npm run db:studio` | เปิด Prisma Studio |

## โครงสร้างสำคัญ

```text
blackroom-nextjs-starter/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── sql/reservation-overlap.sql
├── src/
│   ├── app/
│   │   ├── api/health/route.ts
│   │   ├── schedule/page.tsx
│   │   ├── book/page.tsx
│   │   ├── admin/page.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── generated/prisma/
│   └── lib/
│       ├── booking-rules.ts
│       └── prisma.ts
├── .env.example
├── docker-compose.yml
├── prisma.config.ts
├── docs/BLACKROOM_BLUEPRINT.md
└── package.json
```

## ลำดับพัฒนาต่อ

1. ออกแบบ UX/UI ด้วย Stitch AI
2. สร้าง Design Tokens และ UI Components
3. สร้าง Secret Gate
4. เชื่อม Auth.js + Google Login
5. สร้าง Public Schedule
6. สร้าง Booking Policy และ Transaction
7. สร้าง My Bookings
8. สร้าง Admin Dashboard
9. เพิ่ม Vitest, Playwright และ Postman
10. Deploy บน Vercel

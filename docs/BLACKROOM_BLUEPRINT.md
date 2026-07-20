# Blackroom Project Blueprint

> ระบบจองห้อง Blackroom สำหรับนักศึกษาสาขาวิศวกรรมซอฟต์แวร์  
> Stack หลัก: **Next.js, TypeScript, Prisma ORM, PostgreSQL, Auth.js, Docker, Postman, Playwright และ Vercel**

---

## สารบัญ

1. [Product Blueprint](#1-product-blueprint)
2. [System Architecture](#2-system-architecture)
3. [Business Rules](#3-business-rules)
4. [Reservation Status Design](#4-reservation-status-design)
5. [ER Diagram](#5-er-diagram)
6. [Prisma Schema ฉบับเต็ม](#6-prisma-schema-ฉบับเต็ม)
7. [PostgreSQL Custom Migration](#7-postgresql-custom-migration)
8. [User Flow](#8-user-flow)
9. [Wireframe](#9-wireframe)
10. [Route และ Permission Matrix](#10-route-และ-permission-matrix)
11. [Project Structure](#11-project-structure)
12. [API Contract เบื้องต้น](#12-api-contract-เบื้องต้น)
13. [Validation และ Error Codes](#13-validation-และ-error-codes)
14. [Testing Blueprint](#14-testing-blueprint)
15. [Definition of Done](#15-definition-of-done)

---

# 1. Product Blueprint

## 1.1 Product Vision

Blackroom คือเว็บแอปสำหรับตรวจสอบสถานะและจองห้องทำงานของนักศึกษาสาขาวิศวกรรมซอฟต์แวร์ โดยออกแบบให้:

- เปิดดูตารางได้โดยไม่ต้อง Login
- Login เฉพาะตอนต้องการจองหรือจัดการข้อมูลส่วนตัว
- ใช้บัญชี Google ของมหาวิทยาลัยเท่านั้น
- ลดการกรอกข้อมูลซ้ำ
- ป้องกันการจองชนกันที่ระดับฐานข้อมูล
- รองรับมือถือเป็นหลัก
- มี UI แบบ Dark, Glass, Motion และ Game-like แต่ไม่ลดความเสถียร
- Admin ตรวจสอบย้อนหลังได้ว่าใครจองห้อง ช่วงเวลาใด และใช้เพื่ออะไร

## 1.2 User Roles

| Role | สิทธิ์หลัก |
|---|---|
| Guest | ผ่าน Secret Gate, ดูสถานะห้อง และดูตารางแบบไม่เปิดเผยข้อมูลส่วนตัว |
| Student | Login, สร้าง Profile, จองห้อง, ดูรายการของตนเอง และยกเลิกตามเงื่อนไข |
| Admin | ดูข้อมูลการจองทั้งหมด, ยกเลิกการจอง, ล็อกห้อง และดู Audit Log |
| Super Admin | สิทธิ์ Admin และจัดการ Role/ค่าระบบ |

## 1.3 Core Modules

```text
Blackroom
├── Secret Gate
├── Public Room Status
├── Public Schedule
├── Google University Authentication
├── Student Profile
├── Booking Calendar
├── Reservation Policy Engine
├── My Bookings
├── Admin Dashboard
├── Admin Room Blocking
├── Admin Booking Management
├── Audit Log
├── Health Check
└── Automated Testing
```

## 1.4 UX Principles

1. **เห็นสถานะห้องทันที**  
   หน้าแรกต้องตอบได้ภายในไม่กี่วินาทีว่า “ห้องว่างหรือไม่”

2. **ดูตารางก่อน Login ได้**  
   ผู้ใช้ไม่ควรถูกบังคับ Login เพียงเพื่อเช็กห้อง

3. **กรอกข้อมูลครั้งเดียว**  
   ชื่อ อีเมล รหัสนักศึกษา และข้อมูลพื้นฐานเก็บใน Profile

4. **เลือกแทนการพิมพ์**  
   ใช้ Date Carousel, Time Slot และ Purpose Card

5. **ทุก Disabled State ต้องมีเหตุผล**  
   เช่น “มีผู้จองแล้ว”, “สาขาใช้ห้อง” หรือ “เกินสิทธิ์รายสัปดาห์”

6. **Mobile First**  
   ทุก Critical Flow ต้องใช้งานได้ตั้งแต่หน้าจอ 360px

---

# 2. System Architecture

## 2.1 High-Level Architecture

```mermaid
flowchart LR
    U[Guest / Student / Admin]
    CDN[Vercel Edge / CDN]
    APP[Next.js App Router]
    AUTH[Auth.js + Google OIDC]
    SERVICE[Domain Services]
    PRISMA[Prisma ORM]
    DB[(PostgreSQL)]
    LOG[Audit & Runtime Logs]
    TEST[Playwright / Vitest / Postman]

    U --> CDN
    CDN --> APP
    APP --> AUTH
    APP --> SERVICE
    SERVICE --> PRISMA
    PRISMA --> DB
    SERVICE --> LOG
    TEST --> APP
    TEST --> DB
```

## 2.2 Layer Responsibilities

| Layer | Responsibility |
|---|---|
| UI Components | แสดงผลและรับ Interaction |
| Server Components | อ่านข้อมูลและ Render ฝั่ง Server |
| Server Actions / Route Handlers | รับ Request และตรวจสิทธิ์ |
| Domain Services | กฎการจองและ Business Logic |
| Repository / DAL | อ่านเขียนข้อมูลผ่าน Prisma |
| PostgreSQL | Source of Truth และป้องกันเวลาชนกัน |
| Audit | เก็บประวัติ Admin และ Action สำคัญ |

## 2.3 Recommended Technology

| Area | Technology |
|---|---|
| Frontend | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, CSS Variables, Motion Library |
| Authentication | Auth.js + Google OIDC |
| Validation | Zod |
| ORM | Prisma ORM |
| Database | PostgreSQL |
| Local Environment | Docker Compose |
| Unit Test | Vitest |
| Integration Test | Vitest + PostgreSQL Docker |
| E2E | Playwright |
| API Test | Postman + Newman |
| Hosting | Vercel |
| Database Hosting | Neon, Supabase PostgreSQL หรือ Managed PostgreSQL |

## 2.4 Reliability Priority

```text
Database Integrity
    ↓
Server-side Validation
    ↓
Authentication and Authorization
    ↓
Accessible Mobile UX
    ↓
Animation and Visual Effects
```

Animation ต้องเป็น Progressive Enhancement หากเครื่องช้าหรือเปิด `prefers-reduced-motion` ระบบยังต้องใช้งานได้ครบ

---

# 3. Business Rules

## 3.1 Booking Rules

| Rule | Default |
|---|---|
| วันเปิดใช้งาน | จันทร์–ศุกร์ |
| เวลาเปิด | 08:30 |
| เวลาปิด | 16:00 |
| Timezone | Asia/Bangkok |
| Slot | 30 นาที |
| ระยะเวลาขั้นต่ำ | 1 ชั่วโมง |
| ระยะเวลาสูงสุด | 4 ชั่วโมง |
| จองล่วงหน้า | ไม่เกิน 7 วัน |
| จำนวนครั้งต่อสัปดาห์ | ไม่เกิน 2 ครั้งต่อ User |
| การอนุมัติ | Auto Confirm |
| การจองชนกัน | ไม่อนุญาต |
| Admin Block | มีผลเหมือน Reservation และห้ามจองทับ |
| วันหยุดเสาร์–อาทิตย์ | ไม่อนุญาต |

## 3.2 University Email Rules

รูปแบบตัวอย่าง:

```text
674259024@webmail.npru.ac.th
```

การแยกข้อมูล:

```ts
const localPart = email.split("@")[0]
const studentId = localPart
const entryYearCode = studentId.slice(0, 2)
const entryYearBuddhist = 2500 + Number(entryYearCode)
```

Server ต้องตรวจ:

- `email_verified === true`
- Domain เป็น `webmail.npru.ac.th`
- Local part เป็นตัวเลข 9 หลัก
- Google hosted domain ตรงกับ Domain ที่อนุญาต
- User ไม่ถูกระงับการใช้งาน

## 3.3 Weekly Limit

สัปดาห์นับ:

```text
วันจันทร์ 00:00:00
ถึง
วันอาทิตย์ 23:59:59
Timezone: Asia/Bangkok
```

นับเฉพาะ Reservation ที่:

- `type = USER_BOOKING`
- `state = ACTIVE`
- ผู้สร้างเป็น User คนเดียวกัน
- เวลาเริ่มอยู่ในสัปดาห์เดียวกัน

## 3.4 Booking Creation Validation Order

```text
1. ตรวจ Secret Gate
2. ตรวจ Session
3. ตรวจ University Email
4. ตรวจ User Status
5. ตรวจ Student Profile
6. ตรวจ Input Schema
7. ตรวจวันและเวลา
8. ตรวจช่วงจองล่วงหน้า
9. ตรวจ Weekly Limit
10. ตรวจ Admin Block / Reservation Conflict
11. สร้าง Reservation ใน Transaction
12. บันทึก Audit Log
13. ส่งผลสำเร็จ
```

---

# 4. Reservation Status Design

## 4.1 Stored State

ฐานข้อมูลเก็บ State หลักเพียง:

```text
ACTIVE
CANCELLED
```

สถานะที่แสดงบน UI คำนวณจากเวลา:

```ts
type DisplayStatus =
  | "UPCOMING"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED"
  | "BLOCKED"

function getDisplayStatus(
  reservation: {
    type: "USER_BOOKING" | "ADMIN_BLOCK"
    state: "ACTIVE" | "CANCELLED"
    startsAt: Date
    endsAt: Date
  },
  now: Date,
): DisplayStatus {
  if (reservation.state === "CANCELLED") return "CANCELLED"
  if (reservation.type === "ADMIN_BLOCK") return "BLOCKED"
  if (now < reservation.startsAt) return "UPCOMING"
  if (now >= reservation.startsAt && now < reservation.endsAt) {
    return "IN_USE"
  }
  return "COMPLETED"
}
```

## 4.2 Status Mapping

| Display Status | ข้อความ |
|---|---|
| UPCOMING | จองสำเร็จ |
| IN_USE | กำลังใช้ห้อง |
| COMPLETED | ใช้งานแล้ว |
| CANCELLED | ยกเลิก |
| BLOCKED | สาขาใช้ห้อง |

## 4.3 Why Derived Status

- ไม่ต้องรอ Cron เปลี่ยนสถานะ
- หน้าเว็บแสดงผลตามเวลาจริง
- ลดโอกาสสถานะค้าง
- Query และ Report สามารถคำนวณได้เสมอ
- Cron ใช้เฉพาะงานเสริม เช่น แจ้งเตือนหรือสรุปรายวัน

---

# 5. ER Diagram

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        datetime emailVerified
        string image
        enum role
        enum status
        datetime createdAt
        datetime updatedAt
    }

    STUDENT_PROFILE {
        string id PK
        string userId FK,UK
        string studentId UK
        string firstName
        string lastName
        string displayName
        string entryYearCode
        int entryYearBuddhist
        int yearLevel
        datetime createdAt
        datetime updatedAt
    }

    ACCOUNT {
        string id PK
        string userId FK
        string provider
        string providerAccountId
    }

    SESSION {
        string id PK
        string sessionToken UK
        string userId FK
        datetime expires
    }

    ROOM {
        string id PK
        string slug UK
        string name
        string description
        string location
        int capacity
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    ROOM_POLICY {
        string id PK
        string roomId FK,UK
        string timezone
        int openTimeMinutes
        int closeTimeMinutes
        int slotMinutes
        int minDurationMinutes
        int maxDurationMinutes
        int maxAdvanceDays
        int weeklyLimit
        int[] activeWeekdays
        datetime createdAt
        datetime updatedAt
    }

    RESERVATION {
        string id PK
        string roomId FK
        string createdById FK
        enum type
        enum state
        datetime startsAt
        datetime endsAt
        enum purpose
        string purposeNote
        string title
        string idempotencyKey UK
        datetime cancelledAt
        string cancelledById FK
        string cancellationReason
        datetime createdAt
        datetime updatedAt
    }

    AUDIT_LOG {
        string id PK
        string actorUserId FK
        enum action
        enum targetType
        string targetId
        string requestId
        string ipHash
        string userAgent
        json before
        json after
        json metadata
        datetime createdAt
    }

    SYSTEM_SETTING {
        string id PK
        string key UK
        json value
        string updatedById FK
        datetime createdAt
        datetime updatedAt
    }

    VERIFICATION_TOKEN {
        string identifier
        string token UK
        datetime expires
    }

    USER ||--o| STUDENT_PROFILE : has
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ SESSION : has
    USER ||--o{ RESERVATION : creates
    USER o|--o{ RESERVATION : cancels
    USER o|--o{ AUDIT_LOG : performs
    USER o|--o{ SYSTEM_SETTING : updates

    ROOM ||--|| ROOM_POLICY : uses
    ROOM ||--o{ RESERVATION : contains
```

## 5.1 Important Relationship Notes

- User หนึ่งคนมี Student Profile ได้หนึ่งรายการ
- Room หนึ่งห้องมี Policy หนึ่งชุด
- Booking และ Admin Block ใช้ตาราง Reservation เดียวกัน
- ผู้ยกเลิกอาจเป็นเจ้าของ Booking หรือ Admin
- Audit Log ใช้ Target แบบ Polymorphic ผ่าน `targetType` และ `targetId`
- Account, Session และ Verification Token รองรับ Auth.js

---

# 6. Prisma Schema ฉบับเต็ม

> วางไฟล์จริงไว้ที่ `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  STUDENT
  ADMIN
  SUPER_ADMIN
}

enum UserStatus {
  ACTIVE
  SUSPENDED
}

enum ReservationType {
  USER_BOOKING
  ADMIN_BLOCK
}

enum ReservationState {
  ACTIVE
  CANCELLED
}

enum PurposeCategory {
  CAPSTONE_PROJECT
  SOFTWARE_PROJECT
  TEAM_MEETING
  SELF_LEARNING
  STUDENT_ACTIVITY
  OTHER
}

enum AuditAction {
  USER_CREATED
  USER_ROLE_CHANGED
  USER_SUSPENDED
  USER_REACTIVATED

  PROFILE_CREATED
  PROFILE_UPDATED

  BOOKING_CREATED
  BOOKING_CANCELLED

  ROOM_BLOCK_CREATED
  ROOM_BLOCK_CANCELLED

  ROOM_CREATED
  ROOM_UPDATED

  POLICY_UPDATED
  SETTING_UPDATED

  AUTH_LOGIN_SUCCEEDED
  AUTH_LOGIN_REJECTED
}

enum AuditTargetType {
  USER
  STUDENT_PROFILE
  RESERVATION
  ROOM
  ROOM_POLICY
  SYSTEM_SETTING
  AUTH
}

model User {
  id            String      @id @default(cuid())
  name          String?     @db.VarChar(150)
  email         String      @unique @db.VarChar(255)
  emailVerified DateTime?   @db.Timestamptz(3)
  image         String?     @db.Text
  role          UserRole    @default(STUDENT)
  status        UserStatus  @default(ACTIVE)

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  profile StudentProfile?

  accounts Account[]
  sessions Session[]

  reservationsCreated   Reservation[] @relation("ReservationCreator")
  reservationsCancelled Reservation[] @relation("ReservationCanceller")

  auditLogs             AuditLog[]
  systemSettingsUpdated SystemSetting[]

  @@index([role, status])
  @@index([createdAt])
}

model StudentProfile {
  id     String @id @default(cuid())
  userId String @unique

  studentId        String @unique @db.VarChar(9)
  firstName        String @db.VarChar(100)
  lastName         String @db.VarChar(100)
  displayName      String? @db.VarChar(100)
  entryYearCode    String @db.VarChar(2)
  entryYearBuddhist Int
  yearLevel        Int

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([yearLevel])
  @@index([entryYearBuddhist])
}

model Room {
  id          String  @id @default(cuid())
  slug        String  @unique @db.VarChar(80)
  name        String  @db.VarChar(150)
  description String? @db.Text
  location    String? @db.VarChar(255)
  capacity    Int?
  isActive    Boolean @default(true)

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  policy       RoomPolicy?
  reservations Reservation[]

  @@index([isActive])
}

model RoomPolicy {
  id     String @id @default(cuid())
  roomId String @unique

  timezone          String @default("Asia/Bangkok") @db.VarChar(80)
  openTimeMinutes   Int    @default(510)
  closeTimeMinutes  Int    @default(960)
  slotMinutes       Int    @default(30)
  minDurationMinutes Int   @default(60)
  maxDurationMinutes Int   @default(240)
  maxAdvanceDays    Int    @default(7)
  weeklyLimit       Int    @default(2)

  // ISO weekday: Monday = 1, Sunday = 7
  activeWeekdays Int[] @default([1, 2, 3, 4, 5])

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)
}

model Reservation {
  id     String @id @default(cuid())
  roomId String

  type  ReservationType
  state ReservationState @default(ACTIVE)

  startsAt DateTime @db.Timestamptz(3)
  endsAt   DateTime @db.Timestamptz(3)

  createdById String

  purpose     PurposeCategory?
  purposeNote String? @db.VarChar(300)

  // ใช้สำหรับ ADMIN_BLOCK หรือ Label ภายใน
  title String? @db.VarChar(150)

  // ป้องกันการกด Submit ซ้ำ
  idempotencyKey String? @unique @db.VarChar(100)

  cancelledAt         DateTime? @db.Timestamptz(3)
  cancelledById       String?
  cancellationReason  String?   @db.VarChar(300)

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  room Room @relation(fields: [roomId], references: [id], onDelete: Restrict)

  createdBy User @relation(
    "ReservationCreator",
    fields: [createdById],
    references: [id],
    onDelete: Restrict
  )

  cancelledBy User? @relation(
    "ReservationCanceller",
    fields: [cancelledById],
    references: [id],
    onDelete: SetNull
  )

  @@index([roomId, startsAt])
  @@index([roomId, endsAt])
  @@index([createdById, startsAt])
  @@index([state, startsAt])
  @@index([type, state])
  @@index([cancelledById])
}

model AuditLog {
  id String @id @default(cuid())

  actorUserId String?
  action      AuditAction
  targetType  AuditTargetType
  targetId    String? @db.VarChar(191)

  requestId String? @db.VarChar(100)
  ipHash    String? @db.VarChar(128)
  userAgent String? @db.Text

  before   Json?
  after    Json?
  metadata Json?

  createdAt DateTime @default(now()) @db.Timestamptz(3)

  actor User? @relation(fields: [actorUserId], references: [id], onDelete: SetNull)

  @@index([actorUserId, createdAt])
  @@index([targetType, targetId])
  @@index([action, createdAt])
  @@index([requestId])
}

model SystemSetting {
  id  String @id @default(cuid())
  key String @unique @db.VarChar(100)

  value Json

  updatedById String?

  createdAt DateTime @default(now()) @db.Timestamptz(3)
  updatedAt DateTime @updatedAt @db.Timestamptz(3)

  updatedBy User? @relation(fields: [updatedById], references: [id], onDelete: SetNull)

  @@index([updatedById])
}

// Auth.js Models

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String

  refresh_token  String? @db.Text
  access_token   String? @db.Text
  expires_at     Int?
  token_type     String?
  scope          String?
  id_token       String? @db.Text
  session_state  String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime @db.Timestamptz(3)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime @db.Timestamptz(3)

  @@unique([identifier, token])
}
```

## 6.1 Application-Level Constraints

Prisma Schema ไม่สามารถบังคับทุกกฎได้ จึงต้องตรวจใน Domain Service:

```ts
const studentProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  displayName: z.string().trim().max(100).optional(),
  yearLevel: z.number().int().min(1).max(4),
})
```

```ts
const createBookingSchema = z.object({
  roomId: z.string().cuid(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  purpose: z.enum([
    "CAPSTONE_PROJECT",
    "SOFTWARE_PROJECT",
    "TEAM_MEETING",
    "SELF_LEARNING",
    "STUDENT_ACTIVITY",
    "OTHER",
  ]),
  purposeNote: z.string().trim().max(300).optional(),
  idempotencyKey: z.string().min(16).max(100),
})
```

เงื่อนไขเพิ่มเติม:

- `startsAt < endsAt`
- ระยะเวลาหารด้วย Slot ลงตัว
- Purpose `OTHER` ต้องมี `purposeNote`
- `ADMIN_BLOCK` ต้องมี `title`
- `USER_BOOKING` ต้องมี `purpose`
- User ต้องเป็นเจ้าของ Booking จึงยกเลิกเองได้
- Admin ยกเลิก Booking ใดก็ได้พร้อมเหตุผล

---

# 7. PostgreSQL Custom Migration

Prisma ยังไม่สามารถประกาศ PostgreSQL Exclusion Constraint โดยตรงใน Schema จึงเพิ่ม SQL ใน Migration

สร้าง Migration เปล่า:

```bash
npx prisma migrate dev --create-only --name add_reservation_no_overlap
```

เพิ่ม SQL ในไฟล์ Migration:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Reservation"
ADD CONSTRAINT "reservation_valid_time_range"
CHECK ("startsAt" < "endsAt");

ALTER TABLE "Reservation"
ADD CONSTRAINT "reservation_no_overlap"
EXCLUDE USING gist (
  "roomId" WITH =,
  tstzrange("startsAt", "endsAt", '[)') WITH &&
)
WHERE ("state" = 'ACTIVE');
```

## 7.1 Result

อนุญาต:

```text
Booking A: 10:00–11:00
Booking B: 11:00–12:00
```

ไม่อนุญาต:

```text
Booking A: 10:00–12:00
Booking B: 11:30–13:00
```

Booking และ Admin Block จะชนกันไม่ได้ เพราะใช้ตาราง Reservation เดียวกัน

## 7.2 Error Mapping

เมื่อ PostgreSQL ส่ง Exclusion Constraint Error ให้แปลงเป็น:

```http
409 Conflict
```

```json
{
  "code": "TIME_SLOT_CONFLICT",
  "message": "ช่วงเวลานี้เพิ่งถูกจองหรือถูกล็อก กรุณาเลือกช่วงเวลาใหม่"
}
```

---

# 8. User Flow

## 8.1 Main User Flow

```mermaid
flowchart TD
    A[เปิดเว็บไซต์] --> B{มี Gate Session หรือไม่}
    B -- ไม่มี --> C[หน้า Secret Gate]
    C --> D[กรอกรหัสลับ]
    D --> E{รหัสถูกต้องหรือไม่}
    E -- ไม่ถูกต้อง --> F[แสดง Error และ Rate Limit]
    F --> D
    E -- ถูกต้อง --> G[สร้าง HttpOnly Gate Cookie]
    B -- มี --> H[หน้า Home]
    G --> H

    H --> I[ดูสถานะห้อง]
    H --> J[ดูตาราง]
    H --> K[กดจองห้อง]

    K --> L{Login แล้วหรือไม่}
    L -- ยังไม่ Login --> M[Google Login]
    M --> N{เป็นอีเมลมหาวิทยาลัยหรือไม่}
    N -- ไม่ใช่ --> O[ปฏิเสธการเข้าใช้งาน]
    N -- ใช่ --> P{มี Student Profile หรือไม่}
    L -- Login แล้ว --> P

    P -- ไม่มี --> Q[สร้าง Profile ครั้งแรก]
    P -- มี --> R[หน้าเลือกวันและเวลา]
    Q --> R

    R --> S[เลือก Purpose]
    S --> T[ตรวจสอบข้อมูล]
    T --> U[Server Validation]
    U --> V{ผ่านทุกกฎหรือไม่}
    V -- ไม่ผ่าน --> W[แสดงสาเหตุและให้เลือกใหม่]
    W --> R
    V -- ผ่าน --> X[Transaction สร้าง Reservation]
    X --> Y{เวลาชนกันหรือไม่}
    Y -- ชน --> Z[409 Conflict]
    Z --> R
    Y -- ไม่ชน --> AA[จองสำเร็จ]
    AA --> AB[My Bookings]
```

## 8.2 Student Cancellation Flow

```mermaid
flowchart TD
    A[เปิด My Bookings] --> B[เลือกรายการ Upcoming]
    B --> C[กดยกเลิก]
    C --> D[Confirmation Dialog]
    D --> E{ยืนยันหรือไม่}
    E -- ไม่ --> A
    E -- ใช่ --> F[ตรวจสิทธิ์และเงื่อนไข]
    F --> G{ยกเลิกได้หรือไม่}
    G -- ไม่ได้ --> H[แสดง Error]
    G -- ได้ --> I[เปลี่ยน State เป็น CANCELLED]
    I --> J[บันทึก cancelledAt / cancelledBy]
    J --> K[บันทึก Audit Log]
    K --> L[คืน Slot เป็นเวลาว่าง]
```

## 8.3 Admin Booking Management Flow

```mermaid
flowchart TD
    A[Admin Dashboard] --> B[Booking List]
    B --> C[เลือก Booking]
    C --> D[Booking Detail Drawer]
    D --> E{Action}
    E -- ดูข้อมูล --> D
    E -- ยกเลิก --> F[กรอกเหตุผล]
    F --> G[Confirm Admin Action]
    G --> H[ตรวจ Admin Role]
    H --> I[เปลี่ยนเป็น CANCELLED]
    I --> J[บันทึก Audit Log]
    J --> K[อัปเดต Calendar]
```

## 8.4 Admin Room Block Flow

```mermaid
flowchart TD
    A[Admin Calendar] --> B[เลือกวันและเวลา]
    B --> C[กรอกหัวข้อกิจกรรม]
    C --> D[ตรวจ Conflict]
    D --> E{มี Booking ชนหรือไม่}
    E -- ไม่มี --> F[สร้าง ADMIN_BLOCK]
    E -- มี --> G[แสดง Booking ที่ได้รับผลกระทบ]
    G --> H{Admin เลือก}
    H -- ยกเลิก Action --> A
    H -- ยืนยันล็อกห้อง --> I[ยกเลิก Booking ที่ชน]
    I --> J[สร้าง ADMIN_BLOCK]
    F --> K[บันทึก Audit Log]
    J --> K
    K --> L[Calendar แสดงสาขาใช้ห้อง]
```

## 8.5 Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant Web as Next.js
    participant Auth as Auth.js
    participant Google
    participant DB as PostgreSQL

    User->>Web: กด Login
    Web->>Auth: เริ่ม Google OAuth
    Auth->>Google: Authorization Request
    Google-->>Auth: ID Token / Profile
    Auth->>Auth: ตรวจ email_verified และ hosted domain
    Auth->>DB: ค้นหา/สร้าง User
    DB-->>Auth: User + Role + Status
    Auth->>Auth: ตรวจ University Email และ User Status
    Auth-->>Web: สร้าง Session
    Web-->>User: เข้าหน้า Booking หรือ Profile
```

## 8.6 Booking Sequence

```mermaid
sequenceDiagram
    actor Student
    participant UI as Booking UI
    participant API as Server Action
    participant Policy as Booking Policy
    participant DB as PostgreSQL
    participant Audit as Audit Service

    Student->>UI: เลือกวัน เวลา และเหตุผล
    UI->>API: Submit + Idempotency Key
    API->>API: ตรวจ Session และ Profile
    API->>Policy: Validate Booking
    Policy->>DB: อ่าน Room Policy และ Weekly Count
    DB-->>Policy: Policy Data
    Policy-->>API: Valid
    API->>DB: Transaction Create Reservation
    DB-->>API: Reservation Created
    API->>Audit: BOOKING_CREATED
    Audit->>DB: Create Audit Log
    API-->>UI: 201 Created
    UI-->>Student: แสดง Booking Success
```

---

# 9. Wireframe

## 9.1 Secret Gate — Desktop

```text
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                        BLACKROOM                             │
│                 Enter. Build. Create.                        │
│                                                              │
│              ┌──────────────────────────────┐                │
│              │  เข้าสู่พื้นที่ของชาว SE       │                │
│              │                              │                │
│              │  Secret code                 │                │
│              │  [ ••••••••••••••••••• ]    │                │
│              │                              │                │
│              │  [      Enter Blackroom    ] │                │
│              │                              │                │
│              │  จำกัดสำหรับนักศึกษา SE       │                │
│              └──────────────────────────────┘                │
│                                                              │
│          Animated Blur Orb + Grid + Noise Background         │
└──────────────────────────────────────────────────────────────┘
```

### UX Notes

- กด Enter เพื่อ Submit ได้
- Error แสดงใต้ Input
- เมื่อกรอกผิดหลายครั้งให้ Cooldown
- ปุ่มมี Loading State
- ไม่แสดงรหัสตัวอย่างใน Production

---

## 9.2 Home — Desktop

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ BLACKROOM        Schedule       My bookings                 [Login/User] │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│ ┌────────────────────────────────────┐ ┌───────────────────────────────┐ │
│ │ ● ห้องว่างพร้อมใช้งาน               │ │ วันนี้                         │ │
│ │                                    │ │ 08:30 ─────────────── ว่าง     │ │
│ │ Available until 13:00              │ │ 10:00 █ Project               │ │
│ │                                    │ │ 12:00 ─────────────── ว่าง     │ │
│ │ [ จองห้อง ]  [ ดูตาราง ]            │ │ 13:00 █ Team meeting          │ │
│ └────────────────────────────────────┘ └───────────────────────────────┘ │
│                                                                          │
│ ┌──────────────────────────────────────────────────────────────────────┐ │
│ │ กติกาการใช้งาน                                                       │ │
│ │ จันทร์–ศุกร์ 08:30–16:00 · จองล่วงหน้า 7 วัน · ไม่เกิน 2 ครั้ง/สัปดาห์ │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

### Room Status Variants

```text
● ห้องว่าง
● กำลังใช้ห้อง — ว่างอีกครั้ง 13:00
● สาขาใช้ห้อง — เปิดอีกครั้งวันพรุ่งนี้ 08:30
● ปิดให้บริการแล้ว — เปิดวันทำการถัดไป 08:30
```

---

## 9.3 Home — Mobile

```text
┌──────────────────────────────┐
│ BLACKROOM              [☰]   │
├──────────────────────────────┤
│                              │
│ ┌──────────────────────────┐ │
│ │ ● ห้องว่าง               │ │
│ │                          │ │
│ │ พร้อมใช้งานถึง 13:00      │ │
│ │                          │ │
│ │ [      จองห้อง       ]    │ │
│ │ [      ดูตาราง       ]    │ │
│ └──────────────────────────┘ │
│                              │
│ วันนี้                        │
│ ┌──────────────────────────┐ │
│ │ 08:30  ว่าง              │ │
│ │ 10:00  โปรเจกต์จบ         │ │
│ │ 12:00  ว่าง              │ │
│ │ 13:00  ประชุมทีม          │ │
│ └──────────────────────────┘ │
│                              │
│ [Home] [Schedule] [Bookings] │
└──────────────────────────────┘
```

---

## 9.4 Public Schedule — Desktop

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ ตารางการใช้ห้อง                                      < 13–17 ก.ค. 2026 > │
├────────────┬────────────┬────────────┬────────────┬────────────┬─────────┤
│ เวลา       │ จันทร์ 13   │ อังคาร 14  │ พุธ 15     │ พฤหัส 16   │ ศุกร์ 17 │
├────────────┼────────────┼────────────┼────────────┼────────────┼─────────┤
│ 08:30      │ ว่าง        │ ว่าง        │ ว่าง        │ BLOCK      │ ว่าง     │
│ 09:00      │ ว่าง        │ PROJECT     │ ว่าง        │ BLOCK      │ ว่าง     │
│ 09:30      │ TEAM       │ PROJECT     │ ว่าง        │ BLOCK      │ ว่าง     │
│ 10:00      │ TEAM       │ PROJECT     │ ว่าง        │ ว่าง        │ ว่าง     │
│ ...        │ ...        │ ...         │ ...         │ ...        │ ...      │
└────────────┴────────────┴────────────┴────────────┴────────────┴─────────┘

Legend: [ว่าง] [มีผู้จอง] [สาขาใช้ห้อง] [เวลาผ่านแล้ว]
```

Guest เห็นเฉพาะ:

- เวลา
- สถานะว่าง/ไม่ว่าง
- Purpose แบบทั่วไป

Guest ไม่เห็น:

- ชื่อ
- รหัสนักศึกษา
- อีเมล
- หมายเหตุแบบละเอียด

---

## 9.5 Booking Calendar — Mobile

```text
┌──────────────────────────────┐
│ ← จองห้อง                    │
├──────────────────────────────┤
│ <       13–17 ก.ค.       >   │
│                              │
│ [จ.13] [อ.14] [พ.15] [พฤ.16] │
│                  [ศ.17]      │
│                              │
│ เลือกเวลา                     │
│ ┌──────────────────────────┐ │
│ │ 08:30        ว่าง         │ │
│ │ 09:00        ว่าง         │ │
│ │ 09:30        มีผู้จอง      │ │
│ │ 10:00        มีผู้จอง      │ │
│ │ 10:30        ว่าง         │ │
│ │ 11:00        ว่าง         │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ อังคาร 14 ก.ค.            │ │
│ │ 10:30–12:30 · 2 ชั่วโมง   │ │
│ │ [      ดำเนินการต่อ     ] │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### Time Slot States

```text
[Available]   เลือกได้
[Selected]    อยู่ในช่วงที่เลือก
[Reserved]    มีผู้จองแล้ว
[Blocked]     สาขาใช้ห้อง
[Past]        เวลาผ่านแล้ว
[Disabled]    นอกเวลาทำการ
```

---

## 9.6 Booking Purpose

```text
┌──────────────────────────────────────────────┐
│ เลือกวัตถุประสงค์                           │
│                                              │
│ [🎓 โปรเจกต์จบ]   [💻 ทำโปรเจกต์]             │
│ [👥 ประชุมทีม]    [📚 เรียนรู้/อ่านหนังสือ]    │
│ [🎯 กิจกรรม]      [✨ อื่น ๆ]                 │
│                                              │
│ รายละเอียดเพิ่มเติม                           │
│ ┌──────────────────────────────────────────┐ │
│ │ อธิบายเพิ่มเติมได้ไม่เกิน 300 ตัวอักษร     │ │
│ └──────────────────────────────────────────┘ │
│                                              │
│ [ย้อนกลับ]                      [ตรวจสอบข้อมูล]│
└──────────────────────────────────────────────┘
```

---

## 9.7 Booking Review

```text
┌──────────────────────────────────────────────┐
│ ตรวจสอบการจอง                               │
├──────────────────────────────────────────────┤
│ วันที่       อังคารที่ 14 กรกฎาคม 2026       │
│ เวลา        10:30–12:30                     │
│ ระยะเวลา    2 ชั่วโมง                        │
│ ผู้จอง      Neyri Example                   │
│ รหัส        674259024                       │
│ ชั้นปี      ปี 3                            │
│ เหตุผล      โปรเจกต์จบ                       │
│                                              │
│ [แก้ไข]                       [ยืนยันการจอง]  │
└──────────────────────────────────────────────┘
```

---

## 9.8 Booking Success

```text
┌──────────────────────────────────────────────┐
│                                              │
│                    ✓                         │
│              จองห้องสำเร็จ                   │
│                                              │
│          อังคาร 14 ก.ค. 2026                 │
│              10:30–12:30                     │
│                                              │
│ [ดูรายการของฉัน]       [กลับหน้าหลัก]         │
└──────────────────────────────────────────────┘
```

---

## 9.9 My Bookings — Mobile

```text
┌──────────────────────────────┐
│ การจองของฉัน                  │
├──────────────────────────────┤
│ [กำลังจะมาถึง] [ประวัติ]       │
│                              │
│ ┌──────────────────────────┐ │
│ │ จองสำเร็จ                │ │
│ │ อังคาร 14 ก.ค.           │ │
│ │ 10:30–12:30              │ │
│ │ โปรเจกต์จบ                │ │
│ │                          │ │
│ │ [ดูรายละเอียด] [ยกเลิก]   │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ กำลังใช้ห้อง              │ │
│ │ พุธ 15 ก.ค.              │ │
│ │ 13:00–15:00              │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

---

## 9.10 Profile Setup

```text
┌──────────────────────────────────────────────┐
│ ตั้งค่าโปรไฟล์นักศึกษา                        │
├──────────────────────────────────────────────┤
│ Email       674259024@webmail.npru.ac.th     │
│ รหัส        674259024                        │
│ ปีเข้า       2567                             │
│                                              │
│ ชื่อ        [____________________________]    │
│ นามสกุล    [____________________________]    │
│ ชื่อแสดง    [____________________________]    │
│ ชั้นปี      [ ปี 1 | ปี 2 | ปี 3 | ปี 4 ]      │
│                                              │
│                         [บันทึกและดำเนินการต่อ]│
└──────────────────────────────────────────────┘
```

---

## 9.11 Admin Dashboard

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ BLACKROOM ADMIN                     Search...             Admin Avatar   │
├───────────────┬──────────────────────────────────────────────────────────┤
│ Dashboard     │                                                          │
│ Calendar      │  ┌────────────┐ ┌────────────┐ ┌────────────┐           │
│ Bookings      │  │ ห้องตอนนี้ │ │ วันนี้      │ │ สัปดาห์นี้ │           │
│ Students      │  │ ว่าง       │ │ 4 รายการ   │ │ 12 รายการ  │           │
│ Audit Logs    │  └────────────┘ └────────────┘ └────────────┘           │
│ Settings      │                                                          │
│               │  การจองวันนี้                                             │
│               │  ┌────────────────────────────────────────────────────┐  │
│               │  │ เวลา | ผู้จอง | ชั้นปี | เหตุผล | สถานะ | Action │  │
│               │  ├────────────────────────────────────────────────────┤  │
│               │  │ 09:00 | ... | 3 | Project | Success | View       │  │
│               │  │ 13:00 | ... | 4 | Meeting | Upcoming| View       │  │
│               │  └────────────────────────────────────────────────────┘  │
└───────────────┴──────────────────────────────────────────────────────────┘
```

---

## 9.12 Admin Calendar

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Calendar                          [Day] [Week] [Month]   [+ ล็อกห้อง]      │
├──────────────────────────────────────────────────────────────────────────┤
│ 08:30 │                                                                      │
│ 09:00 │  USER BOOKING — Project                                              │
│ 10:00 │  USER BOOKING — Project                                              │
│ 11:00 │                                                                      │
│ 12:00 │  ADMIN BLOCK — กิจกรรมสาขา                                           │
│ 13:00 │  ADMIN BLOCK — กิจกรรมสาขา                                           │
│ 14:00 │                                                                      │
│ 15:00 │  USER BOOKING — Team Meeting                                         │
│ 16:00 │                                                                      │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 9.13 Booking Detail Drawer

```text
                                    ┌────────────────────────────────┐
                                    │ รายละเอียดการจอง              │
                                    ├────────────────────────────────┤
                                    │ ชื่อ: Neyri Example            │
                                    │ รหัส: 674259024                │
                                    │ ชั้นปี: 3                      │
                                    │ Email: 674...@webmail...       │
                                    │ วันที่: 14 ก.ค. 2026           │
                                    │ เวลา: 10:30–12:30              │
                                    │ เหตุผล: โปรเจกต์จบ             │
                                    │ สถานะ: จองสำเร็จ               │
                                    │                                │
                                    │ Timeline                       │
                                    │ ● Created 13 ก.ค. 20:10        │
                                    │                                │
                                    │ [ยกเลิกการจอง]                 │
                                    └────────────────────────────────┘
```

---

## 9.14 Admin Block Dialog

```text
┌──────────────────────────────────────────────┐
│ ล็อกห้องสำหรับกิจกรรมของสาขา                  │
├──────────────────────────────────────────────┤
│ วันที่       [ 16 กรกฎาคม 2026 ]             │
│ เวลาเริ่ม    [ 09:00 ]                       │
│ เวลาสิ้นสุด  [ 12:00 ]                       │
│ หัวข้อ       [ ประชุม/กิจกรรมของสาขา ]        │
│                                              │
│ ⚠ มีการจองที่ได้รับผลกระทบ 2 รายการ            │
│ [ดูรายการที่ได้รับผลกระทบ]                    │
│                                              │
│ [ยกเลิก]                    [ล็อกห้องและดำเนินการ]│
└──────────────────────────────────────────────┘
```

---

# 10. Route และ Permission Matrix

| Route | Guest | Student | Admin |
|---|---:|---:|---:|
| `/gate` | ✅ | ✅ | ✅ |
| `/` | ✅ หลังผ่าน Gate | ✅ | ✅ |
| `/schedule` | ✅ | ✅ | ✅ |
| `/login` | ✅ | ✅ | ✅ |
| `/book` | ❌ | ✅ | ✅ |
| `/my-bookings` | ❌ | ✅ | ✅ |
| `/profile` | ❌ | ✅ | ✅ |
| `/admin` | ❌ | ❌ | ✅ |
| `/admin/calendar` | ❌ | ❌ | ✅ |
| `/admin/bookings` | ❌ | ❌ | ✅ |
| `/admin/audit` | ❌ | ❌ | ✅ |

## 10.1 Server-Side Permission Rules

```ts
export async function requireStudent() {
  const session = await auth()

  if (!session?.user?.id) {
    throw new UnauthorizedError()
  }

  if (session.user.status !== "ACTIVE") {
    throw new ForbiddenError("USER_SUSPENDED")
  }

  return session.user
}

export async function requireAdmin() {
  const user = await requireStudent()

  if (!["ADMIN", "SUPER_ADMIN"].includes(user.role)) {
    throw new ForbiddenError("ADMIN_REQUIRED")
  }

  return user
}
```

ห้ามใช้การซ่อนปุ่มใน UI เป็น Authorization หลัก

---

# 11. Project Structure

```text
blackroom/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
│
├── public/
│   ├── icons/
│   ├── images/
│   └── textures/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   └── schedule/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (student)/
│   │   │   ├── book/
│   │   │   │   └── page.tsx
│   │   │   ├── my-bookings/
│   │   │   │   └── page.tsx
│   │   │   └── profile/
│   │   │       └── page.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── calendar/
│   │   │   ├── bookings/
│   │   │   ├── students/
│   │   │   ├── audit/
│   │   │   └── settings/
│   │   │
│   │   ├── api/
│   │   │   ├── gate/
│   │   │   ├── schedule/
│   │   │   ├── rooms/
│   │   │   ├── bookings/
│   │   │   ├── admin/
│   │   │   └── health/
│   │   │
│   │   ├── gate/
│   │   ├── login/
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── glass-card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── drawer.tsx
│   │   │   ├── status-chip.tsx
│   │   │   └── toast.tsx
│   │   ├── motion/
│   │   ├── booking/
│   │   ├── schedule/
│   │   └── admin/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── gate/
│   │   ├── booking/
│   │   ├── room/
│   │   ├── profile/
│   │   └── admin/
│   │
│   ├── server/
│   │   ├── dal/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── policies/
│   │   └── audit/
│   │
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── prisma.ts
│   │   ├── env.ts
│   │   ├── date-time.ts
│   │   ├── validation.ts
│   │   ├── idempotency.ts
│   │   └── errors.ts
│   │
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── animations.css
│   │   └── utilities.css
│   │
│   └── proxy.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
│
├── postman/
│   ├── Blackroom.postman_collection.json
│   └── Blackroom.local.postman_environment.json
│
├── docker-compose.yml
├── Dockerfile
├── playwright.config.ts
├── vitest.config.ts
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

# 12. API Contract เบื้องต้น

## 12.1 Public Schedule

```http
GET /api/schedule?room=blackroom&from=2026-07-13&to=2026-07-17
```

Response:

```json
{
  "room": {
    "id": "room_01",
    "slug": "blackroom",
    "name": "Blackroom"
  },
  "timezone": "Asia/Bangkok",
  "items": [
    {
      "id": "public_reservation_id",
      "startsAt": "2026-07-14T03:00:00.000Z",
      "endsAt": "2026-07-14T05:00:00.000Z",
      "availability": "RESERVED",
      "purpose": "CAPSTONE_PROJECT"
    }
  ]
}
```

ห้ามส่ง:

```text
name
studentId
email
purposeNote
createdById
```

## 12.2 Create Booking

```http
POST /api/bookings
Content-Type: application/json
```

```json
{
  "roomId": "cm_room_id",
  "startsAt": "2026-07-14T03:30:00.000Z",
  "endsAt": "2026-07-14T05:30:00.000Z",
  "purpose": "CAPSTONE_PROJECT",
  "purposeNote": "ประชุมและพัฒนาระบบโปรเจกต์จบ",
  "idempotencyKey": "a-long-random-client-generated-key"
}
```

Success:

```http
201 Created
```

```json
{
  "data": {
    "id": "cm_reservation_id",
    "displayStatus": "UPCOMING",
    "startsAt": "2026-07-14T03:30:00.000Z",
    "endsAt": "2026-07-14T05:30:00.000Z"
  }
}
```

## 12.3 Cancel Booking

```http
PATCH /api/bookings/:id/cancel
```

```json
{
  "reason": "แผนงานเปลี่ยนแปลง"
}
```

## 12.4 Admin Create Block

```http
POST /api/admin/blocks
```

```json
{
  "roomId": "cm_room_id",
  "startsAt": "2026-07-16T02:00:00.000Z",
  "endsAt": "2026-07-16T05:00:00.000Z",
  "title": "กิจกรรมของสาขาวิศวกรรมซอฟต์แวร์",
  "cancelConflictingBookings": true,
  "idempotencyKey": "admin-random-key"
}
```

---

# 13. Validation และ Error Codes

| HTTP | Code | ความหมาย |
|---:|---|---|
| 400 | INVALID_INPUT | Input ไม่ถูกต้อง |
| 401 | UNAUTHORIZED | ยังไม่ Login |
| 403 | GATE_REQUIRED | ยังไม่ผ่าน Secret Gate |
| 403 | UNIVERSITY_EMAIL_REQUIRED | ไม่ใช่อีเมลมหาวิทยาลัย |
| 403 | USER_SUSPENDED | User ถูกระงับ |
| 403 | ADMIN_REQUIRED | ต้องเป็น Admin |
| 404 | ROOM_NOT_FOUND | ไม่พบห้อง |
| 404 | BOOKING_NOT_FOUND | ไม่พบ Booking |
| 409 | TIME_SLOT_CONFLICT | เวลาชนกับรายการอื่น |
| 409 | IDEMPOTENCY_CONFLICT | Request เดิมถูกสร้างแล้ว |
| 422 | PROFILE_REQUIRED | ต้องตั้งค่า Profile |
| 422 | WEEKEND_NOT_ALLOWED | เสาร์–อาทิตย์จองไม่ได้ |
| 422 | OUTSIDE_BUSINESS_HOURS | นอกเวลาเปิดใช้ห้อง |
| 422 | ADVANCE_LIMIT_EXCEEDED | จองล่วงหน้าเกินกำหนด |
| 422 | WEEKLY_LIMIT_REACHED | เกิน 2 ครั้งต่อสัปดาห์ |
| 422 | INVALID_DURATION | ระยะเวลาไม่ถูกต้อง |
| 429 | RATE_LIMITED | Request ถี่เกินไป |

รูปแบบ Error:

```json
{
  "error": {
    "code": "WEEKLY_LIMIT_REACHED",
    "message": "คุณใช้สิทธิ์การจองครบ 2 ครั้งในสัปดาห์นี้แล้ว",
    "field": null
  }
}
```

---

# 14. Testing Blueprint

## 14.1 Unit Test

```text
Booking Policy
├── Monday–Friday allowed
├── Saturday rejected
├── Sunday rejected
├── Before 08:30 rejected
├── After 16:00 rejected
├── Duration below 60 minutes rejected
├── Duration above 240 minutes rejected
├── More than 7 days rejected
├── Third booking in week rejected
├── OTHER requires note
└── Display status derived correctly
```

## 14.2 Integration Test

ใช้ PostgreSQL จริงใน Docker:

```text
Database
├── Migration succeeds
├── Prisma relations work
├── Transaction rollback works
├── Exclusion constraint rejects overlap
├── Adjacent time ranges are accepted
├── Cancelled reservation releases slot
├── Admin block conflicts with booking
└── Audit log is created
```

## 14.3 E2E Critical Flow

```text
Guest
├── Enter secret code
├── View home
└── View public schedule

Student
├── Google login
├── University email accepted
├── Non-university email rejected
├── Create profile
├── Select date and time
├── Create booking
├── View my bookings
└── Cancel booking

Admin
├── Open dashboard
├── View booking details
├── Cancel booking
├── Create room block
└── View audit history
```

## 14.4 Concurrency Test

จำลอง User A และ User B จองเวลาเดียวกันพร้อมกัน:

```text
Expected:
User A → 201 Created
User B → 409 TIME_SLOT_CONFLICT
```

ห้ามเกิด:

```text
User A → 201
User B → 201
```

## 14.5 Responsive Test

Viewport แนะนำ:

```text
Mobile Small   360 × 800
Mobile         390 × 844
Tablet         768 × 1024
Laptop         1366 × 768
Desktop        1440 × 900
```

## 14.6 Accessibility Test

- ใช้ Keyboard ได้
- Focus Ring มองเห็น
- Dialog Trap Focus
- Status ไม่สื่อด้วยสีเพียงอย่างเดียว
- Contrast ผ่านเกณฑ์
- รองรับ Screen Reader Label
- รองรับ `prefers-reduced-motion`
- Touch Target อย่างน้อยประมาณ 44×44px

---

# 15. Definition of Done

ฟีเจอร์ถือว่าเสร็จเมื่อ:

- ผ่าน Acceptance Criteria
- ตรวจ Permission ฝั่ง Server
- Validate Input ด้วย Zod
- ไม่มี PII ใน Public API
- รองรับมือถือ 360px
- มี Loading, Empty และ Error State
- มี Unit Test สำหรับ Business Rule
- มี Integration Test สำหรับ Database Rule
- Critical Flow ผ่าน Playwright
- ไม่มี Double Booking แม้ Submit พร้อมกัน
- Admin Action มี Audit Log
- TypeScript, ESLint และ Build ผ่าน
- Prisma Migration ทดสอบแล้ว
- Preview Deployment ผ่าน Smoke Test
- UI ใช้งานได้เมื่อปิด Animation
- Error Message เป็นภาษาที่ผู้ใช้เข้าใจ

---

# ภาคผนวก A — Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blackroom"

AUTH_SECRET="replace-with-long-random-secret"
AUTH_GOOGLE_ID="google-client-id"
AUTH_GOOGLE_SECRET="google-client-secret"

ALLOWED_GOOGLE_DOMAIN="webmail.npru.ac.th"

BLACKROOM_GATE_CODE_HASH="hashed-secret-code"
BLACKROOM_GATE_COOKIE_SECRET="another-long-random-secret"

NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Blackroom"
NEXT_PUBLIC_TIMEZONE="Asia/Bangkok"
```

ห้าม Commit `.env` เข้า Git

---

# ภาคผนวก B — Seed Data

```ts
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const room = await prisma.room.upsert({
    where: { slug: "blackroom" },
    update: {},
    create: {
      slug: "blackroom",
      name: "Blackroom",
      description: "ห้องทำงานและเรียนรู้สำหรับนักศึกษาวิศวกรรมซอฟต์แวร์",
      location: "สาขาวิศวกรรมซอฟต์แวร์",
      capacity: 20,
      policy: {
        create: {
          timezone: "Asia/Bangkok",
          openTimeMinutes: 510,
          closeTimeMinutes: 960,
          slotMinutes: 30,
          minDurationMinutes: 60,
          maxDurationMinutes: 240,
          maxAdvanceDays: 7,
          weeklyLimit: 2,
          activeWeekdays: [1, 2, 3, 4, 5],
        },
      },
    },
  })

  console.log({ room })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

---

# ภาคผนวก C — Suggested First Milestones

```text
Milestone 1: Foundation
- Next.js + TypeScript
- Docker PostgreSQL
- Prisma Schema
- Migration + Seed
- Design Tokens

Milestone 2: Gate and Auth
- Secret Gate
- Auth.js Google
- University Domain Validation
- Student Profile

Milestone 3: Schedule and Booking
- Public Schedule
- Booking Calendar
- Policy Engine
- PostgreSQL Exclusion Constraint
- My Bookings

Milestone 4: Admin
- Dashboard
- Booking List
- Booking Detail
- Admin Cancel
- Room Block
- Audit Log

Milestone 5: Quality and Polish
- Unit / Integration / E2E
- Postman Collection
- Accessibility
- Animation
- Performance
- Vercel Deployment
```

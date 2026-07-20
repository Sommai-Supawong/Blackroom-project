import Link from "next/link";
import { BOOKING_RULES } from "@/lib/booking-rules";

const foundationItems = [
  "Next.js App Router + TypeScript",
  "Tailwind CSS v4",
  "Prisma ORM + PostgreSQL",
  "Docker Compose สำหรับฐานข้อมูล",
  "Health Check API",
  "Prisma Schema และ Seed Data",
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-24">
      <section className="max-w-3xl">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-violet-300">
          Project foundation
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          Blackroom
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
          โครงเริ่มต้นของระบบตรวจสอบตารางและจองห้องสำหรับนักศึกษา
          Software Engineering ก่อนนำ Design จาก Stitch AI มาพัฒนาเป็น UI จริง
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/schedule"
            className="rounded-xl bg-white px-5 py-3 text-center font-medium text-black transition hover:bg-zinc-200"
          >
            ดูโครงหน้าตาราง
          </Link>
          <a
            href="/api/health"
            className="rounded-xl border border-white/15 px-5 py-3 text-center font-medium transition hover:bg-white/5"
          >
            ตรวจ Health API
          </a>
        </div>
      </section>

      <section className="mt-16 grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-xl font-semibold">Foundation พร้อมแล้ว</h2>
          <ul className="mt-5 space-y-3 text-zinc-300">
            {foundationItems.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="text-emerald-400">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-xl font-semibold">Booking Rules เบื้องต้น</h2>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-zinc-500">วันเปิดใช้</dt>
              <dd className="mt-1 text-zinc-200">จันทร์–ศุกร์</dd>
            </div>
            <div>
              <dt className="text-zinc-500">เวลา</dt>
              <dd className="mt-1 text-zinc-200">
                {BOOKING_RULES.openTime}–{BOOKING_RULES.closeTime}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">จองล่วงหน้า</dt>
              <dd className="mt-1 text-zinc-200">
                {BOOKING_RULES.maxAdvanceDays} วัน
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">สิทธิ์รายสัปดาห์</dt>
              <dd className="mt-1 text-zinc-200">
                {BOOKING_RULES.weeklyLimit} ครั้ง
              </dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="mt-8 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-6">
        <h2 className="font-semibold text-amber-100">ลำดับถัดไป</h2>
        <p className="mt-2 leading-7 text-amber-50/75">
          ออกแบบหน้า Gate, Home, Schedule, Booking, My Bookings และ Admin
          ด้วย Stitch AI จากนั้นนำ Component และ Design Tokens มาลงในโครงนี้
        </p>
      </section>
    </main>
  );
}

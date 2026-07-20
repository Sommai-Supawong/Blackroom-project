import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-16">
      <p className="text-sm uppercase tracking-[0.25em] text-violet-300">
        UX/UI placeholder
      </p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">Admin Dashboard</h1>
      <p className="mt-5 max-w-2xl leading-8 text-zinc-300">
        หน้าจอนี้จะใช้ดู Booking List, Booking Detail, Room Block และ Audit Log
      </p>

      <div className="mt-10 min-h-64 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-6 text-zinc-500">
        พื้นที่สำหรับนำ Design จาก Stitch AI มาพัฒนาเป็น React Components
      </div>
    </main>
  );
}

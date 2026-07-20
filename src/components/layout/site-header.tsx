import Link from "next/link";

const links = [
  { href: "/", label: "หน้าหลัก" },
  { href: "/schedule", label: "ตารางห้อง" },
  { href: "/book", label: "จองห้อง" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-black/40 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-6 px-5">
        <Link href="/" className="font-semibold tracking-[0.2em]">
          BLACKROOM
        </Link>

        <nav aria-label="เมนูหลัก" className="flex gap-4 text-sm text-zinc-300">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

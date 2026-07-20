import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Blackroom",
    template: "%s | Blackroom",
  },
  description:
    "ระบบตรวจสอบตารางและจองห้อง Blackroom สำหรับนักศึกษาวิศวกรรมซอฟต์แวร์",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for seeding");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const room = await prisma.room.upsert({
    where: { slug: "blackroom" },
    update: {},
    create: {
      slug: "blackroom",
      name: "Blackroom",
      description:
        "ห้องทำงานและเรียนรู้สำหรับนักศึกษาสาขาวิศวกรรมซอฟต์แวร์",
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
    include: { policy: true },
  });

  console.log("Seeded room:", room.slug);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

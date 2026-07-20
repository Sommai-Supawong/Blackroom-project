import { NextResponse } from "next/server";
import { databasePool } from "@/lib/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checkedAt = new Date().toISOString();

  try {
    await databasePool.query("SELECT 1");

    return NextResponse.json({
      status: "ok",
      app: "blackroom",
      database: "connected",
      checkedAt,
    });
  } catch (error) {
    console.error("Health check failed:", error);

    return NextResponse.json(
      {
        status: "degraded",
        app: "blackroom",
        database: "disconnected",
        checkedAt,
      },
      { status: 503 },
    );
  }
}

import { sql } from "../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = sql();
    await db`SELECT 1`;
    return Response.json({
      status: "ok",
      database: "terhubung",
      waktu: new Date().toISOString(),
    });
  } catch {
    return Response.json(
      { status: "error", database: "tidak terhubung" },
      { status: 503 }
    );
  }
}

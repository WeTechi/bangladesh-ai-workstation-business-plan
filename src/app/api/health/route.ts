import { NextResponse, connection } from "next/server";
import { listAssumptionSets } from "@/lib/db/sqlite";


export async function GET() {
  // Cache Components prerenders route handlers by default; a health check that
  // reports a build-time database state is worse than no health check.
  await connection();
  try {
    return NextResponse.json({ ok: true, database: "reachable", sets: listAssumptionSets() });
  } catch (e) {
    return NextResponse.json({ ok: false, database: (e as Error).message }, { status: 500 });
  }
}

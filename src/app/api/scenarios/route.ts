import { NextResponse } from "next/server";
import { loadAssumptionSet, saveAssumptionSet } from "@/lib/db/sqlite";


export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "working-set";
  try {
    const payload = loadAssumptionSet(name);
    if (!payload) {
      return NextResponse.json({ ok: false, message: `No saved set called "${name}".` });
    }
    return NextResponse.json({ ok: true, message: `Loaded "${name}".`, payload });
  } catch (e) {
    return NextResponse.json(
      { ok: false, message: `Could not read the database: ${(e as Error).message}` },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; payload?: unknown };
    if (!body.payload) {
      return NextResponse.json({ ok: false, message: "No payload supplied." }, { status: 400 });
    }
    const name = body.name ?? "working-set";
    saveAssumptionSet(name, body.payload);
    return NextResponse.json({ ok: true, message: `Saved as "${name}".` });
  } catch (e) {
    return NextResponse.json(
      { ok: false, message: `Could not write to the database: ${(e as Error).message}` },
      { status: 500 },
    );
  }
}

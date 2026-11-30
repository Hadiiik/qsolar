import { NextResponse } from "next/server";
import { getAdapter } from "@/lib/verification/registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: { brand: string } }
) {
  const adapter = getAdapter(params.brand);
  if (!adapter) {
    return NextResponse.json(
      { status: "error", message: "UNKNOWN_BRAND" },
      { status: 404 }
    );
  }

  let input: string;
  try {
    const body = (await req.json()) as { input?: string };
    input = (body.input ?? "").trim();
  } catch {
    return NextResponse.json(
      { status: "error", message: "INVALID_BODY" },
      { status: 400 }
    );
  }

  if (!input) {
    return NextResponse.json(
      { status: "error", message: "SERIAL_REQUIRED" },
      { status: 400 }
    );
  }

  if (input.length > 100) {
    return NextResponse.json(
      { status: "error", message: "SERIAL_TOO_LONG" },
      { status: 400 }
    );
  }

  const result = await adapter.verify(input, req.signal);
  return NextResponse.json(result);
}
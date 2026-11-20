import { NextResponse } from "next/server";
import { resetEventAsync } from "@/lib/db-store";

export async function POST(req: Request) {
  try {
    const result = await resetEventAsync();
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to reset event." },
      { status: 500 }
    );
  }
}

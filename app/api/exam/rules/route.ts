import { NextResponse } from "next/server";
import { getContestRulesAsync, saveContestRulesAsync } from "@/lib/db-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const rules = await getContestRulesAsync();
    return NextResponse.json(
      { success: true, rules },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load contest rules from Firebase." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rules } = body;
    if (!Array.isArray(rules)) {
      return NextResponse.json(
        { success: false, error: "Rules must be an array of rule sections." },
        { status: 400 }
      );
    }
    await saveContestRulesAsync(rules);
    return NextResponse.json({ success: true, rules });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to save contest rules to Firebase." },
      { status: 500 }
    );
  }
}

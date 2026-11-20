import { NextResponse } from "next/server";
import { getAuditLogs } from "@/lib/db-store";

export async function GET() {
  try {
    const logs = getAuditLogs();
    return NextResponse.json({
      success: true,
      logs,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load audit logs." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getMasterConfigAsync, updateMasterConfig } from "@/lib/db-store";
import { MasterEventConfig } from "@/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const config = await getMasterConfigAsync();
    return NextResponse.json(
      {
        success: true,
        config,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load configuration." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { section, data, sections, adminId, adminName, reason } = body;

    let updatePayload: Partial<MasterEventConfig> = {};

    if (sections && typeof sections === "object") {
      updatePayload = sections;
    } else if (section && data !== undefined) {
      updatePayload = { [section]: data };

      // Keep examination duration in sync when event duration changes
      if (section === "event" && data.durationMinutes) {
        const numDuration = Number(data.durationMinutes);
        updatePayload.examination = {
          durationMinutes: numDuration,
        } as any;
        updatePayload.timerSettings = {
          totalEventMinutes: numDuration,
        } as any;
      }

      // Keep event duration in sync when timerSettings changes
      if (section === "timerSettings" && data.totalEventMinutes) {
        const numDuration = Number(data.totalEventMinutes);
        updatePayload.event = {
          durationMinutes: numDuration,
        } as any;
        updatePayload.examination = {
          durationMinutes: numDuration,
        } as any;
      }
    } else {
      return NextResponse.json(
        { success: false, error: "Section and configuration payload are required." },
        { status: 400 }
      );
    }

    const updated = updateMasterConfig(
      updatePayload,
      adminId || "super-admin",
      adminName || "Administrator",
      reason || (section ? `Updated ${section} settings` : "Administrative configuration update")
    );

    return NextResponse.json({
      success: true,
      message: "Configuration successfully updated.",
      config: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update configuration." },
      { status: 500 }
    );
  }
}

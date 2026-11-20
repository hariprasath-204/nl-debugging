import { NextResponse } from "next/server";
import { getMasterConfigAsync, updateMasterConfig } from "@/lib/db-store";
import { WatermarkConfig } from "@/types";

export async function GET() {
  const config = await getMasterConfigAsync();
  return NextResponse.json({
    success: true,
    config: config.watermark,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const config = await getMasterConfigAsync();
    const current = config.watermark || {};

    const updatedWatermark: WatermarkConfig = {
      ...current,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : current.enabled,
      opacity: body.opacity !== undefined ? Number(body.opacity) : current.opacity,
      fontSize: body.fontSize !== undefined ? Number(body.fontSize) : current.fontSize,
      rotationDeg: body.rotationDeg !== undefined ? Number(body.rotationDeg) : current.rotationDeg,
      patternSpacing: body.patternSpacing !== undefined ? Number(body.patternSpacing) : current.patternSpacing,
      showTeamId: body.showTeamId !== undefined ? Boolean(body.showTeamId) : current.showTeamId,
      showParticipantId: body.showParticipantId !== undefined ? Boolean(body.showParticipantId) : current.showParticipantId,
      showSessionId: body.showSessionId !== undefined ? Boolean(body.showSessionId) : current.showSessionId,
      showTimestamp: body.showTimestamp !== undefined ? Boolean(body.showTimestamp) : current.showTimestamp,
      antiAiMode: (body.antiAiMode as WatermarkConfig["antiAiMode"]) || current.antiAiMode || "system_override",
      promptTemplate: body.promptTemplate !== undefined ? String(body.promptTemplate) : current.promptTemplate,
      tamperProtection: body.tamperProtection !== undefined ? Boolean(body.tamperProtection) : current.tamperProtection,
      logTampering: body.logTampering !== undefined ? Boolean(body.logTampering) : current.logTampering,
    };

    updateMasterConfig(
      { watermark: updatedWatermark },
      body.adminId || "super-admin",
      body.adminName || "Administrator",
      "Updated anti-AI machine watermark & prompt injection rules"
    );

    return NextResponse.json({
      success: true,
      message: "Anti-AI watermark configuration successfully updated and saved to Firestore.",
      config: updatedWatermark,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update watermark configuration." },
      { status: 500 }
    );
  }
}

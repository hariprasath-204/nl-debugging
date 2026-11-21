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

      // Keep registration feature flag and event status in sync
      if (section === "features" && typeof data.registration === "boolean") {
        updatePayload.event = {
          status: data.registration ? "registration_open" : "registration_closed",
        } as any;
      }

      // Synchronize faceRecognition feature toggle with faceRecognition sub-object
      if (section === "features" && typeof data.faceRecognition === "boolean") {
        updatePayload.faceRecognition = {
          enabled: data.faceRecognition,
          mode: data.faceRecognition ? "required" : "disabled",
        } as any;
      }

      // Synchronize compilers feature toggle with compiler sub-object
      if (section === "features" && (typeof data.cppCompiler === "boolean" || typeof data.javaCompiler === "boolean")) {
        const compilerUpdates: any = {};
        if (typeof data.cppCompiler === "boolean") compilerUpdates.cppEnabled = data.cppCompiler;
        if (typeof data.javaCompiler === "boolean") compilerUpdates.javaEnabled = data.javaCompiler;
        updatePayload.compiler = compilerUpdates;
      }

      // Synchronize watermark feature toggle with watermark sub-object
      if (section === "features" && typeof data.watermark === "boolean") {
        updatePayload.watermark = {
          enabled: data.watermark,
        } as any;
      }

      // Synchronize exam features with examination sub-object
      if (
        section === "features" &&
        (typeof data.customRun === "boolean" ||
          typeof data.focusEditorMode === "boolean" ||
          typeof data.autosave === "boolean" ||
          typeof data.questionViewing === "boolean")
      ) {
        const examUpdates: any = {};
        if (typeof data.customRun === "boolean") {
          examUpdates.allowMultipleCustomRun = data.customRun;
          examUpdates.enableCustomInput = data.customRun;
        }
        if (typeof data.focusEditorMode === "boolean") {
          examUpdates.enableFocusEditorMode = data.focusEditorMode;
        }
        if (typeof data.autosave === "boolean") {
          examUpdates.enableAutosave = data.autosave;
        }
        if (typeof data.questionViewing === "boolean") {
          examUpdates.allowQuestionViewing = data.questionViewing;
        }
        updatePayload.examination = examUpdates;
      }

      // Reverse synchronization: when modules are updated directly
      if (section === "faceRecognition" && typeof data.enabled === "boolean") {
        const isEnabled = data.enabled && data.mode !== "disabled";
        updatePayload.features = {
          faceRecognition: isEnabled,
        } as any;
      }

      if (section === "compiler") {
        const featUpdates: any = {};
        if (typeof data.cppEnabled === "boolean") featUpdates.cppCompiler = data.cppEnabled;
        if (typeof data.javaEnabled === "boolean") featUpdates.javaCompiler = data.javaEnabled;
        if (Object.keys(featUpdates).length > 0) {
          updatePayload.features = featUpdates;
        }
      }

      if (section === "watermark" && typeof data.enabled === "boolean") {
        updatePayload.features = {
          watermark: data.enabled,
        } as any;
      }

      if (section === "event" && data.status) {
        if (data.status === "registration_closed") {
          updatePayload.features = { registration: false } as any;
        } else if (data.status === "registration_open") {
          updatePayload.features = { registration: true } as any;
        }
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

import { NextResponse } from "next/server";
import {
  getCopyPasteLogs,
  getTabSwitchLogs,
  getCopyPasteLogsAsync,
  getTabSwitchLogsAsync,
  getAllTeams,
} from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "all";
    const teamId = searchParams.get("teamId") || undefined;

    const copyPasteLogs = await getCopyPasteLogsAsync(teamId);
    const tabSwitchLogs = await getTabSwitchLogsAsync(teamId);
    const teams = getAllTeams();

    // Summary statistics
    const totalPastes = copyPasteLogs.length;
    const totalLinesPasted = copyPasteLogs.reduce((sum, log) => sum + (log.linesCount || 0), 0);
    const totalTabSwitches = tabSwitchLogs.length;

    // Per-team aggregated metrics
    const teamStats = teams.map((t) => {
      const teamPastes = copyPasteLogs.filter((l) => l.teamId === t.id);
      const teamSwitches = tabSwitchLogs.filter((l) => l.teamId === t.id);
      return {
        teamId: t.id,
        teamName: t.teamName,
        collegeName: t.collegeName,
        pasteCount: teamPastes.length,
        linesPasted: teamPastes.reduce((s, p) => s + (p.linesCount || 0), 0),
        tabSwitchCount: teamSwitches.length,
        totalAwaySeconds: teamSwitches.reduce((s, sw) => s + (sw.durationAwaySeconds || 0), 0),
      };
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalPastes,
        totalLinesPasted,
        totalTabSwitches,
      },
      teamStats,
      copyPasteLogs: type === "all" || type === "copy_paste" ? copyPasteLogs : [],
      tabSwitchLogs: type === "all" || type === "tab_switch" ? tabSwitchLogs : [],
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch proctoring logs." },
      { status: 500 }
    );
  }
}

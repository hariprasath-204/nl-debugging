import { NextResponse } from "next/server";
import { getAllTeams, appStore } from "@/lib/db-store";
import { executionQueue } from "@/lib/execution-queue";
import { getAllActiveSessions } from "@/lib/session-lock";

export async function GET(req: Request) {
  try {
    const teams = getAllTeams();
    const activeSessions = getAllActiveSessions();
    const queueMetrics = executionQueue.getMetrics();
    const submissions = Array.from(appStore.submissions.values());

    const registeredTeams = teams.length;
    const approvedTeams = teams.filter((t) => t.status === "approved").length;
    const pendingTeams = teams.filter((t) => t.status === "pending").length;
    const rejectedTeams = teams.filter((t) => t.status === "rejected").length;

    const notStartedTeams = teams.filter((t) => t.examStatus === "not_started").length;
    const codingTeams = teams.filter((t) => t.examStatus === "in_progress").length;
    const submittedTeams = teams.filter((t) => t.examStatus === "submitted").length;

    return NextResponse.json({
      success: true,
      stats: {
        totalTeams: registeredTeams,
        approvedTeams,
        pendingTeams,
        rejectedTeams,
        activeTeamsCount: activeSessions.length,
        notStartedTeams,
        codingTeams,
        submittedTeams,
        totalSubmissions: submissions.length,
        queueMetrics,
        systemHealth: {
          firebaseStatus: "healthy",
          compilerStatus: queueMetrics.providerStatus,
          apiEndpoint: process.env.ONLINECOMPILER_API_URL || "https://api.onlinecompiler.io/api/v2/piston/execute",
          lastChecked: Date.now(),
        },
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load admin stats." },
      { status: 500 }
    );
  }
}

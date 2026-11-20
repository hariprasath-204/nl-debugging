import { NextResponse } from "next/server";
import { getTeamAsync } from "@/lib/db-store";
import { validateSessionAsync, recordHeartbeat } from "@/lib/session-lock";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const teamId = body.teamId || req.headers.get("x-team-id");
    const token = body.token || req.headers.get("x-session-token");

    if (!teamId || !token) {
      return NextResponse.json(
        { success: false, error: "Missing session credentials." },
        { status: 401 }
      );
    }

    const validation = await validateSessionAsync(teamId, token);
    if (!validation.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: validation.reason,
          error: validation.message,
        },
        { status: 409 }
      );
    }

    recordHeartbeat(teamId, token);
    const team = await getTeamAsync(teamId);

    if (!team) {
      return NextResponse.json(
        { success: false, error: "Team record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      valid: true,
      team: {
        id: team.id,
        teamName: team.teamName,
        collegeName: team.collegeName,
        status: team.status,
        examStatus: team.examStatus,
        members: team.members,
        startedAt: team.startedAt,
        deadlineAt: team.deadlineAt,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Session verification failed." },
      { status: 500 }
    );
  }
}

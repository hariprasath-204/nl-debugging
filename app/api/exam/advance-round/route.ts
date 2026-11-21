import { NextResponse } from "next/server";
import { getTeamAsync, saveTeamAsync } from "@/lib/db-store";
import { validateSessionAsync } from "@/lib/session-lock";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { teamId, token, roundId } = body;

    if (!teamId || !token || !roundId) {
      return NextResponse.json(
        { success: false, error: "Team ID, Token, and Round ID are required." },
        { status: 400 }
      );
    }

    const sessionCheck = await validateSessionAsync(teamId, token);
    if (!sessionCheck.allowed) {
      return NextResponse.json(
        { success: false, code: "ALREADY_LOGGED_IN", error: sessionCheck.message },
        { status: 409 }
      );
    }

    const team = await getTeamAsync(teamId);
    if (!team) {
      return NextResponse.json(
        { success: false, error: "Team record not found." },
        { status: 404 }
      );
    }

    team.currentRoundId = roundId;
    await saveTeamAsync(team);

    return NextResponse.json({
      success: true,
      message: "Round advanced successfully.",
      currentRoundId: team.currentRoundId,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to advance round." },
      { status: 500 }
    );
  }
}

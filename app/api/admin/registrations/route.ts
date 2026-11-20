import { NextResponse } from "next/server";
import { getAllTeamsAsync, getTeamAsync, saveTeam } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");

    if (teamId) {
      const team = await getTeamAsync(teamId);
      if (!team) {
        return NextResponse.json(
          { success: false, error: "Team not found in Firebase registry." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        team,
      });
    }

    const teams = await getAllTeamsAsync();
    return NextResponse.json({
      success: true,
      teams,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch registrations." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { teamId, action, rejectionReason } = body;

    if (!teamId || !action) {
      return NextResponse.json(
        { success: false, error: "Team ID and Action (approve/reject) are required." },
        { status: 400 }
      );
    }

    const team = await getTeamAsync(teamId);
    if (!team) {
      return NextResponse.json(
        { success: false, error: "Team not found." },
        { status: 404 }
      );
    }

    if (action === "approve") {
      team.status = "approved";
      team.approvedAt = Date.now();
      team.approvedBy = "Admin";
      team.rejectionReason = undefined;
    } else if (action === "reject") {
      team.status = "rejected";
      team.rejectionReason = rejectionReason || "Does not meet event eligibility criteria.";
    }

    team.updatedAt = Date.now();
    await saveTeam(team);

    return NextResponse.json({
      success: true,
      message: `Team ${team.id} has been ${team.status}.`,
      team,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update registration status." },
      { status: 500 }
    );
  }
}

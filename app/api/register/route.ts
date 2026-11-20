import { NextResponse } from "next/server";
import { saveTeamAsync, getAllTeamsAsync, getMasterConfigAsync } from "@/lib/db-store";
import { Team, Participant } from "@/types";
import { generateTeamId } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const config = await getMasterConfigAsync();

    // Check feature flag & event status
    if (config.features.registration === false) {
      return NextResponse.json(
        { success: false, error: "Team registration is currently closed by event administrators." },
        { status: 403 }
      );
    }

    if (config.features.maintenanceMode) {
      return NextResponse.json(
        { success: false, error: config.features.maintenanceMessage || "Platform under maintenance." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { teamName, collegeName, department, leaderIndex, members } = body;

    // Strict validations
    if (!teamName || !collegeName || !department) {
      return NextResponse.json(
        { success: false, error: "Team Name, College Name, and Department are required." },
        { status: 400 }
      );
    }

    // Dynamic team size check
    const requiredSize = config.team?.requiredMembers || 3;
    if (!Array.isArray(members) || members.length < 1) {
      return NextResponse.json(
        {
          success: false,
          error: `Please add members to your team.`,
        },
        { status: 400 }
      );
    }

    // Validate each member against live registered teams from Firestore
    const existingTeams = await getAllTeamsAsync();
    const allRegisteredEmails = new Set<string>();
    const allRegisteredRegNos = new Set<string>();

    for (const t of existingTeams) {
      if (t.members && Array.isArray(t.members)) {
        for (const m of t.members) {
          if (m.email) allRegisteredEmails.add(m.email.toLowerCase().trim());
          if (m.registerNumber) allRegisteredRegNos.add(m.registerNumber.toLowerCase().trim());
        }
      }
    }

    const currentRegNos = new Set<string>();
    const currentEmails = new Set<string>();
    const sanitizedMembers: Participant[] = [];
    const validMemberCount = members.length;

    for (let i = 0; i < validMemberCount; i++) {
      const m = members[i];
      if (!m.name?.trim() || !m.registerNumber?.trim() || !m.email?.trim() || !m.mobile?.trim()) {
        return NextResponse.json(
          { success: false, error: `All text fields (Name, Reg No, Email, Mobile) are required for Member ${i + 1}.` },
          { status: 400 }
        );
      }

      const email = m.email.toLowerCase().trim();
      const regNo = m.registerNumber.toLowerCase().trim();

      // Check within current team
      if (currentEmails.has(email)) {
        return NextResponse.json(
          { success: false, error: `Duplicate email '${email}' detected within the team.` },
          { status: 400 }
        );
      }
      if (currentRegNos.has(regNo)) {
        return NextResponse.json(
          { success: false, error: `Duplicate register number '${regNo}' detected within the team.` },
          { status: 400 }
        );
      }

      currentEmails.add(email);
      currentRegNos.add(regNo);

      // Check against existing registered teams
      if (allRegisteredEmails.has(email)) {
        return NextResponse.json(
          { success: false, error: `Student with email '${email}' is already registered in another team.` },
          { status: 409 }
        );
      }
      if (allRegisteredRegNos.has(regNo)) {
        return NextResponse.json(
          {
            success: false,
            error: `Student with register number '${regNo}' is already registered in another team.`,
          },
          { status: 409 }
        );
      }

      // Safe photo handling (Prevent Firestore 1MB document overflow)
      let photoUrl = m.photoUrl?.trim();
      if (!photoUrl || photoUrl.length > 90000) {
        photoUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(m.name.trim())}&backgroundColor=121624&textColor=ffd700`;
      }

      sanitizedMembers.push({
        id: `mem-${Date.now()}-${i + 1}`,
        name: m.name.trim(),
        registerNumber: m.registerNumber.trim().toUpperCase(),
        email,
        mobile: m.mobile.trim(),
        photoUrl,
        isLeader: i === (leaderIndex ?? 0),
        verified: false,
      });
    }

    // Generate unique sequential Team ID based on existing Firestore teams
    const nextSequence = existingTeams.length + 1;
    const teamId = generateTeamId(nextSequence);
    const leader = sanitizedMembers[leaderIndex ?? 0] || sanitizedMembers[0];

    const newTeam: Team = {
      id: teamId,
      teamName: teamName.trim(),
      collegeName: collegeName.trim(),
      department: department.trim(),
      leaderEmail: leader.email,
      leaderRegisterNumber: leader.registerNumber,
      members: sanitizedMembers,
      status: "approved", // Approved immediately so candidates can log in directly
      createdAt: Date.now(),
      updatedAt: Date.now(),
      examStatus: "not_started",
    };

    // Save directly to Firestore and await confirmation
    await saveTeamAsync(newTeam);

    return NextResponse.json({
      success: true,
      message: `Team registration submitted successfully! Your Team ID is ${newTeam.id}. You may now proceed directly to Team Login.`,
      team: {
        id: newTeam.id,
        teamName: newTeam.teamName,
        collegeName: newTeam.collegeName,
        department: newTeam.department,
        leaderName: leader.name,
        leaderEmail: leader.email,
        status: newTeam.status,
        members: newTeam.members.map((m) => ({
          name: m.name,
          registerNumber: m.registerNumber,
          isLeader: m.isLeader,
          photoUrl: m.photoUrl,
        })),
      },
    });
  } catch (err: any) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process registration." },
      { status: 500 }
    );
  }
}

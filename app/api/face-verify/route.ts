import { NextResponse } from "next/server";
import { getTeamAsync, saveTeamAsync, getMasterConfigAsync } from "@/lib/db-store";
import { performFaceVerification } from "@/lib/face-verification";

export async function POST(req: Request) {
  try {
    const config = await getMasterConfigAsync();

    const body = await req.json();
    const teamId = (body.teamId || "").trim().toUpperCase();
    const participantId = (body.participantId || body.memberId || "").trim();
    const memberIndex = typeof body.memberIndex === "number" ? body.memberIndex : -1;
    const livePhoto = body.livePhotoBase64 || body.liveImage || "";

    if (!teamId || (!participantId && memberIndex < 0)) {
      return NextResponse.json(
        { success: false, error: "Team ID and Participant identifier are required." },
        { status: 400 }
      );
    }

    const team = await getTeamAsync(teamId);
    if (!team) {
      return NextResponse.json(
        { success: false, error: `Team '${teamId}' not found.` },
        { status: 404 }
      );
    }

    // Find member by id, memberIndex, or registerNumber
    let member = team.members.find((m) => m.id === participantId);
    if (!member && memberIndex >= 0 && memberIndex < team.members.length) {
      member = team.members[memberIndex];
    }
    if (!member) {
      member = team.members.find((m) => m.registerNumber?.toLowerCase() === participantId.toLowerCase());
    }
    if (!member && !isNaN(Number(participantId)) && Number(participantId) < team.members.length) {
      member = team.members[Number(participantId)];
    }
    if (!member) {
      member = team.members[0];
    }

    if (!member) {
      return NextResponse.json(
        { success: false, error: "Member not registered with this team." },
        { status: 404 }
      );
    }

    // If face recognition is disabled by admin, mark verified automatically
    const isFaceDisabled =
      config.features?.faceRecognition === false ||
      !config.faceRecognition?.enabled ||
      config.faceRecognition?.mode === "disabled";

    if (isFaceDisabled) {
      member.verified = true;
      member.faceMatchScore = 100;
      member.verificationTimestamp = Date.now();
      await saveTeamAsync(team);

      const allMembersVerified = team.members.every((m) => m.verified);
      return NextResponse.json({
        success: true,
        participantId: member.id,
        participantName: member.name,
        verified: true,
        score: 100,
        confidence: 1.0,
        status: "verified",
        message: "Face recognition is disabled by competition administrator. Identity verified.",
        allMembersVerified,
        members: team.members.map((m) => ({
          id: m.id,
          name: m.name,
          verified: m.verified,
          score: m.faceMatchScore,
        })),
      });
    }

    if (!livePhoto) {
      return NextResponse.json(
        { success: false, error: "Camera snapshot is required for biometric verification." },
        { status: 400 }
      );
    }

    // Ensure member has reference photo URL
    const refPhoto =
      member.photoUrl?.trim() ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}&backgroundColor=121624&textColor=ffd700`;

    const rawThreshold = config.faceRecognition?.minConfidenceThreshold ?? 52.0;
    const threshold = rawThreshold > 65 ? 52.0 : rawThreshold;

    const verification = await performFaceVerification({
      teamId: team.id,
      participantId: member.id,
      livePhotoBase64: livePhoto,
      referencePhotoUrl: refPhoto,
      minThreshold: threshold,
    });

    if (!verification.verified) {
      member.verified = false;
      member.faceMatchScore = verification.score;
      await saveTeamAsync(team);

      return NextResponse.json({
        success: false,
        verified: false,
        participantId: member.id,
        participantName: member.name,
        score: verification.score,
        confidence: verification.score / 100,
        status: verification.status,
        error: verification.message,
        message: verification.message,
        requiresManualReview: verification.requiresManualReview || false,
        allMembersVerified: false,
        members: team.members.map((m) => ({
          id: m.id,
          name: m.name,
          verified: m.verified || false,
          score: m.faceMatchScore || 0,
        })),
      }, { status: 400 });
    }

    // Biometric match passed threshold
    member.verified = true;
    member.faceMatchScore = verification.score;
    member.verificationTimestamp = Date.now();

    const allMembersVerified = team.members.every((m) => m.verified);
    if (allMembersVerified) {
      team.status = "approved";
    }

    await saveTeamAsync(team);

    return NextResponse.json({
      success: true,
      participantId: member.id,
      participantName: member.name,
      verified: true,
      score: member.faceMatchScore,
      confidence: member.faceMatchScore / 100,
      status: "verified",
      message: verification.message,
      requiresManualReview: false,
      allMembersVerified,
      members: team.members.map((m) => ({
        id: m.id,
        name: m.name,
        verified: m.verified,
        score: m.faceMatchScore,
      })),
    });
  } catch (err: any) {
    console.error("Face verify route error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Face verification failed." },
      { status: 500 }
    );
  }
}

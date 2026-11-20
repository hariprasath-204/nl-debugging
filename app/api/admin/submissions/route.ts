import { NextResponse } from "next/server";
import { appStore, getAllSubmissionsAsync, getTeamCopyPasteCount, getTeamTabSwitchCount } from "@/lib/db-store";
import { Submission, LeaderboardEntry } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");

    const submissions = await getAllSubmissionsAsync();

    if (teamId) {
      const teamSubmissions = submissions.filter((s) => s.teamId === teamId);
      return NextResponse.json({
        success: true,
        submission: teamSubmissions[0] || null,
        submissions: teamSubmissions,
      });
    }

    // Calculate internal leaderboard with multi-dimensional metrics
    const leaderboard: LeaderboardEntry[] = submissions
      .map((sub) => {
        const team = appStore.teams.get(sub.teamId);
        const startTime = sub.startTime || team?.startedAt || (sub.submittedAt - 1000 * 60 * 45);
        const endTime = sub.endTime || sub.submittedAt;
        const diffMs = Math.max(1000, endTime - startTime);
        const mins = Math.floor(diffMs / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);

        const cpCount = sub.copyPasteCount !== undefined ? sub.copyPasteCount : getTeamCopyPasteCount(sub.teamId);
        const tsCount = sub.tabSwitchCount !== undefined ? sub.tabSwitchCount : getTeamTabSwitchCount(sub.teamId);
        const loc = sub.linesOfCode || sub.sourceCode.split("\n").length;

        return {
          rank: 0,
          teamId: sub.teamId,
          teamName: sub.teamName,
          collegeName: sub.collegeName,
          solved: !!sub.allPassed,
          score: sub.score || 0,
          testCasesPassed: sub.passedCount || 0,
          totalTestCases: sub.totalHiddenTests || 4,
          linesOfCode: loc,
          startTime,
          endTime,
          timeTakenMinutes: Math.max(1, mins),
          timeTakenFormatted: sub.timeTakenFormatted || `${mins}m ${secs.toString().padStart(2, "0")}s`,
          copyPasteCount: cpCount,
          tabSwitchCount: tsCount,
          submittedAt: sub.submittedAt,
          language: sub.language.toUpperCase(),
        };
      })
      .sort((a, b) => {
        // Priority 1: Solved all test cases
        if (a.solved !== b.solved) return a.solved ? -1 : 1;
        // Priority 2: Higher score
        if (a.score !== b.score) return b.score - a.score;
        // Priority 3: More test cases passed
        if (a.testCasesPassed !== b.testCasesPassed) return b.testCasesPassed - a.testCasesPassed;
        // Priority 4: Faster time taken
        if (a.timeTakenMinutes !== b.timeTakenMinutes) return a.timeTakenMinutes - b.timeTakenMinutes;
        // Priority 5: Lower copy-paste count (anti-cheating integrity bonus)
        if (a.copyPasteCount !== b.copyPasteCount) return a.copyPasteCount - b.copyPasteCount;
        // Priority 6: Concise lines of code
        return a.linesOfCode - b.linesOfCode;
      })
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    return NextResponse.json({
      success: true,
      submissions,
      leaderboard,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load submissions." },
      { status: 500 }
    );
  }
}

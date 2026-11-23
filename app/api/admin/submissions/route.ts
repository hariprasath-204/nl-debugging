import { NextResponse } from "next/server";
import {
  appStore,
  getAllSubmissionsAsync,
  getAllTestCaseRunsAsync,
  getTeamCopyPasteCount,
  getTeamTabSwitchCount,
  getTeamAsync,
} from "@/lib/db-store";
import { Submission, LeaderboardEntry, QuestionTiming } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");
    const type = searchParams.get("type"); // "testcases" or undefined

    // 1. If fetching for Test Case & Code Results menu (Menu 15), return all testcase runs
    if (type === "testcases") {
      const allRuns = await getAllTestCaseRunsAsync();
      if (teamId) {
        const teamRuns = allRuns.filter((s) => s.teamId === teamId);
        return NextResponse.json({
          success: true,
          submission: teamRuns[0] || null,
          submissions: teamRuns,
        });
      }
      return NextResponse.json({
        success: true,
        submission: allRuns[0] || null,
        submissions: allRuns,
      });
    }

    // 2. Default: ONLY return official submissions where all test cases passed (Menu 12 & Menu 13)
    const submissions = await getAllSubmissionsAsync(false);

    if (teamId) {
      const teamSubmissions = submissions.filter((s) => s.teamId === teamId);
      return NextResponse.json({
        success: true,
        submission: teamSubmissions[0] || null,
        submissions: teamSubmissions,
      });
    }

    // Group submissions by team to aggregate multi-question tournament data
    const teamSubmissionsMap = new Map<string, Submission[]>();
    for (const sub of submissions) {
      const list = teamSubmissionsMap.get(sub.teamId) || [];
      list.push(sub);
      teamSubmissionsMap.set(sub.teamId, list);
    }

    // Also include registered teams that have started the arena even if they haven't submitted yet
    const allTeamIds = new Set<string>([
      ...Array.from(teamSubmissionsMap.keys()),
      ...Array.from(appStore.teams.keys()),
    ]);

    const leaderboardRaw: (LeaderboardEntry & { effectiveTimeSeconds: number })[] = [];

    for (const tId of allTeamIds) {
      const team = appStore.teams.get(tId);
      const subs = teamSubmissionsMap.get(tId) || [];

      // If team has no submissions and hasn't started the exam, skip unstarted teams from the live competition table
      if (subs.length === 0 && (!team || team.examStatus === "not_started")) {
        continue;
      }

      const teamName = team?.teamName || subs[0]?.teamName || `Team ${tId}`;
      const collegeName = team?.collegeName || subs[0]?.collegeName || "Collegiate Arena";
      const language = subs[0]?.language?.toUpperCase() || "CPP";

      // Group passed submissions by unique questionId so each question is only counted ONCE!
      const uniqueSolvedQuestions = new Map<string, Submission>();
      for (const s of subs) {
        if (!s.allPassed) continue;
        const qKey = s.questionId || s.id;
        const existing = uniqueSolvedQuestions.get(qKey);
        if (!existing || s.submittedAt > existing.submittedAt) {
          uniqueSolvedQuestions.set(qKey, s);
        }
      }

      const solvedList = Array.from(uniqueSolvedQuestions.values());
      const totalQuestionsCount = 5; // Tournament consists of 5 questions
      const tournamentTotalTests = totalQuestionsCount * 3; // Exactly 15 tests total (3 tests per question)

      let totalPassed = 0;
      let totalTests = tournamentTotalTests;
      let totalLOC = 0;

      for (const sq of solvedList) {
        totalPassed += sq.passedCount || 3;
        totalLOC += sq.linesOfCode || (sq.sourceCode ? sq.sourceCode.split("\n").length : 0);
      }

      // If team solved all 5 questions, cap passed at exactly 15 and tests at 15
      if (solvedList.length >= totalQuestionsCount) {
        totalPassed = tournamentTotalTests;
        totalTests = tournamentTotalTests;
      } else if (solvedList.length > 0) {
        totalPassed = solvedList.length * 3;
        totalTests = tournamentTotalTests;
      }

      const isAllSolved = solvedList.length >= totalQuestionsCount && totalPassed === tournamentTotalTests;
      const avgScore = isAllSolved ? 100 : Math.round((totalPassed / (totalTests || 1)) * 100);

      // Extract individual question solve times (only for completed questions)
      const questionTimings: QuestionTiming[] = [];
      if (team?.questionSolveTimes && Object.keys(team.questionSolveTimes).length > 0) {
        Object.values(team.questionSolveTimes).forEach((qt) => {
          questionTimings.push(qt);
        });
      } else {
        // Fallback from unique solved questions
        solvedList.forEach((s) => {
          questionTimings.push({
            questionId: s.questionId || s.id,
            questionTitle: s.questionTitle || "Mission Challenge",
            startedAt: s.startTime || s.submittedAt - 60000,
            submittedAt: s.submittedAt,
            timeTakenSeconds: s.questionSolveTimeSeconds || (s.timeTakenMinutes || 1) * 60,
            timeTakenFormatted: s.questionSolveTimeFormatted || s.timeTakenFormatted || "1m",
            passedCount: s.passedCount || 3,
            totalTests: s.totalHiddenTests || 3,
            score: s.score || 100,
          });
        });
      }

      // Timing calculations
      const firstSubTime = subs.length > 0 ? Math.min(...subs.map((s) => s.submittedAt)) : Date.now();
      const lastSubTime = subs.length > 0 ? Math.max(...subs.map((s) => s.submittedAt)) : Date.now();
      const startTime = team?.startedAt || (firstSubTime - 1000 * 60 * 45);
      const endTime = team?.finishedAt || lastSubTime;

      const rawElapsedSec = Math.max(1, Math.floor((endTime - startTime) / 1000));
      const totalFinishTimeSeconds = team?.totalFinishTimeSeconds || rawElapsedSec;

      const fMins = Math.floor(totalFinishTimeSeconds / 60);
      const fSecs = totalFinishTimeSeconds % 60;
      const totalFinishTimeFormatted =
        team?.totalFinishTimeFormatted || `${fMins}m ${fSecs.toString().padStart(2, "0")}s`;

      // Proctoring metrics
      const cpCount =
        subs[0]?.copyPasteCount !== undefined
          ? subs[0].copyPasteCount
          : getTeamCopyPasteCount(tId);
      const tsCount =
        subs[0]?.tabSwitchCount !== undefined
          ? subs[0].tabSwitchCount
          : getTeamTabSwitchCount(tId);

      // Proctoring penalties
      const pasteDeductionPoints = cpCount * 5;
      const netScore = Math.max(0, avgScore - pasteDeductionPoints);

      const excessTabSwitches = Math.max(0, tsCount - 2);
      const tabPenaltySeconds = excessTabSwitches * 180; // +3 mins per excess switch
      const effectiveTimeSeconds = totalFinishTimeSeconds + tabPenaltySeconds;

      const isDisqualified = tsCount > 10;

      leaderboardRaw.push({
        rank: 0,
        teamId: tId,
        teamName,
        collegeName,
        solved: isAllSolved,
        score: avgScore,
        netScore,
        testCasesPassed: totalPassed,
        totalTestCases: totalTests,
        linesOfCode: totalLOC,
        startTime,
        endTime,
        timeTakenMinutes: Math.max(1, Math.floor(effectiveTimeSeconds / 60)),
        timeTakenFormatted: totalFinishTimeFormatted,
        totalFinishTimeSeconds,
        totalFinishTimeFormatted,
        questionTimings,
        copyPasteCount: cpCount,
        tabSwitchCount: tsCount,
        submittedAt: lastSubTime,
        language,
        isDisqualified,
        effectiveTimeSeconds,
      });
    }

    // Multi-Tier Deterministic Sorting Hierarchy (from LEADERBOARD_AND_WINNER_CALCULATION.md)
    leaderboardRaw.sort((a, b) => {
      // Gate: Disqualified teams always rank at the bottom
      if (a.isDisqualified !== b.isDisqualified) {
        return a.isDisqualified ? 1 : -1;
      }

      // Tier 1: 100% Solved (all hidden tests passed) priority
      if (a.solved !== b.solved) {
        return a.solved ? -1 : 1;
      }

      // Tier 2: Higher Net Score
      const netA = a.netScore !== undefined ? a.netScore : a.score;
      const netB = b.netScore !== undefined ? b.netScore : b.score;
      if (netA !== netB) {
        return netB - netA;
      }

      // Tier 3: More total hidden test cases passed
      if (a.testCasesPassed !== b.testCasesPassed) {
        return b.testCasesPassed - a.testCasesPassed;
      }

      // Tier 4: Faster effective finish time taken
      if (a.effectiveTimeSeconds !== b.effectiveTimeSeconds) {
        return a.effectiveTimeSeconds - b.effectiveTimeSeconds;
      }

      // Tier 5: Fair-play integrity score (fewer violations)
      const violationsA = a.copyPasteCount + a.tabSwitchCount;
      const violationsB = b.copyPasteCount + b.tabSwitchCount;
      if (violationsA !== violationsB) {
        return violationsA - violationsB;
      }

      // Tier 6: Code brevity (fewer lines of code)
      return a.linesOfCode - b.linesOfCode;
    });

    const leaderboard: LeaderboardEntry[] = leaderboardRaw.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));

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

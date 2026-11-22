import { NextResponse } from "next/server";
import {
  getTeamAsync,
  saveTeamAsync,
  getActiveQuestionAsync,
  getAllQuestionsAsync,
  evaluateSubmission,
  getCodeDraft,
  saveCodeDraft,
  getMasterConfigAsync,
  saveSubmissionAsync,
  defaultQuestion,
} from "@/lib/db-store";
import { validateSessionAsync } from "@/lib/session-lock";
import { generateSubmissionId } from "@/lib/utils";
import { Submission, Question } from "@/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      teamId,
      token,
      memberId,
      language,
      sourceCode,
      copyPasteCount,
      tabSwitchCount,
      isTimeout,
      questionId,
    } = body;

    if (!teamId || !token) {
      return NextResponse.json(
        { success: false, error: "Team ID and Session Token are required." },
        { status: 401 }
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

    const config = await getMasterConfigAsync();

    // Check if examination arena is locked
    if (!isTimeout && config.features?.examination === false) {
      return NextResponse.json(
        {
          success: false,
          error: "The examination arena is currently locked by event administrators.",
        },
        { status: 403 }
      );
    }

    // Check if final submission is locked
    if (!isTimeout && config.features?.finalSubmission === false) {
      return NextResponse.json(
        {
          success: false,
          error: "Final solution submissions are currently disabled by event administrators.",
        },
        { status: 403 }
      );
    }

    // Leader-only permission check (skip only if automatic timeout flush)
    const leader = team.members.find((m) => m.isLeader);
    if (!isTimeout && memberId && leader && leader.id !== memberId) {
      return NextResponse.json(
        {
          success: false,
          error: "Permission denied: Only the registered Team Leader can submit the final solution.",
        },
        { status: 403 }
      );
    }

    // Deadline check (skip if isTimeout=true because timeout itself is triggering the auto-save)
    const now = Date.now();
    if (!isTimeout && team.deadlineAt && now > team.deadlineAt + 45000) {
      return NextResponse.json(
        {
          success: false,
          error: "Examination duration has expired. Submissions are no longer accepted.",
        },
        { status: 403 }
      );
    }

    // Prevent duplicate submission if entire examination is completed
    if (team.examStatus === "completed") {
      return NextResponse.json(
        {
          success: false,
          error: "All event rounds and missions have already been submitted and concluded.",
        },
        { status: 409 }
      );
    }

    // Prevent duplicate submission for this specific question
    const targetQId = body.questionId || team.activeQuestionId;
    if (targetQId && team.completedQuestionIds?.includes(targetQId)) {
      return NextResponse.json(
        {
          success: false,
          error: "This question mission has already been submitted and finalized.",
        },
        { status: 409 }
      );
    }

    // Source code resolution
    const draft = getCodeDraft(teamId);
    const codeToSubmit = sourceCode || draft?.sourceCode || "";
    const langToSubmit = language || draft?.language || "cpp";

    if (!codeToSubmit || codeToSubmit.trim().length === 0) {
      if (isTimeout) {
        // Even if empty on timeout, mark status as timed_out
        team.examStatus = "timed_out";
        await saveTeamAsync(team);
        return NextResponse.json({
          success: true,
          submissionId: "TIMEOUT-EMPTY",
          participantHeading: "EXAMINATION TIME CONCLUDED",
          participantMessage: "Your allocated time has expired. No code was saved.",
          statusBadge: "review",
          submittedAt: now,
          isTimeout: true,
        });
      }
      return NextResponse.json(
        { success: false, error: "Cannot submit empty source code." },
        { status: 400 }
      );
    }

    // Permanently persist final submitted code into code drafts
    saveCodeDraft({
      teamId: team.id,
      examId: "codathan-2k26",
      language: langToSubmit,
      sourceCode: codeToSubmit,
      version: (draft?.version || 0) + 1,
      updatedAt: now,
      savedBySessionId: token,
    });

    const submissionId = generateSubmissionId();
    const submission: Submission = {
      id: submissionId,
      teamId: team.id,
      teamName: team.teamName,
      collegeName: team.collegeName,
      language: langToSubmit,
      sourceCode: codeToSubmit,
      submittedAt: now,
      submittedBy: leader ? leader.name : "Team Leader",
      status: "evaluating",
      copyPasteCount: typeof copyPasteCount === "number" ? copyPasteCount : undefined,
      tabSwitchCount: typeof tabSwitchCount === "number" ? tabSwitchCount : undefined,
    };

    // Resolve the exact question being submitted from all questions
    const allQuestions = await getAllQuestionsAsync();
    const resolvedQuestion =
      (targetQId ? allQuestions.find((q) => q.id === targetQId) : null) ||
      (team.activeQuestionId ? allQuestions.find((q) => q.id === team.activeQuestionId) : null) ||
      allQuestions[0] ||
      defaultQuestion;

    submission.questionId = resolvedQuestion.id;
    submission.questionTitle = resolvedQuestion.title;

    // Execute hidden test-case evaluation on server strictly against this question
    const evaluated = await evaluateSubmission(submission, resolvedQuestion);

    const qId = resolvedQuestion.id;
    const qStartedAt = team.activeQuestionStartedAt || team.startedAt || (now - 60000);
    const qDurationSec = Math.max(1, Math.floor((now - qStartedAt) / 1000));
    const qMins = Math.floor(qDurationSec / 60);
    const qSecs = qDurationSec % 60;
    const qDurationFormatted = `${qMins}m ${qSecs.toString().padStart(2, "0")}s`;

    // Record individual question solve timing on team record
    if (!team.questionSolveTimes) {
      team.questionSolveTimes = {};
    }
    team.questionSolveTimes[qId] = {
      questionId: qId,
      questionTitle: resolvedQuestion.title,
      startedAt: qStartedAt,
      submittedAt: now,
      timeTakenSeconds: qDurationSec,
      timeTakenFormatted: qDurationFormatted,
      passedCount: evaluated.passedCount || 0,
      totalTests: evaluated.totalHiddenTests || 0,
      score: evaluated.score || 0,
    };

    // Calculate overall finish time
    const totalDurationSec = Math.max(1, Math.floor((now - (team.startedAt || now)) / 1000));
    const totalMins = Math.floor(totalDurationSec / 60);
    const totalSecs = totalDurationSec % 60;
    team.totalFinishTimeSeconds = totalDurationSec;
    team.totalFinishTimeFormatted = `${totalMins}m ${totalSecs.toString().padStart(2, "0")}s`;

    // Attach to evaluated submission record and persist with question info
    evaluated.questionId = qId;
    evaluated.questionTitle = resolvedQuestion.title;
    evaluated.questionSolveTimeSeconds = qDurationSec;
    evaluated.questionSolveTimeFormatted = qDurationFormatted;
    await saveSubmissionAsync(evaluated);

    if (!team.completedQuestionIds) {
      team.completedQuestionIds = [];
    }
    if (qId && !team.completedQuestionIds.includes(qId)) {
      team.completedQuestionIds.push(qId);
    }
    // Clear active question lock once submitted
    team.activeQuestionId = "";
    team.activeQuestionStartedAt = 0;
    team.activeQuestionDeadlineAt = 0;

    // Check if all missions across all rounds are solved
    const allCompleted = allQuestions.length > 0 && allQuestions.every((q: Question) => team.completedQuestionIds?.includes(q.id));

    // Update team status
    if (isTimeout) {
      team.examStatus = "timed_out";
      team.finishedAt = now;
    } else {
      team.examStatus = allCompleted ? "completed" : "in_progress";
      if (allCompleted) {
        team.finishedAt = now;
      }
    }
    await saveTeamAsync(team);

    // Participant-facing message logic
    let participantHeading = isTimeout
      ? "EXAMINATION TIME CONCLUDED"
      : "SUBMISSION RECEIVED SUCCESSFULLY!";
    let participantMessage = isTimeout
      ? "Your examination timer concluded. Your latest code draft has been recorded securely in the archives."
      : "Your submission has been recorded successfully. Thank you for participating in NATIONAL LEVEL CODATHAN 2k26.";
    let statusBadge: "success" | "pending" | "review" = isTimeout ? "review" : "success";

    if (!isTimeout) {
      if (evaluated.allPassed) {
        participantHeading = "TASK COMPLETED SUCCESSFULLY!";
        participantMessage =
          "Congratulations! Your solution has successfully passed all test cases. Your submission has been recorded successfully. Thank you for participating in NATIONAL LEVEL CODATHAN 2k26.";
        statusBadge = "success";
      } else if (evaluated.status === "completed") {
        participantHeading = "SUBMISSION RECEIVED SUCCESSFULLY!";
        participantMessage =
          "Your solution has been evaluated and recorded. Thank you for participating in NATIONAL LEVEL CODATHAN 2k26.";
        statusBadge = "success";
      } else {
        participantHeading = "SUBMISSION UNDER REVIEW";
        participantMessage =
          "Your solution could not be evaluated automatically. The event administrator will review the submission if required.";
        statusBadge = "review";
      }
    }

    return NextResponse.json({
      success: true,
      submissionId,
      participantHeading,
      participantMessage,
      statusBadge,
      submittedAt: now,
      isTimeout: !!isTimeout,
      questionId: qId,
      questionSolveTimeSeconds: qDurationSec,
      questionSolveTimeFormatted: qDurationFormatted,
      totalFinishTimeSeconds: totalDurationSec,
      totalFinishTimeFormatted: team.totalFinishTimeFormatted,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process final submission." },
      { status: 500 }
    );
  }
}

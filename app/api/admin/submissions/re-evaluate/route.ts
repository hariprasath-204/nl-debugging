import { NextResponse } from "next/server";
import {
  reEvaluateSubmissionAsync,
  reEvaluateAllSubmissionsAsync,
  getAllSubmissionsAsync,
} from "@/lib/db-store";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { submissionId, questionId, all } = body;

    if (all) {
      const result = await reEvaluateAllSubmissionsAsync();
      const updatedSubmissions = await getAllSubmissionsAsync();
      return NextResponse.json({
        success: true,
        message: `Successfully re-evaluated ${result.count} submission(s) against each question's individual test cases.`,
        count: result.count,
        submissions: updatedSubmissions,
      });
    }

    if (!submissionId) {
      return NextResponse.json(
        { success: false, error: "submissionId is required." },
        { status: 400 }
      );
    }

    const updated = await reEvaluateSubmissionAsync(submissionId, questionId);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Submission not found or failed to evaluate." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Submission ${submissionId} successfully re-evaluated against ${updated.questionTitle || "question test cases"}.`,
      submission: updated,
    });
  } catch (err: any) {
    console.error("Re-evaluation endpoint error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to re-evaluate submission." },
      { status: 500 }
    );
  }
}

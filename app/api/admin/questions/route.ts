import { NextResponse } from "next/server";
import {
  getAllQuestionsAsync,
  getActiveQuestionAsync,
  saveQuestionAsync,
  deleteQuestionAsync,
  recordAuditLog,
} from "@/lib/db-store";
import { Question } from "@/types";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    const allQuestions = await getAllQuestionsAsync();
    const activeQuestion = await getActiveQuestionAsync();

    if (id) {
      const found = allQuestions.find((q) => q.id === id);
      return NextResponse.json({
        success: true,
        question: found || activeQuestion,
        questions: allQuestions,
      });
    }

    return NextResponse.json({
      success: true,
      question: activeQuestion,
      questions: allQuestions,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load questions from database." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      id,
      title,
      difficulty,
      description,
      constraints,
      inputFormat,
      outputFormat,
      sampleTestCases,
      hiddenTestCases,
      timeLimitSec,
      memoryLimitMb,
      published,
    } = body;

    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, error: "Question title and description are required." },
        { status: 400 }
      );
    }

    const questionId = id?.trim() || `q-${Date.now()}`;

    // Normalize constraints array
    let parsedConstraints: string[] = [];
    if (Array.isArray(constraints)) {
      parsedConstraints = constraints.map((c) => String(c).trim()).filter(Boolean);
    } else if (typeof constraints === "string") {
      parsedConstraints = constraints
        .split("\n")
        .map((c) => c.trim())
        .filter(Boolean);
    }

    const isPublished = published !== undefined ? Boolean(published) : true;

    // If explicitly requested to unpublish others (single-question mode)
    if (isPublished && body.unpublishOthers === true) {
      const all = await getAllQuestionsAsync();
      for (const other of all) {
        if (other.id !== questionId && other.published) {
          other.published = false;
          await saveQuestionAsync(other);
        }
      }
    }

    // Normalize sample & hidden test cases
    let finalSampleTestCases = Array.isArray(sampleTestCases) && sampleTestCases.length > 0 ? sampleTestCases : [];
    if (finalSampleTestCases.length === 0 && (body.visibleInput !== undefined || body.visibleOutput !== undefined)) {
      finalSampleTestCases = [
        {
          id: `sample-${Date.now()}-1`,
          input: (body.visibleInput || "").trim(),
          expectedOutput: (body.visibleOutput || "").trim(),
          isHidden: false,
        },
      ];
    }

    let finalHiddenTestCases = Array.isArray(hiddenTestCases) && hiddenTestCases.length > 0 ? hiddenTestCases : [];
    if (finalHiddenTestCases.length === 0 && (body.hiddenInput !== undefined || body.hiddenOutput !== undefined)) {
      finalHiddenTestCases = [
        {
          id: `hidden-${Date.now()}-1`,
          input: (body.hiddenInput || "").trim(),
          expectedOutput: (body.hiddenOutput || "").trim(),
          isHidden: true,
          weight: 100,
        },
      ];
    }

    const updatedQuestion: Question = {
      id: questionId,
      title: title.trim(),
      roundId: body.roundId || "",
      roundName: body.roundName || "",
      difficulty: difficulty || "Medium",
      description: description.trim(),
      constraints: parsedConstraints.length > 0 ? parsedConstraints : ["Time Limit: 2.0s", "Memory Limit: 256MB"],
      inputFormat: (inputFormat || "").trim(),
      outputFormat: (outputFormat || "").trim(),
      sampleTestCases: finalSampleTestCases,
      hiddenTestCases: finalHiddenTestCases,
      starterCode: body.starterCode || {},
      points: Number(body.points) || 10,
      visibleInput: body.visibleInput !== undefined ? body.visibleInput : finalSampleTestCases[0]?.input || "",
      visibleOutput: body.visibleOutput !== undefined ? body.visibleOutput : finalSampleTestCases[0]?.expectedOutput || "",
      hiddenInput: body.hiddenInput !== undefined ? body.hiddenInput : finalHiddenTestCases[0]?.input || "",
      hiddenOutput: body.hiddenOutput !== undefined ? body.hiddenOutput : finalHiddenTestCases[0]?.expectedOutput || "",
      timeLimitSec: Number(timeLimitSec) || 2,
      memoryLimitMb: Number(memoryLimitMb) || 256,
      supportedLanguages: ["cpp", "java"],
      published: isPublished,
      createdAt: body.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    // Save directly to Firebase Firestore
    await saveQuestionAsync(updatedQuestion);

    // Record audit log
    recordAuditLog({
      adminId: body.adminId || "super-admin",
      adminName: body.adminName || "Administrator",
      action: `Save Question '${updatedQuestion.title}'`,
      module: "question_management",
      newValue: JSON.stringify({ id: updatedQuestion.id, title: updatedQuestion.title, published: isPublished }),
      reason: "Administrator updated question suite in Control Center",
    });

    const refreshedList = await getAllQuestionsAsync();

    return NextResponse.json({
      success: true,
      message: `Question '${updatedQuestion.title}' successfully saved to Firebase Firestore!`,
      question: updatedQuestion,
      questions: refreshedList,
    });
  } catch (err: any) {
    console.error("Save question error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update question in Firestore." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const id = searchParams.get("id") || body.id;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Question ID is required for deletion." },
        { status: 400 }
      );
    }

    await deleteQuestionAsync(id);

    const refreshedList = await getAllQuestionsAsync();
    const active = await getActiveQuestionAsync();

    return NextResponse.json({
      success: true,
      message: "Question deleted successfully.",
      question: active,
      questions: refreshedList,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete question." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { getAllRoundsAsync, saveRoundAsync, deleteRoundAsync, recordAuditLog } from "@/lib/db-store";
import { Round } from "@/types";

export async function GET() {
  try {
    const rounds = await getAllRoundsAsync();
    return NextResponse.json({
      success: true,
      rounds,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load rounds from database." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, name, order, questionsTarget, description } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, error: "Round name is required." },
        { status: 400 }
      );
    }

    const roundId = id?.trim() || `round-${Date.now()}`;
    const round: Round = {
      id: roundId,
      name: name.trim(),
      order: Number(order) || 1,
      questionsTarget: Number(questionsTarget) || 1,
      description: (description || "").trim(),
      createdAt: body.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    await saveRoundAsync(round);

    recordAuditLog({
      adminId: body.adminId || "super-admin",
      adminName: body.adminName || "Administrator",
      action: `Save Round '${round.name}'`,
      module: "round_management",
      newValue: JSON.stringify(round),
      reason: "Administrator configured tournament round sequence",
    });

    const rounds = await getAllRoundsAsync();

    return NextResponse.json({
      success: true,
      message: `Round '${round.name}' saved successfully.`,
      round,
      rounds,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to save round." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");

    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch (e) {}
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Round ID is required for deletion." },
        { status: 400 }
      );
    }

    await deleteRoundAsync(id);

    recordAuditLog({
      adminId: "super-admin",
      adminName: "Administrator",
      action: `Delete Round '${id}'`,
      module: "round_management",
      reason: "Administrator removed round sequence",
    });

    const rounds = await getAllRoundsAsync();

    return NextResponse.json({
      success: true,
      message: "Round deleted successfully.",
      rounds,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete round." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function PUT(request: NextRequest) {
  const user = requireRole(request, "ADMIN");
  if (isNextResponse(user)) return user;

  try {
    const body = await request.json();
    const { threshold } = body;

    if (threshold === undefined || isNaN(Number(threshold)) || Number(threshold) < 0) {
      return NextResponse.json(
        { error: "Valid threshold value is required" },
        { status: 400 }
      );
    }

    const existingSetting = await prisma.setting.findUnique({
      where: { key: "APPROVAL_THRESHOLD" },
    });

    const oldValue = existingSetting?.value || "10000";
    const newValue = String(threshold);

    await prisma.setting.upsert({
      where: { key: "APPROVAL_THRESHOLD" },
      update: {
        value: newValue,
        updatedBy: user.userId,
      },
      create: {
        key: "APPROVAL_THRESHOLD",
        value: newValue,
        description: "Approval threshold for finance review",
        updatedBy: user.userId,
      },
    });

    await writeAuditLog({
      userId: user.userId,
      action: "SETTING_CHANGE",
      details: `APPROVAL_THRESHOLD changed from ${oldValue} to ${newValue}`,
    });

    return NextResponse.json({
      key: "APPROVAL_THRESHOLD",
      value: newValue,
      oldValue,
    });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = requireRole(request, "MANAGER");
  if (isNextResponse(user)) return user;

  try {
    const { id } = await params;
    const requestId = Number(id);
    if (isNaN(requestId)) {
      return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
    }

    const existingRequest = await prisma.request.findUnique({
      where: { id: requestId },
      include: { requester: true },
    });

    if (!existingRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (existingRequest.status !== "SUBMITTED") {
      return NextResponse.json(
        { error: "Only SUBMITTED requests can be approved" },
        { status: 400 }
      );
    }

    // Self-approval guard
    if (existingRequest.requesterId === user.userId) {
      return NextResponse.json(
        { error: "Managers cannot approve their own requests" },
        { status: 403 }
      );
    }

    // Verify the current user is the manager of the requester
    const isManager = await prisma.user.findFirst({
      where: { id: existingRequest.requesterId, managerId: user.userId },
    });

    if (!isManager) {
      return NextResponse.json(
        { error: "You are not the manager of this requester" },
        { status: 403 }
      );
    }

    // Read approval threshold
    const thresholdSetting = await prisma.setting.findUnique({
      where: { key: "APPROVAL_THRESHOLD" },
    });
    const threshold = thresholdSetting ? Number(thresholdSetting.value) : 10000;

    const nextStatus =
      existingRequest.totalAmount > threshold ? "PENDING_FINANCE" : "FIN_APPROVED";

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: {
        status: nextStatus,
        approvedByManager: user.userId,
        managerApprovedAt: new Date(),
      },
      include: {
        lineItems: true,
      },
    });

    await writeAuditLog({
      requestId: requestId,
      userId: user.userId,
      action: "APPROVE",
      details: `Manager approved. Status changed to ${nextStatus}`,
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Approve request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

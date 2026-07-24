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

    const body = await request.json();
    const { reason } = body;

    if (!reason || typeof reason !== "string" || reason.trim().length === 0) {
      return NextResponse.json(
        { error: "Rejection reason is required" },
        { status: 400 }
      );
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
        { error: "Only SUBMITTED requests can be rejected" },
        { status: 400 }
      );
    }

    // Self-approval guard
    if (existingRequest.requesterId === user.userId) {
      return NextResponse.json(
        { error: "Managers cannot reject their own requests" },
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

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: {
        status: "REJECTED",
        rejectionReason: reason.trim(),
      },
      include: {
        lineItems: true,
      },
    });

    await writeAuditLog({
      requestId: requestId,
      userId: user.userId,
      action: "REJECT",
      details: `Manager rejected. Reason: ${reason.trim()}`,
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Reject request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

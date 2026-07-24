import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = requireRole(request, "FINANCE");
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
    });

    if (!existingRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (existingRequest.status !== "PENDING_FINANCE") {
      return NextResponse.json(
        { error: "Only PENDING_FINANCE requests can be rejected" },
        { status: 400 }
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
      details: `Finance rejected. Reason: ${reason.trim()}`,
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Finance reject error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

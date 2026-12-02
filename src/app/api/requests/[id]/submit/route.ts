import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = requireAuth(request);
  if (isNextResponse(user)) return user;

  try {
    const { id } = await params;
    const requestId = Number(id);
    if (isNaN(requestId)) {
      return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
    }

    const existingRequest = await prisma.request.findUnique({
      where: { id: requestId },
      include: { requester: true, lineItems: true },
    });

    if (!existingRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (existingRequest.requesterId !== user.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existingRequest.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Only DRAFT requests can be submitted" },
        { status: 400 }
      );
    }

    if (existingRequest.lineItems.length === 0) {
      return NextResponse.json(
        { error: "Request must have at least one line item" },
        { status: 400 }
      );
    }

    const newStatus =
      existingRequest.requester.role === "MANAGER" ? "PENDING_FINANCE" : "SUBMITTED";

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: {
        status: newStatus,
      },
      include: {
        lineItems: true,
      },
    });

    await writeAuditLog({
      requestId: requestId,
      userId: user.userId,
      action: "SUBMIT",
      details: `Request submitted. Status changed to ${newStatus}`,
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Submit request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

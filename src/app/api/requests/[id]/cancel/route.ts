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
    });

    if (!existingRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (existingRequest.requesterId !== user.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existingRequest.status !== "DRAFT" && existingRequest.status !== "SUBMITTED") {
      return NextResponse.json(
        { error: "Only DRAFT or SUBMITTED requests can be cancelled" },
        { status: 400 }
      );
    }

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: {
        status: "CANCELLED",
      },
      include: {
        lineItems: true,
      },
    });

    await writeAuditLog({
      requestId: requestId,
      userId: user.userId,
      action: "CANCEL",
      details: "Request cancelled",
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Cancel request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

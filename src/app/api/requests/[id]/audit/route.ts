import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isNextResponse } from "@/lib/auth";

export async function GET(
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

    const req = await prisma.request.findUnique({
      where: { id: requestId },
    });

    if (!req) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const auditLogs = await prisma.auditLog.findMany({
      where: { requestId },
      include: {
        user: {
          select: { displayName: true },
        },
      },
      orderBy: { timestamp: "desc" },
    });

    return NextResponse.json(auditLogs);
  } catch (error) {
    console.error("Get audit history error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

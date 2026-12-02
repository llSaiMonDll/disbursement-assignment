import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, isNextResponse } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = requireRole(request, "FINANCE");
  if (isNextResponse(user)) return user;

  try {
    const requests = await prisma.request.findMany({
      where: {
        status: "PENDING_FINANCE",
      },
      include: {
        requester: {
          select: { id: true, username: true, displayName: true, role: true },
        },
        lineItems: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Pending finance error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

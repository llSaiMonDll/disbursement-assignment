import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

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
      include: {
        lineItems: true,
        auditLogs: {
          include: {
            user: {
              select: { displayName: true },
            },
          },
          orderBy: { timestamp: "desc" },
        },
        requester: {
          select: { id: true, username: true, displayName: true, role: true },
        },
      },
    });

    if (!req) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    // Authorization: requester, their manager, FINANCE, or ADMIN
    const isAuthorized =
      req.requesterId === user.userId ||
      user.role === "ADMIN" ||
      user.role === "FINANCE" ||
      (await prisma.user.findFirst({
        where: { id: req.requesterId, managerId: user.userId },
      })) !== null;

    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(req);
  } catch (error) {
    console.error("Get request detail error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
      include: { lineItems: true },
    });

    if (!existingRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (existingRequest.requesterId !== user.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (existingRequest.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Only DRAFT requests can be updated" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, note, lineItems } = body;

    const calculatedLineItems = lineItems?.map((item: { description: string; category: string; quantity: number; unitPrice: number }) => {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      return {
        description: item.description,
        category: item.category,
        quantity,
        unitPrice,
        totalPrice: quantity * unitPrice,
      };
    }) || [];

    const totalAmount = calculatedLineItems.reduce((sum: number, item: { totalPrice: number }) => sum + item.totalPrice, 0);

    const updatedRequest = await prisma.$transaction(async (tx) => {
      await tx.lineItem.deleteMany({
        where: { requestId },
      });

      return tx.request.update({
        where: { id: requestId },
        data: {
          title: title ?? existingRequest.title,
          note: note !== undefined ? note : existingRequest.note,
          totalAmount,
          lineItems: {
            create: calculatedLineItems,
          },
        },
        include: {
          lineItems: true,
        },
      });
    });

    await writeAuditLog({
      requestId: requestId,
      userId: user.userId,
      action: "CREATE",
      details: "Request updated",
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Update request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

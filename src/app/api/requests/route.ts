import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, isNextResponse } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const user = requireAuth(request);
  if (isNextResponse(user)) return user;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const requests = await prisma.request.findMany({
      where: {
        requesterId: user.userId,
        ...(status ? { status } : {}),
      },
      include: {
        _count: {
          select: { lineItems: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("List requests error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = requireAuth(request);
  if (isNextResponse(user)) return user;

  try {
    const body = await request.json();
    const { title, note, lineItems } = body;

    if (!title || !lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
      return NextResponse.json(
        { error: "Title and at least one line item are required" },
        { status: 400 }
      );
    }

    const calculatedLineItems = lineItems.map((item: { description: string; category: string; quantity: number; unitPrice: number }) => {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      return {
        description: item.description,
        category: item.category,
        quantity,
        unitPrice,
        totalPrice: quantity * unitPrice,
      };
    });

    const totalAmount = calculatedLineItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const newRequest = await prisma.request.create({
      data: {
        requesterId: user.userId,
        title,
        note: note || null,
        status: "DRAFT",
        totalAmount,
        lineItems: {
          create: calculatedLineItems,
        },
      },
      include: {
        lineItems: true,
      },
    });

    await writeAuditLog({
      requestId: newRequest.id,
      userId: user.userId,
      action: "CREATE",
      details: "Request created as DRAFT",
    });

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error("Create request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

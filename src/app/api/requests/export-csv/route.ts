import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, isNextResponse } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = requireRole(request, "FINANCE", "ADMIN");
  if (isNextResponse(user)) return user;

  try {
    const requests = await prisma.request.findMany({
      where: {
        status: "FIN_APPROVED",
      },
      include: {
        requester: {
          select: { displayName: true },
        },
        lineItems: {
          select: { category: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const csvHeader = "Request ID,Requester,Title,Total Amount,Categories,Manager Approved At,Finance Approved At\n";

    const csvRows = requests.map((req) => {
      const categories = [...new Set(req.lineItems.map((li) => li.category))].join("; ");
      return [
        req.id,
        `"${req.requester?.displayName || ""}"`,
        `"${req.title}"`,
        req.totalAmount,
        `"${categories}"`,
        req.managerApprovedAt ? `"${req.managerApprovedAt.toISOString()}"` : "",
        req.financeApprovedAt ? `"${req.financeApprovedAt.toISOString()}"` : "",
      ].join(",");
    });

    const csvContent = csvHeader + csvRows.join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=requests.csv",
      },
    });
  } catch (error) {
    console.error("Export CSV error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

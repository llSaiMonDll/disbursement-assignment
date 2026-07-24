"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface LineItem {
  id: string;
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

interface AuditLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  user?: { displayName: string };
}

interface RequestDetail {
  id: string;
  title: string;
  note: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  requester?: { displayName: string };
  lineItems: LineItem[];
  auditLogs: AuditLog[];
  manager?: { displayName: string };
  finance?: { displayName: string };
  paidBy?: { displayName: string };
  approvedAt?: string;
  financeApprovedAt?: string;
  paidAt?: string;
  rejectionReason?: string;
}

const statusColors: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  MGR_APPROVED: "bg-indigo-100 text-indigo-700",
  PENDING_FINANCE: "bg-yellow-100 text-yellow-700",
  FIN_APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  PAID: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

export default function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [id, setId] = useState<string>("");

  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  async function fetchRequest() {
    if (!id) return;
    try {
      setLoading(true);
      const data = await apiFetch(`/api/requests/${id}`);
      setRequest(data);
    } catch (err) {
      setError("Failed to fetch request");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRequest();
  }, [id]);

  if (loading) return <div className="text-slate-500">Loading...</div>;
  if (!request) return <div className="text-red-600">Request not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{request.title}</h1>
        <span className={`inline-flex px-3 py-1 rounded text-sm font-medium ${statusColors[request.status] || "bg-gray-100 text-gray-700"}`}>
          {request.status}
        </span>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500">Requester</label>
            <p className="text-sm text-slate-900">{request.requester?.displayName || "-"}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Total Amount</label>
            <p className="text-sm text-slate-900">{request.totalAmount?.toLocaleString()} THB</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Created</label>
            <p className="text-sm text-slate-900">{new Date(request.createdAt).toLocaleDateString("th-TH")}</p>
          </div>
          {request.manager && (
            <div>
              <label className="block text-xs font-medium text-slate-500">Manager</label>
              <p className="text-sm text-slate-900">{request.manager.displayName}</p>
            </div>
          )}
          {request.finance && (
            <div>
              <label className="block text-xs font-medium text-slate-500">Finance</label>
              <p className="text-sm text-slate-900">{request.finance.displayName}</p>
            </div>
          )}
          {request.paidBy && (
            <div>
              <label className="block text-xs font-medium text-slate-500">Paid By</label>
              <p className="text-sm text-slate-900">{request.paidBy.displayName}</p>
            </div>
          )}
        </div>
        {request.note && (
          <div>
            <label className="block text-xs font-medium text-slate-500">Note</label>
            <p className="text-sm text-slate-900">{request.note}</p>
          </div>
        )}
        {request.rejectionReason && (
          <div className="p-3 bg-red-50 rounded-lg">
            <label className="block text-xs font-medium text-red-600">Rejection Reason</label>
            <p className="text-sm text-red-800">{request.rejectionReason}</p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Line Items</h2>
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Description</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Category</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Qty</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Unit Price</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {request.lineItems?.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm text-slate-900">{item.description}</td>
                <td className="px-4 py-3 text-sm text-slate-500">{item.category}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{item.quantity}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{item.unitPrice?.toLocaleString()} THB</td>
                <td className="px-4 py-3 text-sm text-slate-900">{(item.quantity * item.unitPrice).toLocaleString()} THB</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Audit Log</h2>
        <div className="space-y-3">
          {request.auditLogs?.map((log) => (
            <div key={log.id} className="flex items-start gap-3 border-l-2 border-slate-200 pl-4 py-1">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {log.action} - {log.user?.displayName || "System"}
                </p>
                <p className="text-xs text-slate-500">{log.details}</p>
                <p className="text-xs text-slate-400">
                  {new Date(log.timestamp).toLocaleDateString("th-TH")}
                </p>
              </div>
            </div>
          ))}
          {(!request.auditLogs || request.auditLogs.length === 0) && (
            <p className="text-sm text-slate-500">No audit logs</p>
          )}
        </div>
      </div>
    </div>
  );
}

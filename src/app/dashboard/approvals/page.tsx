"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface ApprovalRequest {
  id: string;
  title: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  requester?: { displayName: string };
  lineItems?: { category: string }[];
}

export default function ApprovalsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rejectModal, setRejectModal] = useState<{ id: string; reason: string } | null>(null);

  async function fetchRequests() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/requests/pending-approval");
      setRequests(data || []);
    } catch (err) {
      setError("Failed to fetch pending approvals");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  async function approve(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/approve`, { method: "POST" });
      fetchRequests();
    } catch (err) {
      setError("Failed to approve request");
    }
  }

  async function reject() {
    if (!rejectModal) return;
    try {
      await apiFetch(`/api/requests/${rejectModal.id}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason: rejectModal.reason }),
      });
      setRejectModal(null);
      fetchRequests();
    } catch (err) {
      setError("Failed to reject request");
    }
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Pending Approvals</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Requester</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Total</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Submitted</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 text-sm text-slate-900">{req.id}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.requester?.displayName || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.title}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.totalAmount?.toLocaleString()} THB</td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {new Date(req.createdAt).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3 text-sm space-x-2">
                  <button
                    onClick={() => router.push(`/dashboard/approvals/${req.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View
                  </button>
                  <button
                    onClick={() => approve(req.id)}
                    className="text-green-600 hover:text-green-800 font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setRejectModal({ id: req.id, reason: "" })}
                    className="text-red-600 hover:text-red-800 font-medium"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {requests.length === 0 && (
          <div className="px-4 py-8 text-center text-slate-500 text-sm">No pending approvals.</div>
        )}
      </div>

      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Reject Request</h3>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="Enter rejection reason (required)"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
              rows={4}
              required
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRejectModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={reject}
                disabled={!rejectModal.reason.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

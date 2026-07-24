"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface FinanceRequest {
  id: string;
  title: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  requester?: { displayName: string };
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

export default function FinancePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"pending" | "ready">("pending");
  const [pendingRequests, setPendingRequests] = useState<FinanceRequest[]>([]);
  const [readyRequests, setReadyRequests] = useState<FinanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchPending() {
    try {
      const data = await apiFetch("/api/requests/pending-finance");
      setPendingRequests(data || []);
    } catch (err) {
      setError("Failed to fetch pending finance requests");
    }
  }

  async function fetchReady() {
    try {
      const data = await apiFetch("/api/requests?status=FIN_APPROVED");
      setReadyRequests(data || []);
    } catch (err) {
      setError("Failed to fetch ready to pay requests");
    }
  }

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchPending(), fetchReady()]).finally(() => setLoading(false));
  }, []);

  async function financeApprove(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/finance-approve`, { method: "POST" });
      fetchPending();
    } catch (err) {
      setError("Failed to approve");
    }
  }

  async function financeReject(id: string) {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      await apiFetch(`/api/requests/${id}/finance-reject`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      fetchPending();
    } catch (err) {
      setError("Failed to reject");
    }
  }

  async function markPaid(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/pay`, { method: "POST" });
      fetchReady();
    } catch (err) {
      setError("Failed to mark as paid");
    }
  }

  async function downloadCSV() {
    try {
      const res = await fetch("/api/requests/export-csv", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) throw new Error("Failed to download CSV");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "requests.csv";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to download CSV");
    }
  }

  const requests = activeTab === "pending" ? pendingRequests : readyRequests;

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Finance Dashboard</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("pending")}
          className={`pb-2 text-sm font-medium transition ${
            activeTab === "pending"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Pending Finance Approval
        </button>
        <button
          onClick={() => setActiveTab("ready")}
          className={`pb-2 text-sm font-medium transition ${
            activeTab === "ready"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Ready to Pay
        </button>
      </div>

      {activeTab === "ready" && (
        <div className="flex justify-end">
          <button
            onClick={downloadCSV}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition"
          >
            Download CSV
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Requester</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Total</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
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
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[req.status] || "bg-gray-100 text-gray-700"}`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm space-x-2">
                  <button
                    onClick={() => router.push(`/dashboard/finance/${req.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View
                  </button>
                  {activeTab === "pending" && (
                    <>
                      <button
                        onClick={() => financeApprove(req.id)}
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => financeReject(req.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {activeTab === "ready" && (
                    <button
                      onClick={() => markPaid(req.id)}
                      className="text-emerald-600 hover:text-emerald-800 font-medium"
                    >
                      Mark as Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {requests.length === 0 && (
          <div className="px-4 py-8 text-center text-slate-500 text-sm">No requests found.</div>
        )}
      </div>
    </div>
  );
}

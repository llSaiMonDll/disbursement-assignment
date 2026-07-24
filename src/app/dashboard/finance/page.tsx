"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playDing } from "@/lib/sound";
import { ExportCsvOverlay, type ExportPhase } from "@/components/fx/ExportCsvOverlay";
import { SpringToast } from "@/components/fx/SpringToast";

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

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function FinancePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"pending" | "ready">("pending");
  const [pendingRequests, setPendingRequests] = useState<FinanceRequest[]>([]);
  const [readyRequests, setReadyRequests] = useState<FinanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ tone: "success" | "error"; title: string } | null>(null);

  // Export CSV animation state
  const [exportPhase, setExportPhase] = useState<ExportPhase>("idle");
  const [exportCount, setExportCount] = useState(0);
  const [exporting, setExporting] = useState(false);

  function showToast(tone: "success" | "error", title: string) {
    setToast({ tone, title });
    setTimeout(() => setToast(null), 2200);
  }

  async function fetchPending() {
    try {
      const data = await apiFetch("/api/requests/pending-finance");
      setPendingRequests(data || []);
    } catch {
      setError("Failed to fetch pending finance requests");
    }
  }

  async function fetchReady() {
    try {
      const data = await apiFetch("/api/requests?status=FIN_APPROVED");
      setReadyRequests(data || []);
    } catch {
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
      playDing();
      showToast("success", "อนุมัติการเงินเรียบร้อย");
      fetchPending();
    } catch {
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
      showToast("error", "ปฏิเสธคำขอแล้ว");
      fetchPending();
    } catch {
      setError("Failed to reject");
    }
  }

  async function markPaid(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/pay`, { method: "POST" });
      playDing();
      showToast("success", "บันทึกการจ่ายเงินแล้ว");
      fetchReady();
    } catch {
      setError("Failed to mark as paid");
    }
  }

  async function downloadCSV() {
    if (exporting) return;
    setError("");
    setExporting(true);
    setExportCount(readyRequests.length);
    setExportPhase("prep");
    try {
      const res = await fetch("/api/requests/export-csv", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) throw new Error("Failed to download CSV");
      const blob = await res.blob();

      // File icon falls into the tray; trigger the real download as it lands.
      setExportPhase("fly");
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "requests.csv";
      a.click();
      window.URL.revokeObjectURL(url);

      await wait(900);
      setExportPhase("done"); // green check flashes
      await wait(1300);
      setExportPhase("idle");
      setExporting(false);
    } catch {
      setError("Failed to download CSV");
      setExportPhase("idle");
      setExporting(false);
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
            disabled={exporting}
            className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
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

      {/* Point 4: Export CSV flying-file scene */}
      <ExportCsvOverlay phase={exportPhase} count={exportCount} />

      {/* Spring toast feedback */}
      <AnimatePresence>
        {toast && <SpringToast tone={toast.tone} title={toast.title} />}
      </AnimatePresence>
    </div>
  );
}

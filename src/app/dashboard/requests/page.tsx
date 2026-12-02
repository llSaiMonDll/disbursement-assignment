"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface LineItem {
  id?: string;
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

interface RequestItem {
  id: string;
  title: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  lineItems: LineItem[];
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

export default function RequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchRequests() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/requests");
      setRequests(data || []);
    } catch (err) {
      setError("Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  async function submitRequest(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/submit`, { method: "POST" });
      fetchRequests();
    } catch (err) {
      setError("Failed to submit request");
    }
  }

  async function cancelRequest(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/cancel`, { method: "POST" });
      fetchRequests();
    } catch (err) {
      setError("Failed to cancel request");
    }
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Requests</h1>
        <button
          onClick={() => router.push("/dashboard/requests/new")}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
        >
          New Request
        </button>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Total</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Created</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {requests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 text-sm text-slate-900">{req.id}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.title}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.totalAmount?.toLocaleString()} THB</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusColors[req.status] || "bg-gray-100 text-gray-700"}`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {new Date(req.createdAt).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3 text-sm space-x-2">
                  <button
                    onClick={() => router.push(`/dashboard/requests/${req.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View
                  </button>
                  {req.status === "DRAFT" && (
                    <>
                      <button
                        onClick={() => router.push(`/dashboard/requests/${req.id}/edit`)}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => submitRequest(req.id)}
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        Submit
                      </button>
                    </>
                  )}
                  {(req.status === "DRAFT" || req.status === "SUBMITTED") && (
                    <button
                      onClick={() => cancelRequest(req.id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Cancel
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

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface RequestItem {
  id: string;
  title: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  requester?: { displayName: string };
}

export default function AuditPage() {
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

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Audit Log Viewer</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <p className="text-sm text-slate-500">
        Select a request below to view its full audit trail.
      </p>
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Requester</th>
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
                <td className="px-4 py-3 text-sm text-slate-900">{req.requester?.displayName || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.totalAmount?.toLocaleString()} THB</td>
                <td className="px-4 py-3 text-sm text-slate-900">{req.status}</td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {new Date(req.createdAt).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3 text-sm">
                  <button
                    onClick={() => router.push(`/dashboard/requests/${req.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View Audit
                  </button>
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

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playTada, playWahWah, playWhoosh, playPop } from "@/lib/sound";
import { FX, sticker, stickerSm } from "@/components/fx/theme";
import { ExportOverlay, type ExportPhase } from "@/components/fx/ExportOverlay";
import { BoingToast } from "@/components/fx/BoingToast";

interface FinanceRequest {
  id: string;
  title: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  requester?: { displayName: string };
}

const statusColors: Record<string, { bg: string; fg: string }> = {
  DRAFT: { bg: "#E5E7EB", fg: "#374151" },
  SUBMITTED: { bg: FX.sky, fg: "#fff" },
  MGR_APPROVED: { bg: FX.grape, fg: "#fff" },
  PENDING_FINANCE: { bg: FX.sun, fg: FX.ink },
  FIN_APPROVED: { bg: FX.mint, fg: FX.ink },
  REJECTED: { bg: FX.coral, fg: "#fff" },
  PAID: { bg: FX.mintDeep, fg: "#fff" },
  CANCELLED: { bg: "#E5E7EB", fg: "#374151" },
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function FinancePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"pending" | "ready">("pending");
  const [pendingRequests, setPendingRequests] = useState<FinanceRequest[]>([]);
  const [readyRequests, setReadyRequests] = useState<FinanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ tone: "success" | "error"; title: string; subtitle?: string } | null>(null);

  const [exportPhase, setExportPhase] = useState<ExportPhase>("idle");
  const [exportCount, setExportCount] = useState(0);
  const [exporting, setExporting] = useState(false);

  function showToast(tone: "success" | "error", title: string, subtitle?: string) {
    setToast({ tone, title, subtitle });
    setTimeout(() => setToast(null), 2400);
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
      playTada();
      showToast("success", "อนุมัติการเงินเรียบร้อย!", "ผ่านไปด่านสุดท้าย 🎊");
      fetchPending();
    } catch {
      setError("Failed to approve");
    }
  }

  async function financeReject(id: string) {
    const reason = prompt("บอกเหตุผลที่ปฏิเสธหน่อย:");
    if (!reason) return;
    try {
      await apiFetch(`/api/requests/${id}/finance-reject`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      playWahWah();
      showToast("error", "ปฏิเสธคำขอแล้ว", "โถ่… วาว วาว 🎺");
      fetchPending();
    } catch {
      setError("Failed to reject");
    }
  }

  async function markPaid(id: string) {
    try {
      await apiFetch(`/api/requests/${id}/pay`, { method: "POST" });
      playTada();
      showToast("success", "จ่ายเงินเรียบร้อย!", "ตู้มม! 💸");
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
    playWhoosh();
    try {
      const res = await fetch("/api/requests/export-csv", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) throw new Error("Failed to download CSV");
      const blob = await res.blob();

      // file bounces into the tray (pop on each landing)
      setExportPhase("bounce");
      setTimeout(() => playPop(), 330);
      setTimeout(() => playPop(), 790);
      setTimeout(() => playPop(), 950);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "requests.csv";
      a.click();
      window.URL.revokeObjectURL(url);

      await wait(1150);
      setExportPhase("done");
      playTada();
      await wait(1500);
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
      <div>
        <h1 className="font-display text-3xl font-bold" style={{ color: FX.ink }}>
          ด่านการเงิน 💰
        </h1>
        <p className="font-medium text-slate-500">ตรวจการเงิน + จ่ายเงิน + โหลด CSV</p>
      </div>
      {error && <p className="text-red-600 text-sm font-semibold">{error}</p>}

      {/* tabs */}
      <div className="flex gap-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setActiveTab("pending")}
          className={`rounded-xl px-4 py-2 text-sm font-extrabold ${stickerSm}`}
          style={
            activeTab === "pending"
              ? { backgroundColor: FX.sun, color: FX.ink, borderColor: FX.ink }
              : { backgroundColor: "#fff", color: FX.ink, opacity: 0.7 }
          }
        >
          🧾 รอการเงิน ({pendingRequests.length})
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setActiveTab("ready")}
          className={`rounded-xl px-4 py-2 text-sm font-extrabold ${stickerSm}`}
          style={
            activeTab === "ready"
              ? { backgroundColor: FX.mint, color: FX.ink, borderColor: FX.ink }
              : { backgroundColor: "#fff", color: FX.ink, opacity: 0.7 }
          }
        >
          💸 พร้อมจ่าย ({readyRequests.length})
        </motion.button>
      </div>

      {activeTab === "ready" && (
        <div className="flex justify-end">
          <motion.button
            whileTap={{ scale: 0.85, rotate: -3 }}
            onClick={downloadCSV}
            disabled={exporting}
            className={`rounded-xl px-5 py-2 font-extrabold ${sticker}`}
            style={{ backgroundColor: FX.grape, color: "#fff", borderColor: FX.ink }}
          >
            {exporting ? "กำลังเหาะ… 🚀" : "โหลด CSV 📥"}
          </motion.button>
        </div>
      )}

      <div className={`overflow-hidden rounded-2xl ${sticker}`} style={{ backgroundColor: FX.paper }}>
        <table className="min-w-full divide-y-2 divide-[#22223B]/10">
          <thead style={{ backgroundColor: FX.sun }}>
            <tr>
              {["ID", "ผู้ขอ", "หัวข้อ", "ยอดรวม", "สถานะ", "จัดการ"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-extrabold uppercase" style={{ color: FX.ink }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#22223B]/10">
            {requests.map((req) => {
              const sc = statusColors[req.status] || { bg: "#E5E7EB", fg: "#374151" };
              return (
                <tr key={req.id} className="transition hover:bg-white/70">
                  <td className="px-4 py-3 font-mono text-sm" style={{ color: FX.ink, opacity: 0.6 }}>
                    {req.id}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold" style={{ color: FX.ink }}>
                    {req.requester?.displayName || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium" style={{ color: FX.ink }}>
                    {req.title}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: FX.ink }}>
                    {req.totalAmount?.toLocaleString()} THB
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex rounded-md px-2 py-0.5 text-xs font-extrabold"
                      style={{ backgroundColor: sc.bg, color: sc.fg, border: `2px solid ${FX.ink}` }}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => router.push(`/dashboard/finance/${req.id}`)}
                        className="font-bold hover:underline"
                        style={{ color: FX.skyDeep }}
                      >
                        ดู 👀
                      </button>
                      {activeTab === "pending" && (
                        <>
                          <button onClick={() => financeApprove(req.id)} className="font-bold hover:underline" style={{ color: FX.mintDeep }}>
                            อนุมัติ ✅
                          </button>
                          <button onClick={() => financeReject(req.id)} className="font-bold hover:underline" style={{ color: FX.coralDeep }}>
                            ปฏิเสธ ❌
                          </button>
                        </>
                      )}
                      {activeTab === "ready" && (
                        <button onClick={() => markPaid(req.id)} className="font-bold hover:underline" style={{ color: FX.mintDeep }}>
                          จ่ายแล้ว 💸
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {requests.length === 0 && (
          <div className="px-4 py-10 text-center">
            <p className="text-3xl">🍃</p>
            <p className="mt-1 text-sm font-bold text-slate-500">ไม่มีรายการ</p>
          </div>
        )}
      </div>

      {/* Point 4: bouncy export scene */}
      <ExportOverlay phase={exportPhase} count={exportCount} />

      <AnimatePresence>{toast && <BoingToast tone={toast.tone} title={toast.title} subtitle={toast.subtitle} />}</AnimatePresence>
    </div>
  );
}

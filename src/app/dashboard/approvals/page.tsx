"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playDing, playThud } from "@/lib/sound";
import { FX } from "@/components/fx/theme";
import { Confetti } from "@/components/fx/Confetti";
import { CheckDraw } from "@/components/fx/CheckDraw";
import { XDraw } from "@/components/fx/XDraw";
import { CountUp } from "@/components/fx/CountUp";

interface ApprovalRequest {
  id: string;
  title: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  requester?: { displayName: string };
  lineItems?: { category: string }[];
}

type Celebration = { id: string; kind: "approve" | "reject" } | null;

export default function ApprovalsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rejectModal, setRejectModal] = useState<{ id: string; reason: string } | null>(null);
  const [celebrating, setCelebrating] = useState<Celebration>(null);
  const [busy, setBusy] = useState(false);

  const fetchRequests = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    try {
      const data = await apiFetch("/api/requests/pending-approval");
      setRequests(data || []);
    } catch {
      setError("Failed to fetch pending approvals");
    } finally {
      if (initial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests(true);
  }, [fetchRequests]);

  async function approve(id: string) {
    if (busy || celebrating) return;
    setBusy(true);
    setError("");
    setCelebrating({ id, kind: "approve" });
    playDing();
    try {
      await apiFetch(`/api/requests/${id}/approve`, { method: "POST" });
    } catch {
      setError("Failed to approve request");
      setCelebrating(null);
      setBusy(false);
      return;
    }
    // Let the celebration play out (<= 800ms) before removing the row.
    setTimeout(() => {
      setCelebrating(null);
      setBusy(false);
      fetchRequests(false);
    }, 850);
  }

  async function reject() {
    if (!rejectModal || busy || celebrating) return;
    const { id, reason } = rejectModal;
    setRejectModal(null);
    setBusy(true);
    setError("");
    setCelebrating({ id, kind: "reject" });
    playThud();
    try {
      await apiFetch(`/api/requests/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
    } catch {
      setError("Failed to reject request");
      setCelebrating(null);
      setBusy(false);
      return;
    }
    // Shake + X draw + red pulse, then the row exits (fade + slide down).
    setTimeout(() => {
      setCelebrating(null);
      setBusy(false);
      fetchRequests(false);
    }, 720);
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: FX.navy }}>
          Pending Approvals
        </h1>
        <p className="text-sm text-slate-500">รีวิวและอนุมัติคำขอเบิกจ่ายที่รอการจัดการ</p>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {requests.map((req) => {
            const isApproving = celebrating?.id === req.id && celebrating.kind === "approve";
            const isRejecting = celebrating?.id === req.id && celebrating.kind === "reject";
            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30, scale: 0.97, transition: { duration: 0.35, ease: "easeIn" } }}
              >
                <motion.div
                  className="relative overflow-hidden rounded-xl border bg-white p-4 shadow-sm"
                  style={{ borderColor: isRejecting ? FX.red : "#e2e8f0" }}
                  animate={isRejecting ? { x: [0, -9, 9, -7, 7, -4, 0] } : { x: 0 }}
                  transition={
                    isRejecting
                      ? { duration: 0.45, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                >
                  {/* Approve: white -> emerald gradient wipe */}
                  {isApproving && (
                    <motion.div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(90deg, ${FX.emerald}30, ${FX.emerald}14)`,
                      }}
                      initial={{ x: "-100%" }}
                      animate={{ x: "0%" }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  )}

                  {/* Reject: pulsing red border */}
                  {isRejecting && (
                    <motion.div
                      className="pointer-events-none absolute inset-0 rounded-xl border-2"
                      style={{ borderColor: FX.red }}
                      animate={{ opacity: [0.9, 0.25, 0.9] }}
                      transition={{ repeat: Infinity, duration: 0.7 }}
                    />
                  )}

                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400">{req.id}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {req.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-base font-semibold text-slate-900">
                        {req.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        โดย {req.requester?.displayName || "-"} ·{" "}
                        {new Date(req.createdAt).toLocaleDateString("th-TH")}
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Total</p>
                        {isApproving ? (
                          <p className="text-lg font-bold" style={{ color: FX.emeraldDeep }}>
                            <CountUp value={req.totalAmount} duration={0.7} glow /> THB
                          </p>
                        ) : (
                          <p className="text-lg font-bold text-slate-900">
                            {req.totalAmount?.toLocaleString()} THB
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          onClick={() => router.push(`/dashboard/approvals/${req.id}`)}
                          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                        >
                          View
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => approve(req.id)}
                          disabled={busy}
                          className="rounded-lg px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition disabled:opacity-60"
                          style={{ backgroundColor: FX.emeraldDeep }}
                        >
                          Approve
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => setRejectModal({ id: req.id, reason: "" })}
                          disabled={busy}
                          className="rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition disabled:opacity-60"
                          style={{ borderColor: FX.red, color: FX.redDeep }}
                        >
                          Reject
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Approve: self-drawing check + gold confetti burst */}
                  {isApproving && (
                    <div className="pointer-events-none absolute right-24 top-1/2 z-10 -translate-y-1/2">
                      <div className="relative flex items-center justify-center">
                        <Confetti count={26} />
                        <CheckDraw size={44} color={FX.emerald} duration={0.4} />
                      </div>
                    </div>
                  )}

                  {/* Reject: self-drawing X */}
                  {isRejecting && (
                    <div className="pointer-events-none absolute right-24 top-1/2 z-10 -translate-y-1/2">
                      <XDraw size={42} color={FX.red} duration={0.28} />
                    </div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {requests.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
            No pending approvals.
          </div>
        )}
      </div>

      <AnimatePresence>
        {rejectModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-lg"
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            >
              <h3 className="text-lg font-semibold text-slate-900">Reject Request</h3>
              <textarea
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="Enter rejection reason (required)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-400"
                rows={4}
                required
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setRejectModal(null)}
                  className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={reject}
                  disabled={!rejectModal.reason.trim()}
                  className="rounded-lg px-4 py-2 font-medium text-white transition disabled:opacity-50"
                  style={{ backgroundColor: FX.redDeep }}
                >
                  Reject
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

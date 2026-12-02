"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playTada, playWahWah } from "@/lib/sound";
import { FX, sticker, stickerSm, jellyWobble } from "@/components/fx/theme";
import { ConfettiBounce } from "@/components/fx/ConfettiBounce";
import { CheckPop } from "@/components/fx/CheckPop";
import { XWobble } from "@/components/fx/XWobble";
import { BouncyCount } from "@/components/fx/BouncyCount";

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
    playTada();
    try {
      await apiFetch(`/api/requests/${id}/approve`, { method: "POST" });
    } catch {
      setError("Failed to approve request");
      setCelebrating(null);
      setBusy(false);
      return;
    }
    setTimeout(() => {
      setCelebrating(null);
      setBusy(false);
      fetchRequests(false);
    }, 1100);
  }

  async function reject() {
    if (!rejectModal || busy || celebrating) return;
    const { id, reason } = rejectModal;
    setRejectModal(null);
    setBusy(true);
    setError("");
    setCelebrating({ id, kind: "reject" });
    playWahWah();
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
    setTimeout(() => {
      setCelebrating(null);
      setBusy(false);
      fetchRequests(false);
    }, 1000);
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold" style={{ color: FX.ink }}>
          รออนุมัติ 🧐
        </h1>
        <p className="font-medium text-slate-500">รีวิวคำขอเบิกจ่ายที่ค้างอยู่ กดปุ่มได้เลย!</p>
      </div>
      {error && <p className="text-red-600 text-sm font-semibold">{error}</p>}

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {requests.map((req) => {
            const isApproving = celebrating?.id === req.id && celebrating.kind === "approve";
            const isRejecting = celebrating?.id === req.id && celebrating.kind === "reject";
            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  isRejecting
                    ? { opacity: 0, y: 80, rotate: 8, scale: 0.85, transition: { duration: 0.5, ease: "easeIn" } }
                    : { opacity: 0, y: -30, scale: 0.8, rotate: -6, transition: { duration: 0.4 } }
                }
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <motion.div
                  className={`relative overflow-visible rounded-2xl p-4 ${sticker}`}
                  style={{
                    backgroundColor: isRejecting ? FX.blush : FX.paper,
                    borderColor: isRejecting ? FX.coral : FX.ink,
                  }}
                  animate={isApproving ? jellyWobble : isRejecting ? { x: [0, -11, 11, -9, 9, -5, 0], rotate: [0, -2, 2, -1.5, 1.5, 0] } : { x: 0, rotate: 0 }}
                  transition={
                    isApproving
                      ? { duration: 0.6 }
                      : isRejecting
                        ? { duration: 0.5, ease: "easeInOut" }
                        : { duration: 0.2 }
                  }
                >
                  {/* Reject: pulsing coral border */}
                  {isRejecting && (
                    <motion.div
                      className="pointer-events-none absolute -inset-[3px] rounded-2xl"
                      style={{ border: `3px solid ${FX.coral}` }}
                      animate={{ opacity: [0.9, 0.2, 0.9] }}
                      transition={{ repeat: Infinity, duration: 0.6 }}
                    />
                  )}

                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-xs" style={{ color: FX.ink, opacity: 0.6 }}>
                          {req.id}
                        </span>
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide"
                          style={{ backgroundColor: FX.sky, color: "#fff", border: `2px solid ${FX.ink}` }}
                        >
                          {req.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-display text-lg font-semibold" style={{ color: FX.ink }}>
                        {req.title}
                      </p>
                      <p className="text-sm font-medium text-slate-500">
                        โดย {req.requester?.displayName || "-"} · {new Date(req.createdAt).toLocaleDateString("th-TH")}
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="text-right">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Total</p>
                        {isApproving ? (
                          <p className="font-display text-2xl font-bold" style={{ color: FX.mintDeep }}>
                            <BouncyCount value={req.totalAmount} duration={0.7} /> <span className="text-base">THB</span>
                          </p>
                        ) : (
                          <p className="font-display text-2xl font-bold" style={{ color: FX.ink }}>
                            {req.totalAmount?.toLocaleString()} <span className="text-base">THB</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.85, rotate: -4 }}
                          onClick={() => router.push(`/dashboard/approvals/${req.id}`)}
                          className={`rounded-xl bg-white px-3 py-1.5 text-sm font-bold ${stickerSm}`}
                          style={{ color: FX.ink }}
                        >
                          ดู 👀
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.8 }}
                          onClick={() => approve(req.id)}
                          disabled={busy}
                          className={`rounded-xl px-4 py-1.5 text-sm font-extrabold text-white ${stickerSm}`}
                          style={{ backgroundColor: FX.mint, borderColor: FX.ink, color: FX.ink }}
                        >
                          อนุมัติ ✅
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.8 }}
                          onClick={() => setRejectModal({ id: req.id, reason: "" })}
                          disabled={busy}
                          className={`rounded-xl px-4 py-1.5 text-sm font-extrabold ${stickerSm}`}
                          style={{ backgroundColor: FX.coral, color: "#fff", borderColor: FX.ink }}
                        >
                          ปฏิเสธ ❌
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Approve: pop-in check + emoji confetti burst */}
                  {isApproving && (
                    <div className="pointer-events-none absolute right-40 top-1/2 z-10 -translate-y-1/2">
                      <div className="relative flex items-center justify-center">
                        <ConfettiBounce count={18} />
                        <CheckPop size={52} />
                      </div>
                    </div>
                  )}

                  {/* Reject: wobbling X */}
                  {isRejecting && (
                    <div className="pointer-events-none absolute right-40 top-1/2 z-10 -translate-y-1/2">
                      <XWobble size={50} />
                    </div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {requests.length === 0 && (
          <div className={`rounded-2xl px-4 py-12 text-center ${sticker}`} style={{ backgroundColor: FX.paper }}>
            <p className="text-4xl">🎉</p>
            <p className="mt-2 font-display text-lg font-bold" style={{ color: FX.ink }}>
              ว่างเปล่า! ไม่มีคำขอรออนุมัติ
            </p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {rejectModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(34,34,59,0.55)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`w-full max-w-md space-y-4 rounded-3xl p-6 ${sticker}`}
              style={{ backgroundColor: FX.paper }}
              initial={{ scale: 0.7, rotate: -6 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotate: 4 }}
              transition={{ type: "spring", stiffness: 420, damping: 16 }}
            >
              <h3 className="font-display text-xl font-bold" style={{ color: FX.ink }}>
                ปฏิเสธคำขอ 😢
              </h3>
              <textarea
                value={rejectModal.reason}
                onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="บอกเหตุผลหน่อยนะ (ต้องกรอก)"
                className="w-full rounded-xl border-[3px] border-[#22223B] px-3 py-2 font-medium text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#EF476F]/30"
                rows={4}
                required
              />
              <div className="flex justify-end gap-3">
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setRejectModal(null)}
                  className={`rounded-xl bg-white px-4 py-2 font-bold ${stickerSm}`}
                  style={{ color: FX.ink }}
                >
                  ยกเลิก
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={reject}
                  disabled={!rejectModal.reason.trim()}
                  className={`rounded-xl px-5 py-2 font-extrabold text-white ${stickerSm}`}
                  style={{ backgroundColor: FX.coral, borderColor: FX.ink }}
                >
                  ปฏิเสธเลย ❌
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

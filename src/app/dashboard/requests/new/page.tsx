"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playTada, playWhoosh, playPop } from "@/lib/sound";
import { FX, sticker, stickerSm } from "@/components/fx/theme";
import { SubmitOverlay } from "@/components/fx/SubmitOverlay";
import { BoingToast } from "@/components/fx/BoingToast";

interface LineItem {
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

const categories = ["TRAVEL", "EQUIPMENT", "ENTERTAINMENT", "MISC"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function NewRequestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([{ description: "", category: "MISC", quantity: 1, unitPrice: 0 }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ tone: "success" | "error"; title: string; subtitle?: string } | null>(null);

  const total = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  function updateLineItem(index: number, field: keyof LineItem, value: string | number) {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  }

  function addLineItem() {
    playPop();
    setLineItems([...lineItems, { description: "", category: "MISC", quantity: 1, unitPrice: 0 }]);
  }

  function removeLineItem(index: number) {
    setLineItems(lineItems.filter((_, i) => i !== index));
  }

  function buildBody() {
    return {
      title,
      note,
      lineItems: lineItems.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    };
  }

  async function saveDraft() {
    setError("");
    setLoading(true);
    try {
      await apiFetch("/api/requests", { method: "POST", body: JSON.stringify(buildBody()) });
      playPop();
      setToast({ tone: "success", title: "บันทึกร่างแล้ว!", "subtitle": "เก็บเข้าลิ้นชักเรียบร้อย 🗄️" });
      await wait(900);
      router.push("/dashboard/requests");
    } catch {
      setError("Failed to save request");
      setLoading(false);
    }
  }

  async function saveAndSubmit() {
    setError("");
    setSubmitting(true); // form folds up + doc character flies in
    playWhoosh();
    try {
      const data = await apiFetch("/api/requests", { method: "POST", body: JSON.stringify(buildBody()) });
      if (data?.id) {
        await apiFetch(`/api/requests/${data.id}/submit`, { method: "POST" });
      }
      playTada();
      setToast({ tone: "success", title: "ส่งคำขอเรียบร้อย!", subtitle: "DRAFT → SUBMITTED 🚀" });
      await wait(1300);
      router.push("/dashboard/requests");
    } catch {
      setError("Failed to submit request");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold" style={{ color: FX.ink }}>
          สร้างคำขอใหม่ ✏️
        </h1>
        <p className="font-medium text-slate-500">กรอกข้อมูลแล้วส่งเลย เดี๋ยวเจ้านายอนุมัติให้ (มั้ง)</p>
      </div>
      {error && <p className="text-red-600 text-sm font-semibold">{error}</p>}

      {/* Folding form: anticipates (swells), then pops away when submitting */}
      <motion.div
        className="space-y-6"
        animate={
          submitting
            ? { scale: [1, 1.12, 0], rotate: [0, -4, 10], opacity: [1, 1, 0] }
            : { scale: 1, rotate: 0, opacity: 1 }
        }
        transition={submitting ? { duration: 0.55, times: [0, 0.35, 1], ease: "easeIn" } : { duration: 0.3 }}
      >
        <div className={`rounded-2xl p-6 space-y-4 ${sticker}`} style={{ backgroundColor: FX.paper }}>
          <div>
            <label className="mb-1 block text-sm font-bold" style={{ color: FX.ink }}>
              หัวข้อ 📌
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border-[3px] border-[#22223B] px-3 py-2 font-medium text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#FFD166]/50"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold" style={{ color: FX.ink }}>
              หมายเหตุ 📝
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border-[3px] border-[#22223B] px-3 py-2 font-medium text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#FFD166]/50"
              rows={3}
            />
          </div>
        </div>

        <div className={`rounded-2xl p-6 space-y-4 ${sticker}`} style={{ backgroundColor: FX.paper }}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold" style={{ color: FX.ink }}>
              รายการเบิก 🧾
            </h2>
            <motion.button
              whileTap={{ scale: 0.85, rotate: 6 }}
              onClick={addLineItem}
              className={`rounded-xl bg-white px-3 py-1.5 text-sm font-bold ${stickerSm}`}
              style={{ color: FX.ink }}
            >
              + เพิ่มรายการ
            </motion.button>
          </div>
          <AnimatePresence initial={false}>
            {lineItems.map((item, index) => (
              <motion.div
                key={index}
                layout
                initial={{ opacity: 0, scale: 0.8, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, x: -60, transition: { duration: 0.25 } }}
                transition={{ type: "spring", stiffness: 500, damping: 24 }}
                className="grid grid-cols-12 gap-3 items-end border-b-2 border-dashed border-[#22223B]/15 pb-4"
              >
                <div className="col-span-4">
                  <label className="mb-1 block text-xs font-bold text-slate-500">รายละเอียด</label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateLineItem(index, "description", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#22223B] px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-500">หมวด</label>
                  <select
                    value={item.category}
                    onChange={(e) => updateLineItem(index, "category", e.target.value)}
                    className="w-full rounded-xl border-2 border-[#22223B] px-2 py-2 text-sm text-slate-900"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-500">จำนวน</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(index, "quantity", Number(e.target.value))}
                    className="w-full rounded-xl border-2 border-[#22223B] px-3 py-2 text-sm text-slate-900"
                    min={1}
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-500">ราคา/หน่วย</label>
                  <input
                    type="number"
                    value={item.unitPrice}
                    onChange={(e) => updateLineItem(index, "unitPrice", Number(e.target.value))}
                    className="w-full rounded-xl border-2 border-[#22223B] px-3 py-2 text-sm text-slate-900"
                    min={0}
                  />
                </div>
                <div className="col-span-1 text-right text-sm font-bold" style={{ color: FX.ink }}>
                  {(item.quantity * item.unitPrice).toLocaleString()}
                </div>
                <div className="col-span-1">
                  <motion.button
                    whileTap={{ scale: 0.8 }}
                    onClick={() => removeLineItem(index)}
                    className="text-lg"
                    title="ลบรายการ"
                  >
                    🗑️
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="flex justify-end items-center gap-2">
            <span className="text-sm font-bold text-slate-500">รวมทั้งหมด:</span>
            <motion.span
              key={total}
              initial={{ scale: 1.25, color: FX.sunDeep }}
              animate={{ scale: 1, color: FX.ink }}
              transition={{ type: "spring", stiffness: 400, damping: 12 }}
              className="font-display text-2xl font-bold inline-block"
            >
              {total.toLocaleString()} THB
            </motion.span>
          </div>
        </div>

        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={saveDraft}
            disabled={loading || submitting}
            className={`rounded-xl bg-white px-5 py-2.5 font-bold ${stickerSm}`}
            style={{ color: FX.ink }}
          >
            {loading ? "กำลังเซฟ… 🐌" : "เก็บร่างไว้ก่อน 🗄️"}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.85, rotate: -3 }}
            onClick={saveAndSubmit}
            disabled={loading || submitting}
            className={`rounded-xl px-6 py-2.5 font-extrabold ${sticker}`}
            style={{ backgroundColor: FX.mint, color: FX.ink, borderColor: FX.ink }}
          >
            ส่งเลย! 🚀
          </motion.button>
        </div>
      </motion.div>

      {/* Point 3: flying-doc submit scene */}
      <AnimatePresence>{submitting && <SubmitOverlay />}</AnimatePresence>

      <AnimatePresence>
        {toast && <BoingToast tone={toast.tone} title={toast.title} subtitle={toast.subtitle} />}
      </AnimatePresence>
    </div>
  );
}

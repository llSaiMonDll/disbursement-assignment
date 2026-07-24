"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { playDing } from "@/lib/sound";
import { FX } from "@/components/fx/theme";
import { SubmitOverlay } from "@/components/fx/SubmitOverlay";
import { SpringToast } from "@/components/fx/SpringToast";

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
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "", category: "MISC", quantity: 1, unitPrice: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    tone: "success" | "error";
    title: string;
    subtitle?: string;
  } | null>(null);

  const total = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  function updateLineItem(index: number, field: keyof LineItem, value: string | number) {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  }

  function addLineItem() {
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
      setToast({ tone: "success", title: "บันทึกร่าง (Draft) แล้ว" });
      await wait(900);
      router.push("/dashboard/requests");
    } catch {
      setError("Failed to save request");
      setLoading(false);
    }
  }

  async function saveAndSubmit() {
    setError("");
    setSubmitting(true); // folds the form + shows the flying-doc overlay
    try {
      const data = await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify(buildBody()),
      });
      if (data?.id) {
        await apiFetch(`/api/requests/${data.id}/submit`, { method: "POST" });
      }
      playDing();
      setToast({ tone: "success", title: "ส่งคำขอเรียบร้อย", subtitle: "DRAFT → SUBMITTED" });
      // Let the progress bar sweep + toast spring before navigating.
      await wait(1200);
      router.push("/dashboard/requests");
    } catch {
      setError("Failed to submit request");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: FX.navy }}>
          New Request
        </h1>
        <p className="text-sm text-slate-500">สร้างคำขอเบิกจ่ายใหม่</p>
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {/* Folding form: scales down + fades when submitting */}
      <motion.div
        className="space-y-6"
        animate={
          submitting
            ? { scale: 0.94, opacity: 0, y: -12, filter: "blur(3px)" }
            : { scale: 1, opacity: 1, y: 0, filter: "blur(0px)" }
        }
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-900"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 text-slate-900"
              rows={3}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Line Items</h2>
            <button
              onClick={addLineItem}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition"
            >
              Add Item
            </button>
          </div>
          {lineItems.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-3 items-end border-b border-slate-100 pb-4">
              <div className="col-span-4">
                <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateLineItem(index, "description", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
                <select
                  value={item.category}
                  onChange={(e) => updateLineItem(index, "category", e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">Qty</label>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateLineItem(index, "quantity", Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900"
                  min={1}
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">Unit Price</label>
                <input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) => updateLineItem(index, "unitPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900"
                  min={0}
                />
              </div>
              <div className="col-span-1 text-right text-sm text-slate-600">
                {(item.quantity * item.unitPrice).toLocaleString()} THB
              </div>
              <div className="col-span-1">
                <button
                  onClick={() => removeLineItem(index)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <div className="flex justify-end text-lg font-semibold text-slate-900">
            Total: {total.toLocaleString()} THB
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={saveDraft}
            disabled={loading || submitting}
            className="rounded-lg border px-4 py-2 font-medium transition disabled:opacity-50"
            style={{ borderColor: FX.navy, color: FX.navy }}
          >
            {loading ? "Saving..." : "Save as Draft"}
          </button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={saveAndSubmit}
            disabled={loading || submitting}
            className="rounded-lg px-5 py-2 font-semibold text-white shadow-sm transition disabled:opacity-60"
            style={{ background: `linear-gradient(90deg, ${FX.gold}, ${FX.goldBright})`, color: FX.navy }}
          >
            Save &amp; Submit
          </motion.button>
        </div>
      </motion.div>

      {/* Point 3: submit scene */}
      <AnimatePresence>{submitting && <SubmitOverlay />}</AnimatePresence>

      {/* Spring toast */}
      <AnimatePresence>
        {toast && <SpringToast tone={toast.tone} title={toast.title} subtitle={toast.subtitle} />}
      </AnimatePresence>
    </div>
  );
}

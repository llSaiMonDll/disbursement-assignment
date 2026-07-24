"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

interface LineItem {
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

const categories = ["TRAVEL", "EQUIPMENT", "ENTERTAINMENT", "MISC"];

export default function NewRequestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "", category: "MISC", quantity: 1, unitPrice: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  async function saveRequest(submit = false) {
    setError("");
    setLoading(true);
    try {
      const body = {
        title,
        note,
        lineItems: lineItems.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      };
      const data = await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (submit && data?.id) {
        await apiFetch(`/api/requests/${data.id}/submit`, { method: "POST" });
      }
      router.push("/dashboard/requests");
    } catch (err) {
      setError("Failed to save request");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">New Request</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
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
          onClick={() => saveRequest(false)}
          disabled={loading}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save as Draft"}
        </button>
        <button
          onClick={() => saveRequest(true)}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Save & Submit"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

export default function SettingsPage() {
  const [threshold, setThreshold] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Try to fetch current threshold from settings
    // If there's a settings endpoint, use it; otherwise we'll just show a placeholder
    setLoading(false);
    setThreshold(50000); // Default placeholder
  }, []);

  async function saveSettings() {
    if (threshold === null) return;
    try {
      setSaving(true);
      await apiFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ value: threshold }),
      });
      setError("");
    } catch (err) {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-slate-500">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Approval Threshold</h2>
          <p className="text-sm text-slate-500 mb-4">
            Current threshold: {threshold?.toLocaleString()} THB
          </p>
          <div className="flex gap-3">
            <input
              type="number"
              value={threshold || ""}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
              placeholder="Enter new threshold"
            />
            <button
              onClick={saveSettings}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

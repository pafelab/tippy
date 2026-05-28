"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface InitialValues {
  displayName: string;
  slug: string;
  minAmount: number;
  promptPayId: string;
  promptPayName: string;
  slipOkBranchId: string;
  hasSlipOkApiKey: boolean;
}

export function SettingsForm({
  initial,
  streamlabsConnected,
}: {
  initial: InitialValues;
  streamlabsConnected: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    displayName: initial.displayName,
    slug: initial.slug,
    minAmount: initial.minAmount,
    promptPayId: initial.promptPayId,
    promptPayName: initial.promptPayName,
    slipOkBranchId: initial.slipOkBranchId,
    slipOkApiKey: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, minAmount: Number(form.minAmount) }),
    });
    setSaving(false);
    if (res.ok) {
      setMessage({ kind: "ok", text: "Saved." });
      setForm((f) => ({ ...f, slipOkApiKey: "" }));
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage({ kind: "error", text: data.error ?? "Failed to save" });
    }
  }

  const field = "w-full rounded-lg border border-gray-300 px-3 py-2";
  const label = "block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="space-y-4 rounded-lg border bg-white p-5">
        <h2 className="font-semibold">Page</h2>
        <div>
          <label className={label}>Display name</label>
          <input
            className={field}
            value={form.displayName}
            onChange={(e) => update("displayName", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Page name (URL)</label>
          <input
            className={field}
            value={form.slug}
            onChange={(e) => update("slug", e.target.value.toLowerCase())}
          />
          <p className="mt-1 text-xs text-gray-500">Donation page: /{form.slug}</p>
        </div>
        <div>
          <label className={label}>Minimum donation (THB)</label>
          <input
            type="number"
            min={1}
            className={field}
            value={form.minAmount}
            onChange={(e) => update("minAmount", Number(e.target.value))}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-white p-5">
        <h2 className="font-semibold">PromptPay (money goes directly to you)</h2>
        <div>
          <label className={label}>PromptPay number or national ID</label>
          <input
            className={field}
            placeholder="0812345678 or 1234567890123"
            value={form.promptPayId}
            onChange={(e) => update("promptPayId", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>Account holder name (for slip matching)</label>
          <input
            className={field}
            placeholder="Your name as it appears on the bank slip"
            value={form.promptPayName}
            onChange={(e) => update("promptPayName", e.target.value)}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-white p-5">
        <h2 className="font-semibold">SlipOK (payment verification)</h2>
        <div>
          <label className={label}>Branch ID</label>
          <input
            className={field}
            value={form.slipOkBranchId}
            onChange={(e) => update("slipOkBranchId", e.target.value)}
          />
        </div>
        <div>
          <label className={label}>API key</label>
          <input
            type="password"
            className={field}
            placeholder={initial.hasSlipOkApiKey ? "•••••••• (saved — leave blank to keep)" : "Enter API key"}
            value={form.slipOkApiKey}
            onChange={(e) => update("slipOkApiKey", e.target.value)}
          />
        </div>
      </section>

      <section className="space-y-3 rounded-lg border bg-white p-5">
        <h2 className="font-semibold">Streamlabs (on-stream alerts)</h2>
        <p className="text-sm text-gray-600">
          Status:{" "}
          {streamlabsConnected ? (
            <span className="font-medium text-green-700">Connected</span>
          ) : (
            <span className="font-medium text-gray-500">Not connected</span>
          )}
        </p>
        <a
          href="/api/streamlabs/connect"
          className="inline-block rounded-lg border border-brand px-4 py-2 text-sm font-medium text-brand hover:bg-brand hover:text-white"
        >
          {streamlabsConnected ? "Reconnect Streamlabs" : "Connect Streamlabs"}
        </a>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand px-5 py-2 font-medium text-white hover:bg-brand-dark disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
        {message && (
          <span className={message.kind === "ok" ? "text-sm text-green-700" : "text-sm text-red-600"}>
            {message.text}
          </span>
        )}
      </div>
    </form>
  );
}

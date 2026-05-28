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

type TabType = "profile" | "promptpay" | "slipok" | "streamlabs";

export function SettingsForm({
  initial,
  streamlabsConnected,
}: {
  initial: InitialValues;
  streamlabsConnected: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [showApiKey, setShowApiKey] = useState(false);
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
      setMessage({ kind: "ok", text: "Settings saved successfully!" });
      setForm((f) => ({ ...f, slipOkApiKey: "" }));
      router.refresh();
      // Auto clear success message after 4 seconds
      setTimeout(() => setMessage(null), 4000);
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage({ kind: "error", text: data.error ?? "Failed to save settings." });
    }
  }

  const inputClass = "w-full rounded-xl border border-slate-200 bg-white/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all duration-200 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10";
  const labelClass = "block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* Sidebar Navigation Tabs */}
      <div className="flex flex-row gap-1 border-b border-slate-100 pb-2 md:flex-col md:border-b-0 md:border-r md:border-slate-100 md:pb-0 md:pr-4 shrink-0 md:w-60 overflow-x-auto scrollbar-none select-none">
        
        {/* Tab 1: Profile */}
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2.5 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl transition-all shrink-0 ${
            activeTab === "profile"
              ? "bg-brand/10 text-brand"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.2" stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0ZM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
          Profile Page
        </button>

        {/* Tab 2: PromptPay */}
        <button
          type="button"
          onClick={() => setActiveTab("promptpay")}
          className={`flex items-center gap-2.5 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl transition-all shrink-0 ${
            activeTab === "promptpay"
              ? "bg-brand/10 text-brand"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.2" stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
          </svg>
          PromptPay Wallet
        </button>

        {/* Tab 3: SlipOK */}
        <button
          type="button"
          onClick={() => setActiveTab("slipok")}
          className={`flex items-center gap-2.5 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl transition-all shrink-0 ${
            activeTab === "slipok"
              ? "bg-brand/10 text-brand"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.2" stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Slip Verification
        </button>

        {/* Tab 4: Streamlabs */}
        <button
          type="button"
          onClick={() => setActiveTab("streamlabs")}
          className={`flex items-center gap-2.5 px-4 py-3 text-xs md:text-sm font-semibold rounded-xl transition-all shrink-0 ${
            activeTab === "streamlabs"
              ? "bg-brand/10 text-brand"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.2" stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
          </svg>
          Stream Alert Alerts
        </button>
      </div>

      {/* Tab Content Panel */}
      <div className="flex-1 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        
        {/* Profile Settings Content */}
        {activeTab === "profile" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Profile Settings</h3>
              <p className="text-xs text-slate-400 mt-0.5">Customize your donation page branding and settings</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="GamerPro"
                  className={inputClass}
                  value={form.displayName}
                  onChange={(e) => update("displayName", e.target.value)}
                />
              </div>
              
              <div>
                <label className={labelClass}>Page URL Slug</label>
                <div className="relative flex rounded-xl border border-slate-200 bg-white/50 focus-within:border-brand focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/10">
                  <span className="flex items-center pl-3.5 text-sm font-semibold text-slate-400 select-none">
                    tippy.to/
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="page-name"
                    className="w-full bg-transparent px-1 py-2.5 text-sm text-slate-800 outline-none"
                    value={form.slug}
                    onChange={(e) => update("slug", e.target.value.toLowerCase())}
                  />
                </div>
                <p className="mt-1.5 pl-1 text-[11px] text-slate-400">
                  Your public donation link: <span className="font-semibold text-brand">/{form.slug || "page-name"}</span>
                </p>
              </div>
              
              <div>
                <label className={labelClass}>Minimum donation (THB)</label>
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    required
                    className={inputClass}
                    value={form.minAmount}
                    onChange={(e) => update("minAmount", Number(e.target.value))}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-400 pl-1">Donors cannot send tips lower than this amount.</p>
              </div>
            </div>
          </div>
        )}

        {/* PromptPay Settings Content */}
        {activeTab === "promptpay" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h3 className="text-lg font-bold text-slate-800">PromptPay Details</h3>
              <p className="text-xs text-slate-400 mt-0.5">Donations go directly from donor accounts into your bank account</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>PromptPay ID (Phone or National ID)</label>
                <input
                  type="text"
                  required
                  className={inputClass}
                  placeholder="0812345678 or 1234567890123"
                  value={form.promptPayId}
                  onChange={(e) => update("promptPayId", e.target.value)}
                />
                <p className="mt-1 text-[11px] text-slate-400 pl-1">Supports standard 10-digit phone number or 13-digit national ID.</p>
              </div>
              
              <div>
                <label className={labelClass}>Account Holder Name</label>
                <input
                  type="text"
                  required
                  className={inputClass}
                  placeholder="Your full name exactly as it appears in bank app"
                  value={form.promptPayName}
                  onChange={(e) => update("promptPayName", e.target.value)}
                />
                <p className="mt-1.5 text-[11px] text-slate-400 pl-1">
                  Required for matching payment receipts (slips) with donation amounts.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SlipOK Settings Content */}
        {activeTab === "slipok" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h3 className="text-lg font-bold text-slate-800">SlipOK Receipt Verification</h3>
              <p className="text-xs text-slate-400 mt-0.5">Verify QR-code bank transfers automatically using SlipOK API</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>SlipOK Branch ID</label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="e.g. BR-1234"
                  value={form.slipOkBranchId}
                  onChange={(e) => update("slipOkBranchId", e.target.value)}
                />
              </div>
              
              <div>
                <label className={labelClass}>SlipOK API Key</label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    className={`${inputClass} pr-10`}
                    placeholder={initial.hasSlipOkApiKey ? "•••••••• (saved — leave blank to keep)" : "Enter API key"}
                    value={form.slipOkApiKey}
                    onChange={(e) => update("slipOkApiKey", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  >
                    {showApiKey ? (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-400 pl-1">Verification is secure. Receipts are verified in real time.</p>
              </div>
            </div>
          </div>
        )}

        {/* Streamlabs Settings Content */}
        {activeTab === "streamlabs" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Streamlabs Alerts Integration</h3>
              <p className="text-xs text-slate-400 mt-0.5">Show notifications and alerts live on your OBS stream overlay</p>
            </div>
            
            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 border border-teal-100 text-teal-600 shadow-sm select-none">
                  {/* Streamlabs icon representation */}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c-.83 0-1.5-.67-1.5-1.5v-3c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v3c0 .83-.67 1.5-1.5 1.5zm.25-7.75c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-slate-700 text-sm">Streamlabs Alerts Widget</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`inline-block h-2 w-2 rounded-full ${streamlabsConnected ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
                    <span className="text-xs font-semibold text-slate-500">
                      {streamlabsConnected ? "Connected" : "Disconnected"}
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                Connecting Streamlabs triggers donation popups, sound notifications, and text alerts instantly on your stream widget overlay.
              </p>

              <div>
                <a
                  href="/api/streamlabs/connect"
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all shadow-sm ${
                    streamlabsConnected
                      ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95"
                      : "bg-teal-500 text-white hover:bg-teal-600 hover:shadow-teal-500/10 active:scale-95"
                  }`}
                >
                  {streamlabsConnected ? "Reconnect Streamlabs" : "Connect Streamlabs"}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-3.5 w-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Global Tab Save Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-5 mt-6">
          <div className="flex-1">
            {message && (
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${
                message.kind === "ok"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                  : "bg-rose-50 text-rose-800 border-rose-100"
              } animate-fade-in`}>
                <span className={`h-1.5 w-1.5 rounded-full ${message.kind === "ok" ? "bg-emerald-500" : "bg-rose-500"}`} />
                {message.text}
              </span>
            )}
          </div>
          
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand/10 hover:shadow-brand/20 hover:bg-brand-dark transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Saving…</span>
              </>
            ) : (
              <span>Save settings</span>
            )}
          </button>
        </div>
        
      </div>
    </form>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Icon, StepRail, TrustStrip } from "./components";

type Step = "form" | "pay" | "done";

function convertToWebP(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Canvas conversion failed"));
            }
          },
          "image/webp",
          0.85
        );
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

interface PendingDonation {
  donationId: string;
  amount: number;
  currency: string;
  qrDataUrl: string;
}

export function DonateForm({
  slug,
  minAmount,
  currency,
  devMock,
  displayName,
}: {
  slug: string;
  minAmount: number;
  currency: string;
  devMock: boolean;
  displayName: string;
}) {
  const [step, setStep] = useState<Step>("form");
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState<number>(minAmount);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<PendingDonation | null>(null);
  const [slip, setSlip] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setStep("form");
    setDonorName("");
    setAmount(minAmount);
    setMessage("");
    setPending(null);
    setSlip(null);
    setError(null);
  };

  async function createDonation(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, donorName, amount: Number(amount), message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not start donation");
        return;
      }
      setPending(data);
      setStep("pay");
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setBusy(false);
    }
  }

  async function confirmPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!pending) return;
    setError(null);
    setBusy(true);

    try {
      let res: Response;
      if (devMock) {
        res = await fetch(`/api/donations/${pending.donationId}/verify`, { method: "POST" });
      } else {
        if (!slip) {
          setError("Please upload your payment slip");
          setBusy(false);
          return;
        }
        const fd = new FormData();
        fd.append("slip", slip);
        res = await fetch(`/api/donations/${pending.donationId}/verify`, { method: "POST", body: fd });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not verify payment");
        return;
      }
      setStep("done");
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setBusy(false);
    }
  }

  const stepNum = step === "form" ? 1 : step === "pay" ? 2 : 3;

  return (
    <div className="card">
      <StepRail step={stepNum} />
      {step === "form" && (
        <FormStep
          name={donorName}
          setName={setDonorName}
          amount={amount}
          setAmount={setAmount}
          message={message}
          setMessage={setMessage}
          minAmount={minAmount}
          currency={currency}
          onSubmit={createDonation}
          busy={busy}
          error={error}
        />
      )}
      {step === "pay" && pending && (
        <PayStep
          amount={pending.amount}
          name={donorName}
          currency={pending.currency}
          qrDataUrl={pending.qrDataUrl}
          onSubmit={confirmPayment}
          slip={slip}
          setSlip={setSlip}
          busy={busy}
          error={error}
          devMock={devMock}
          displayName={displayName}
          slug={slug}
        />
      )}
      {step === "done" && (
        <DoneStep
          name={donorName}
          amount={pending?.amount ?? amount}
          currency={currency}
          displayName={displayName}
          onReset={resetForm}
        />
      )}
    </div>
  );
}

function AmountControl({
  amount,
  setAmount,
  minAmount,
}: {
  amount: number;
  setAmount: (v: number) => void;
  minAmount: number;
}) {
  const max = 2000;
  const CHIPS_DEFAULT = [20, 50, 100, 500, 1000];
  const chips = Array.from(new Set([minAmount, ...CHIPS_DEFAULT]))
    .filter((c) => c >= minAmount)
    .sort((a, b) => a - b);

  const percent = max > minAmount ? ((Math.min(amount, max) - minAmount) / (max - minAmount)) * 100 : 0;

  return (
    <>
      <div className="amount-display">
        <span className="currency">฿</span>
        <span className="value num">{amount.toLocaleString("en-US")}</span>
        <div className="min">
          Minimum ฿{minAmount} · <span className="th">ขั้นต่ำ</span>
        </div>
      </div>
      <div className="chips">
        {chips.map((c) => (
          <button
            type="button"
            key={c}
            className={`chip num ${amount === c ? "on" : ""}`}
            onClick={() => setAmount(c)}
          >
            ฿{c}
          </button>
        ))}
      </div>
      <div className="slider-wrap">
        <input
          type="range"
          className="slider"
          min={minAmount}
          max={max}
          step={10}
          value={Math.min(amount, max)}
          onChange={(e) => setAmount(Number(e.target.value))}
          style={{
            background: `linear-gradient(90deg, var(--accent) 0%, var(--accent) ${percent}%, var(--bg-muted) ${percent}%)`,
          }}
        />
        <div className="slider-marks">
          <span>฿{minAmount}</span>
          <span>฿500</span>
          <span>฿1k</span>
          <span>฿2k+</span>
        </div>
      </div>
    </>
  );
}

function FormStep({
  name,
  setName,
  amount,
  setAmount,
  message,
  setMessage,
  minAmount,
  currency,
  onSubmit,
  busy,
  error,
}: {
  name: string;
  setName: (v: string) => void;
  amount: number;
  setAmount: (v: number) => void;
  message: string;
  setMessage: (v: string) => void;
  minAmount: number;
  currency: string;
  onSubmit: (e: React.FormEvent) => void;
  busy: boolean;
  error: string | null;
}) {
  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label className="field-label">
          <span>
            <span className="th">ชื่อของคุณ</span> · Your name
          </span>
          <span className="field-hint">{name.length}/50</span>
        </label>
        <input
          required
          className="input"
          placeholder="แสดงบนสตรีม / Shown on stream"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field-label">
          <span>
            <span className="th">จำนวนเงิน</span> · Amount
          </span>
          <span className="field-hint">฿ Thai Baht</span>
        </label>
        <AmountControl amount={amount} setAmount={setAmount} minAmount={minAmount} />
      </div>

      <div className="field">
        <label className="field-label">
          <span>
            <span className="th">ข้อความ</span> · Message{" "}
            <span style={{ color: "var(--ink-mute)", fontWeight: 500 }}>(optional)</span>
          </span>
          <span className="field-hint">{message.length}/255</span>
        </label>
        <textarea
          className="textarea"
          placeholder="ส่งกำลังใจให้สตรีมเมอร์ของคุณ / Send some love..."
          maxLength={255}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      {error && <div className="alert">{error}</div>}

      <button type="submit" className="btn-primary" disabled={busy || !name || amount < minAmount} style={{ marginTop: 14 }}>
        <Icon name="qr" size={16} />
        <span>{busy ? "Generating QR..." : "Continue to pay · ดำเนินการต่อ"}</span>
      </button>

      <TrustStrip />
    </form>
  );
}

function PayStep({
  amount,
  name,
  currency,
  qrDataUrl,
  onSubmit,
  slip,
  setSlip,
  busy,
  error,
  devMock,
  displayName,
  slug,
}: {
  amount: number;
  name: string;
  currency: string;
  qrDataUrl: string;
  onSubmit: (e: React.FormEvent) => void;
  slip: File | null;
  setSlip: (f: File | null) => void;
  busy: boolean;
  error: string | null;
  devMock: boolean;
  displayName: string;
  slug: string;
}) {
  const [seconds, setSeconds] = useState(599);
  const [copied, setCopied] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSlip(null);
      return;
    }

    if (file.type.startsWith("image/")) {
      try {
        const webpBlob = await convertToWebP(file);
        const originalName = file.name;
        const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf(".")) || originalName;
        const newFile = new File([webpBlob], `${nameWithoutExt}.webp`, { type: "image/webp" });
        setSlip(newFile);
      } catch (err) {
        console.warn("Could not convert slip to WebP:", err);
        setSlip(file);
      }
    } else {
      setSlip(file);
    }
  };

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const ss = (s % 60).toString().padStart(2, "0");
    return `${m}:${ss}`;
  };

  const copyAmount = () => {
    navigator.clipboard?.writeText(String(amount));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const saveQR = () => {
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `tippy-qr-${slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <form onSubmit={onSubmit} className="qr-stage">
      <div className="qr-amount">
        <span className="th">ยอดที่ต้องชำระ</span> · Pay this amount
      </div>
      <div className="qr-amount-value">
        <span className="currency">{currency}</span>
        <span className="num">{amount.toLocaleString("en-US")}</span>
      </div>

      <div className="qr-frame">
        <span className="qr-corners-tr" />
        <span className="qr-corners-bl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt="PromptPay QR"
          style={{ display: "block", background: "#fff", borderRadius: 10, width: 220, height: 220 }}
        />
      </div>

      <div className="countdown">
        <Icon name="clock" size={12} />
        <span>
          QR expires in <span className="num">{fmtTime(seconds)}</span>
        </span>
      </div>

      <div className="qr-meta">
        <div className="qr-meta-cell">
          <div className="l">Reference</div>
          <div className="v num">TPY · {Math.floor(amount * 137 % 99999).toString().padStart(5, "0")}</div>
        </div>
        <div className="qr-meta-cell">
          <div className="l">Recipient</div>
          <div className="v th">{displayName}</div>
        </div>
      </div>

      <div className="howto">
        <div className="howto-row">
          <div className="n">1</div>
          <div>
            <strong>เปิดแอปธนาคาร</strong> ของคุณ{" "}
            <span style={{ color: "var(--ink-mute)" }}>· Open your banking app</span>
          </div>
        </div>
        <div className="howto-row">
          <div className="n">2</div>
          <div>
            <strong>สแกน QR</strong> และตรวจสอบยอด{" "}
            <span style={{ color: "var(--ink-mute)" }}>· Scan & verify the amount</span>
          </div>
        </div>
        <div className="howto-row">
          <div className="n">3</div>
          <div>
            <strong>กดยืนยัน</strong> ระบบตรวจสอบอัตโนมัติ{" "}
            <span style={{ color: "var(--ink-mute)" }}>· Confirm — auto-verified in 3–8s</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14, width: "100%" }}>
        <button type="button" className="btn-secondary" onClick={copyAmount} style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="copy" size={13} /> {copied ? "Copied!" : "Copy amount"}
        </button>
        <button type="button" className="btn-secondary" onClick={saveQR} style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="download" size={13} /> Save QR
        </button>
      </div>

      {devMock ? (
        <div style={{ width: "100%", marginTop: 12 }} className="muted small text-center p-2 rounded bg-amber-50 border border-amber-200" role="alert">
          Dev mode: payment auto-confirms (no real transfer needed).
        </div>
      ) : (
        <div style={{ width: "100%", marginTop: 12 }}>
          <div className="field">
            <label className="field-label">
              <span>
                <span className="th">อัปโหลดสลิปการโอน</span> · Upload slip
              </span>
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
                id="slip-upload"
              />
              <label
                htmlFor="slip-upload"
                className="input"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  cursor: "pointer",
                  background: "var(--surface-2)",
                  border: "1.5px dashed var(--border-strong)",
                }}
              >
                <Icon name="download" size={14} style={{ transform: "rotate(180deg)" }} />
                <span>{slip ? slip.name : "Choose slip image..."}</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {error && <div className="alert" style={{ width: "100%" }}>{error}</div>}

      <button type="submit" className="btn-primary" disabled={busy} style={{ marginTop: 12 }}>
        <Icon name="check" size={16} />
        <span>{busy ? "Verifying..." : "I've paid · ฉันชำระแล้ว"}</span>
      </button>

      <TrustStrip />
    </form>
  );
}

function DoneStep({
  name,
  amount,
  currency,
  displayName,
  onReset,
}: {
  name: string;
  amount: number;
  currency: string;
  displayName: string;
  onReset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const ref = `TPY${Math.floor(Math.random() * 9000000 + 1000000)}`;

  const handleShare = () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      navigator.share({ title: `Supported ${displayName}`, url: shareUrl }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="done-stage">
      <div className="done-orb">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h2 className="done-title">Thank you{name ? `, ${name}` : ""}!</h2>
      <p className="done-sub">
        <span className="th">ส่งกำลังใจถึงสตรีมแล้ว</span> · Your tip is on the stream
      </p>

      <div className="receipt">
        <div className="row">
          <span className="l">Recipient</span>
          <span className="v th">{displayName}</span>
        </div>
        <div className="row">
          <span className="l">From</span>
          <span className="v">{name || "Anonymous"}</span>
        </div>
        <div className="row">
          <span className="l">Method</span>
          <span className="v" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Icon name="promptpay" size={14} /> PromptPay
          </span>
        </div>
        <div className="row">
          <span className="l">Reference</span>
          <span className="v num">{ref}</span>
        </div>
        <div className="row total">
          <span className="l" style={{ color: "var(--ink)", fontWeight: 600 }}>
            Total
          </span>
          <span className="v num">
            {currency}
            {amount.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button type="button" className="btn-secondary" onClick={handleShare} style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="share" size={13} /> {copied ? "Copied!" : "Share"}
        </button>
        <button type="button" className="btn-secondary" onClick={handlePrint} style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="download" size={13} /> Receipt
        </button>
      </div>
      <button type="button" className="btn-primary" style={{ marginTop: 10 }} onClick={onReset}>
        <Icon name="heart" size={15} /> Tip again
      </button>
    </div>
  );
}

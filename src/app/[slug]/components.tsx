"use client";

import { useState } from "react";
import { getAbsoluteUrl } from "@/lib/utils";

export function StreamerHero({
  displayName,
  slug,
  avatarUrl,
  coverUrl,
}: {
  displayName: string;
  slug: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
}) {
  const initials = displayName.slice(0, 2);
  const handle = `@${slug}`;
  const game = "🎮 Just Chatting";
  const liveFor = "2h 18m";
  const viewers = 2381;

  const absoluteCover = getAbsoluteUrl(coverUrl);
  const absoluteAvatar = getAbsoluteUrl(avatarUrl);

  const coverStyle = absoluteCover
    ? (absoluteCover.startsWith("linear-gradient") || absoluteCover.startsWith("radial-gradient")
      ? { background: absoluteCover }
      : { backgroundImage: `url("${absoluteCover}")`, backgroundSize: "cover", backgroundPosition: "center" })
    : {};

  return (
    <div className="hero">
      <div className="hero-banner" style={coverStyle}>
        <div className="hero-live">Live</div>
        <div className="hero-viewers">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="3"/>
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>
          </svg>
          {viewers.toLocaleString()}
        </div>
      </div>
      <div className="hero-body">
        <div className="avatar" style={absoluteAvatar ? { background: "none" } : {}}>
          {absoluteAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={absoluteAvatar} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "20px" }} />
          ) : (
            <span className="th">{initials}</span>
          )}
          <div className="avatar-verified" title="Verified streamer">
            <Icon name="check-bold" size={12} />
          </div>
        </div>
        <div className="hero-name">
          <div className="hero-displayname">
            <span className="th">{displayName}</span>
          </div>
          <div className="hero-handle">
            <span>{handle}</span>
            <span className="dot" />
            <span className="th">{game}</span>
            <span className="dot" />
            <span>
              <Icon name="clock" size={11} style={{ display: "inline", verticalAlign: -1, marginRight: 2 }}/>
              {liveFor}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsStrip({
  raised,
  supporters,
  avgTip,
  goal = 10000,
}: {
  raised: number;
  supporters: number;
  avgTip: number;
  goal?: number;
}) {
  const pct = Math.min(100, (raised / goal) * 100);
  return (
    <>
      <div className="stats">
        <div className="stat">
          <div className="stat-label">Raised</div>
          <div className="stat-value num">฿{raised.toLocaleString("en-US")}</div>
          <div className="stat-sub">this stream</div>
        </div>
        <div className="stat">
          <div className="stat-label">Supporters</div>
          <div className="stat-value num">{supporters.toLocaleString("en-US")}</div>
          <div className="stat-sub">all-time</div>
        </div>
        <div className="stat">
          <div className="stat-label">Avg tip</div>
          <div className="stat-value num">฿{avgTip.toLocaleString("en-US")}</div>
          <div className="stat-sub">last 24h</div>
        </div>
      </div>
      <div className="goal-bar">
        <div className="goal-bar-head">
          <span>
            <strong>฿{raised.toLocaleString("en-US")}</strong> <span className="th">ของเป้า</span> <strong>฿{goal.toLocaleString("en-US")}</strong>
          </span>
          <span className="num">{pct.toFixed(0)}%</span>
        </div>
        <div className="goal-bar-track">
          <div className="goal-bar-fill" style={{ width: pct + "%" }} />
        </div>
      </div>
    </>
  );
}

export function SupportersFeed({
  donations,
}: {
  donations: Array<{
    donorName: string;
    amount: number;
    message: string;
    createdAt: Date;
  }>;
}) {
  const avatarClasses = ["", "a2", "a3", "a4", "a5", "a6"];

  const getAvatarClass = (name: string, index: number) => {
    return avatarClasses[index % avatarClasses.length];
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return `${Math.max(1, seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">
          <Icon name="heart" size={14} />
          <span>Recent supporters</span>
        </div>
        <div className="panel-live">Live feed</div>
      </div>
      <div className="feed">
        {donations.length === 0 ? (
          <div className="py-6 text-center text-sm" style={{ color: "var(--ink-mute)" }}>
            No donations yet. Be the first!
          </div>
        ) : (
          donations.map((s, i) => (
            <div className="feed-row" key={i}>
              <div className={`feed-avatar ${getAvatarClass(s.donorName, i)}`}>
                {s.donorName ? s.donorName[0].toUpperCase() : "A"}
              </div>
              <div className="feed-meta">
                <div className="feed-name">
                  <span>{s.donorName || "Anonymous"}</span>
                  <span className="time" suppressHydrationWarning>· {formatTimeAgo(s.createdAt)} ago</span>
                </div>
                {s.message && <div className="feed-msg th">{s.message}</div>}
              </div>
              <div className="feed-amount">฿{s.amount.toLocaleString("en-US")}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function FAQList() {
  const [open, setOpen] = useState<number | null>(0);
  const FAQS = [
    {
      q: "ต้องเสียค่าธรรมเนียมไหม?  /  Any fees?",
      a: "ไม่มีค่าธรรมเนียมเพิ่ม — เงิน 100% ถึงผู้รับ Tippy ไม่หักค่าบริการจากผู้บริจาค No extra fees — 100% of your tip reaches the streamer.",
    },
    {
      q: "Tip จะขึ้นบนสตรีมเร็วแค่ไหน?  /  How fast does it appear?",
      a: "ปกติ 3–8 วินาทีหลังยืนยันการชำระเงิน ระบบเชื่อมต่อกับ OBS แบบเรียลไทม์ Usually 3–8 seconds after payment confirmation, via realtime OBS overlay.",
    },
    {
      q: "ใช้แอปธนาคารไหนได้บ้าง?",
      a: "ทุกแอปธนาคารไทยที่รองรับ PromptPay — KBank, SCB, BBL, KTB, TMB, TTB, Krungsri และอื่นๆ",
    },
    {
      q: "ข้อมูลของฉันปลอดภัยไหม?  /  Is my data secure?",
      a: "เราไม่เก็บข้อมูลบัตรหรือบัญชีธนาคาร การชำระเงินผ่าน PromptPay มีการเข้ารหัสแบบ end-to-end We never store card or bank details. PromptPay handles all credentials end-to-end.",
    },
  ];

  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">
          <Icon name="shield" size={14} />
          <span>
            FAQ <span style={{ color: "var(--ink-mute)", fontWeight: 500 }}>· คำถามที่พบบ่อย</span>
          </span>
        </div>
      </div>
      <div className="faq">
        {FAQS.map((f, i) => (
          <div className={`faq-row ${open === i ? "open" : ""}`} key={i}>
            <button type="button" className="faq-q" onClick={() => setOpen(open === i ? null : i)}>
              <span className="th">{f.q}</span>
              <Icon name="chevron" size={14} className="chev" />
            </button>
            {open === i && <div className="faq-a th">{f.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrustBand() {
  return (
    <div className="trust-band">
      <div className="lock">
        <Icon name="lock" size={14} />
      </div>
      <div className="text">
        <strong>Powered by Tippy</strong> · <span className="th">เข้ารหัส 256-bit · ทำงานผ่าน PromptPay อย่างเป็นทางการ</span>
        <br />
        100% of your tip reaches the streamer · no fees taken from donors
      </div>
    </div>
  );
}

export function StepRail({ step }: { step: number }) {
  const s1 = step >= 1 ? (step > 1 ? "done" : "active") : "";
  const s2 = step >= 2 ? (step > 2 ? "done" : "active") : "";
  const s3 = step >= 3 ? "active" : "";
  return (
    <div className="steps">
      <div className={`step ${s1}`}>
        <div className="step-num">{step > 1 ? <Icon name="check-bold" size={12} /> : "1"}</div>
        <div className="step-label">Details</div>
      </div>
      <div className={`step-line ${step > 1 ? "done" : ""}`} />
      <div className={`step ${s2}`}>
        <div className="step-num">{step > 2 ? <Icon name="check-bold" size={12} /> : "2"}</div>
        <div className="step-label">Pay</div>
      </div>
      <div className={`step-line ${step > 2 ? "done" : ""}`} />
      <div className={`step ${s3}`}>
        <div className="step-num">{step >= 3 ? <Icon name="check-bold" size={12} /> : "3"}</div>
        <div className="step-label">Done</div>
      </div>
    </div>
  );
}

export function TrustStrip() {
  return (
    <div className="trust">
      <div className="trust-item">
        <Icon name="lock" size={13} />
        <span>256-bit SSL</span>
      </div>
      <div className="trust-divider" />
      <div className="trust-item">
        <Icon name="promptpay" size={16} />
        <span>PromptPay verified</span>
      </div>
      <div className="trust-divider" />
      <div className="trust-item">
        <div className="banks">
          <div className="bank kbank">K</div>
          <div className="bank scb">SCB</div>
          <div className="bank bbl">BBL</div>
          <div className="bank ktb">KTB</div>
          <div className="bank ttb">TTB</div>
        </div>
      </div>
    </div>
  );
}

export function Icon({
  name,
  size = 16,
  stroke = 2,
  className,
  style,
  ...rest
}: {
  name: string;
  size?: number;
  stroke?: number;
  className?: string;
  style?: React.CSSProperties;
  [key: string]: any;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    style,
    ...rest,
  };
  switch (name) {
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "check-bold":
      return (
        <svg {...common} strokeWidth={3}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
      );
    case "msg":
      return (
        <svg {...common}>
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
      );
    case "zap":
      return (
        <svg {...common}>
          <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M12 4v12" />
          <polyline points="7 11 12 16 17 11" />
          <line x1="4" y1="20" x2="20" y2="20" />
        </svg>
      );
    case "share":
      return (
        <svg {...common}>
          <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
          <polyline points="8 7 12 3 16 7" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20 8.5a5 5 0 0 0-9-3 5 5 0 0 0-9 3c0 6 9 11 9 11s9-5 9-11z" />
        </svg>
      );
    case "qr":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20v1" />
        </svg>
      );
    case "logo":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...rest}>
          <path d="M4 6h16M12 6v14M8 20h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="19" cy="6" r="2.5" fill="currentColor" />
        </svg>
      );
    case "promptpay":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...rest}>
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#1F61E5" />
          <path d="M7 8h4.5a3 3 0 0 1 0 6H9v3H7V8zm2 2v2h2.3a1 1 0 0 0 0-2H9zm6 -2h2v5l3-2v6h-2v-3l-3 2V8z" fill="white" />
        </svg>
      );
    default:
      return null;
  }
}

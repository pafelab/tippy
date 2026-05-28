/* donate-shared.jsx — icons, fake QR, mock data, helpers */

const STREAMER = {
  displayName: "ปลายฟ้า Live",
  displayNameEn: "Plaifa Live",
  handle: "@plaifa",
  initials: "ปฟ",
  category: "Just Chatting",
  game: "🎮 Valorant",
  raised: 128450,
  goal: 200000,
  supporters: 1247,
  liveFor: "2h 18m",
  viewers: 2381,
};

const SUPPORTERS = [
  { name: "KengZa999",    amount: 500,  msg: "เกมเก่งมากกก! 🔥",                 t: "12s", a: "" },
  { name: "BoomJung",     amount: 100,  msg: "สู้ๆ ครับพี่",                    t: "1m",  a: "a2" },
  { name: "Anonymous",    amount: 20,   msg: null,                                t: "3m",  a: "a3" },
  { name: "mintchocolate",amount: 250,  msg: "ขอบคุณสำหรับคอนเทนต์ดีๆ ครับ",      t: "8m",  a: "a4" },
  { name: "PangPond",     amount: 50,   msg: "รักพี่นะ ♡",                       t: "14m", a: "a5" },
  { name: "Niran_S",      amount: 1000, msg: "Keep up the good work!",            t: "22m", a: "a6" },
];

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

const CHIPS_DEFAULT = [20, 50, 100, 500, 1000];

function fmtBaht(n) {
  return n.toLocaleString("en-US");
}

/* === Icons === */
function Icon({ name, size = 16, stroke = 2, ...rest }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round", ...rest };
  switch (name) {
    case "check":      return <svg {...common}><polyline points="20 6 9 17 4 12"/></svg>;
    case "check-bold": return <svg {...common} strokeWidth={3}><polyline points="20 6 9 17 4 12"/></svg>;
    case "lock":       return <svg {...common}><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>;
    case "shield":     return <svg {...common}><path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z"/><polyline points="9 12 11 14 15 10"/></svg>;
    case "chevron":    return <svg {...common}><polyline points="6 9 12 15 18 9"/></svg>;
    case "user":       return <svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>;
    case "msg":        return <svg {...common}><path d="M4 5h16v11H8l-4 4z"/></svg>;
    case "zap":        return <svg {...common}><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>;
    case "copy":       return <svg {...common}><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>;
    case "download":   return <svg {...common}><path d="M12 4v12"/><polyline points="7 11 12 16 17 11"/><line x1="4" y1="20" x2="20" y2="20"/></svg>;
    case "share":      return <svg {...common}><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><polyline points="8 7 12 3 16 7"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
    case "clock":      return <svg {...common}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>;
    case "heart":      return <svg {...common}><path d="M20 8.5a5 5 0 0 0-9-3 5 5 0 0 0-9 3c0 6 9 11 9 11s9-5 9-11z"/></svg>;
    case "qr":         return <svg {...common}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20v1"/></svg>;
    case "logo":       return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M4 6h16M12 6v14M8 20h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="19" cy="6" r="2.5" fill="currentColor"/>
      </svg>
    );
    case "promptpay": return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#1F61E5"/>
        <path d="M7 8h4.5a3 3 0 0 1 0 6H9v3H7V8zm2 2v2h2.3a1 1 0 0 0 0-2H9zm6 -2h2v5l3-2v6h-2v-3l-3 2V8z" fill="white"/>
      </svg>
    );
    default: return null;
  }
}

/* === Fake QR === */
function FakeQR({ size = 220, fg = "#0E0A1E", bg = "#fff", seed = 7 }) {
  const N = 25;
  const cells = React.useMemo(() => {
    let s = seed;
    const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const g = [];
    for (let i = 0; i < N; i++) {
      const row = [];
      for (let j = 0; j < N; j++) row.push(r() > 0.55);
      g.push(row);
    }
    return g;
  }, [seed]);
  const cell = size / N;
  const inFinder = (i, j) => {
    const corner = (ci, cj) => i >= ci && i < ci + 7 && j >= cj && j < cj + 7;
    return corner(0, 0) || corner(0, N - 7) || corner(N - 7, 0);
  };
  const finderOn = (i, j) => {
    let ci = 0, cj = 0;
    if (i >= N - 7) ci = N - 7;
    if (j >= N - 7) cj = N - 7;
    const ri = i - ci, rj = j - cj;
    if (ri === 0 || ri === 6 || rj === 0 || rj === 6) return true;
    if (ri >= 2 && ri <= 4 && rj >= 2 && rj <= 4) return true;
    return false;
  };
  // exclude center area for logo
  const centerStart = Math.floor(N / 2) - 2;
  const centerEnd = Math.floor(N / 2) + 3;
  const inCenter = (i, j) => i >= centerStart && i < centerEnd && j >= centerStart && j < centerEnd;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", background: bg, borderRadius: 10 }}>
      {cells.flatMap((row, i) =>
        row.map((on, j) => {
          if (inCenter(i, j)) return null;
          const filled = inFinder(i, j) ? finderOn(i, j) : on;
          if (!filled) return null;
          return <rect key={i + "_" + j} x={j * cell + 0.6} y={i * cell + 0.6} width={cell - 1.2} height={cell - 1.2} rx={cell * 0.18} fill={fg} />;
        })
      )}
      {/* PromptPay-ish logo in center */}
      <g transform={`translate(${size/2 - 18}, ${size/2 - 18})`}>
        <rect width="36" height="36" rx="8" fill="#1F61E5"/>
        <path d="M9 10h7a4 4 0 0 1 0 8H13v6h-4V10zm4 4v2h3.2a1 1 0 0 0 0-2H13zm10 -4h4v8l5-3v9h-4v-4l-5 3V10z" fill="white" transform="scale(0.55) translate(7,6)"/>
        <text x="18" y="23" fontSize="9" fontWeight="800" textAnchor="middle" fill="white" fontFamily="Sora, sans-serif">PP</text>
      </g>
    </svg>
  );
}

Object.assign(window, { STREAMER, SUPPORTERS, FAQS, CHIPS_DEFAULT, fmtBaht, Icon, FakeQR });

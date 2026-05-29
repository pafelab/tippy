"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import "./home.css";

// Dynamic FAQ Accordion Item Component
interface FaqItemProps {
  index: number;
  openFaq: number | null;
  setOpenFaq: (index: number | null) => void;
  q: string;
  a: string;
  th?: string;
}

function FaqItem({ index, openFaq, setOpenFaq, q, a, th }: FaqItemProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const isOpen = openFaq === index;

  return (
    <div className={`faq-item ${isOpen ? "open" : ""}`}>
      <button className="faq-q" onClick={() => setOpenFaq(isOpen ? null : index)}>
        {q}
        <svg
          className="chev"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div
        className="faq-a"
        style={{
          maxHeight: isOpen ? `${contentRef.current?.scrollHeight}px` : "0px",
        }}
      >
        <div ref={contentRef} className="faq-a-inner">
          {a}
          {th && <span className="th">{th}</span>}
        </div>
      </div>
    </div>
  );
}

// Animated stats counter using Intersection Observer
interface StatCounterProps {
  target: number;
  suffix: string;
  duration?: number;
}

function StatCounter({ target, suffix, duration = 900 }: StatCounterProps) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          let start: number | null = null;
          const step = (timestamp: number) => {
            if (!start) start = timestamp;
            const progress = Math.min(1, (timestamp - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(target * eased));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            }
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      observer.disconnect();
    };
  }, [target, duration, hasAnimated]);

  return (
    <div ref={ref} className="v num">
      {count}
      {suffix}
    </div>
  );
}

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Set up Nav scrolled state
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Set up Intersection Observer for scroll reveals
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const elements = document.querySelectorAll(".reveal");
    elements.forEach((el, i) => {
      (el as HTMLElement).style.transitionDelay = `${(i % 3) * 0.08}s`;
      io.observe(el);
    });

    return () => io.disconnect();
  }, []);

  return (
    <div className="home-page-root">
      <div className="bg-field"></div>
      <div className="blob b1"></div>
      <div className="blob b2"></div>

      {/* ============ NAV ============ */}
      <nav className={`nav ${scrolled ? "scrolled" : ""}`} id="nav">
        <div className="nav-inner">
          <Link href="#top" className="brand">
            <span className="brand-mark">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 6h14M12 6v13M8 19h8"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="19" cy="6" r="2.4" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-name">Tippy</span>
          </Link>
          <div className="nav-links">
            <Link href="#how">How it works</Link>
            <Link href="#features">Features</Link>
            <Link href="#alerts">Stream alerts</Link>
            <Link href="#faq">FAQ</Link>
          </div>
          <div className="nav-cta">
            <Link href="/login" className="btn btn-ghost">
              Sign in
            </Link>
            <Link href="/register" className="btn btn-primary">
              Create your page
            </Link>
          </div>
        </div>
      </nav>

      {/* ============ HERO ============ */}
      <header className="hero-sec" id="top">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="pp">
                  <span
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "3px",
                      background: "#1F61E5",
                      display: "inline-block",
                    }}
                  ></span>{" "}
                  PromptPay
                </span>
                <span>Built for Thai streamers</span>
              </div>
              <h1 className="hero-h1">
                Donations that land{" "}
                <span className="grad">straight in your bank.</span>
              </h1>
              <p className="hero-sub">
                Accept PromptPay tips and show real-time alerts on your stream.
                Money goes directly from your supporter's bank app to yours —
                Tippy never holds your funds.
                <span className="th">
                  รับโดเนทผ่าน PromptPay เข้าบัญชีคุณโดยตรง ไม่มีการหักเงิน
                </span>
              </p>
              <div className="hero-actions">
                <Link href="/register" className="btn btn-primary btn-lg">
                  Create your page — free
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ marginLeft: "4px" }}
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
                <Link href="#how" className="btn btn-ghost btn-lg">
                  See how it works
                </Link>
              </div>
              <div className="hero-note">
                <span className="it">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>{" "}
                  No setup fee
                </span>
                <span className="it">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>{" "}
                  0% taken from donors
                </span>
                <span className="it">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>{" "}
                  Live in 2 minutes
                </span>
              </div>
            </div>

            {/* visual */}
            <div className="hero-visual">
              {/* floating alert card */}
              <div className="float float-alert">
                <div className="fa-head">
                  <div className="fa-orb">K</div>
                  <div>
                    <div className="fa-name">KengZa999</div>
                    <div className="fa-sub">just tipped</div>
                  </div>
                  <div className="fa-amt num">฿500</div>
                </div>
                <div className="fa-msg th">"เกมเก่งมากกก! สู้ๆ นะครับพี่ 🔥"</div>
              </div>

              {/* phone */}
              <div className="phone">
                <div className="phone-screen">
                  <div className="ph-banner">
                    <span className="ph-live">Live</span>
                  </div>
                  <div className="ph-body">
                    <div className="ph-avatar">
                      ปฟ
                      <span className="ph-verify">
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    </div>
                    <div className="ph-name th">ปลายฟ้า Live</div>
                    <div className="ph-handle">@plaifa · 🎮 Valorant</div>
                    <div className="ph-stats">
                      <div className="ph-stat">
                        <div className="l">Raised</div>
                        <div className="v num">฿128,450</div>
                      </div>
                      <div className="ph-stat">
                        <div className="l">Supporters</div>
                        <div className="v num">1,247</div>
                      </div>
                    </div>
                    <div className="ph-bar">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "9px",
                          fontWeight: 700,
                          color: "var(--ink-500)",
                        }}
                      >
                        <span>Goal ฿200,000</span>
                        <span className="num">64%</span>
                      </div>
                      <div className="track">
                        <div className="fill"></div>
                      </div>
                    </div>
                    <div className="ph-amount">
                      <div className="v num">
                        <small>฿</small>100
                      </div>
                      <div className="ph-chips">
                        <div className="ph-chip">฿20</div>
                        <div className="ph-chip on">฿100</div>
                        <div className="ph-chip">฿500</div>
                        <div className="ph-chip">฿1k</div>
                      </div>
                    </div>
                    <div className="ph-btn">Continue to pay</div>
                  </div>
                </div>
              </div>

              {/* floating payment card */}
              <div className="float float-pay">
                <div className="fa-row">
                  <div className="fa-orb pay">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="fa-name">Payment confirmed</div>
                    <div className="fa-sub">to your bank · 4s</div>
                  </div>
                  <span className="live-dot">Live</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ============ TRUST BAR ============ */}
      <div className="trustbar">
        <div className="wrap trustbar-inner">
          <span className="lbl">Works with every Thai bank</span>
          <div className="banks">
            <span className="bank pp">PromptPay</span>
            <span className="bank kbank">KBank</span>
            <span className="bank scb">SCB</span>
            <span className="bank bbl">BBL</span>
            <span className="bank ktb">KTB</span>
            <span className="bank ttb">ttb</span>
            <span className="bank bay">Krungsri</span>
          </div>
        </div>
      </div>

      {/* ============ HOW IT WORKS ============ */}
      <section className="sec" id="how">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">How it works</span>
            <h2 className="sec-title">From sign-up to first tip in minutes</h2>
            <p className="sec-sub">
              No contracts, no payment gateway approval, no waiting. Connect
              your PromptPay and share your link.
            </p>
          </div>
          <div className="steps">
            <div className="step-card reveal">
              <div className="step-n">1</div>
              <h3>Create your page</h3>
              <p>
                Pick your handle, add your avatar and a goal. You get a clean
                page at <strong>tippy.gg/you</strong>.
                <span className="th">สร้างเพจของคุณ เลือกชื่อและตั้งเป้าหมาย</span>
              </p>
            </div>
            <div className="step-card reveal">
              <div className="step-n">2</div>
              <h3>Connect PromptPay</h3>
              <p>
                Enter your PromptPay ID once. Every tip generates a verified QR
                that pays you directly.
                <span className="th">เชื่อม PromptPay ครั้งเดียว จ่ายเข้าบัญชีคุณตรงๆ</span>
              </p>
            </div>
            <div className="step-card reveal">
              <div className="step-n">3</div>
              <h3>Go live with alerts</h3>
              <p>
                Add the overlay URL to OBS or Streamlabs. Tips pop on screen the
                second they're confirmed.
                <span className="th">ใส่ overlay ใน OBS โดเนทเด้งขึ้นจอทันที</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="sec" id="features" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">Why Tippy</span>
            <h2 className="sec-title">Everything you need to get paid</h2>
            <p className="sec-sub">
              Built specifically for Thai creators — fast, transparent, and
              yours to keep.
            </p>
          </div>
          <div className="bento">
            <div className="feat span3 reveal">
              <div className="feat-ico emerald">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              </div>
              <h3>100% direct payouts</h3>
              <p>
                Tippy never touches your money. Funds move straight from the
                donor's bank app into your PromptPay account — instantly.
              </p>
              <div className="payout-vis">
                <div className="pv-node">
                  <div
                    className="ico"
                    style={{
                      background: "var(--line-soft)",
                      color: "var(--ink-500)",
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                    </svg>
                  </div>
                  Donor
                </div>
                <div className="pv-arrow">
                  <svg
                    width="26"
                    height="16"
                    viewBox="0 0 26 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="2" y1="8" x2="22" y2="8" />
                    <polyline points="16 2 22 8 16 14" />
                  </svg>
                </div>
                <div className="pv-node">
                  <div
                    className="ico"
                    style={{
                      background: "rgba(109,40,217,.1)",
                      color: "var(--brand)",
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                    </svg>
                  </div>
                  PromptPay QR <div className="pv-zero">0% fee</div>
                </div>
                <div className="pv-arrow">
                  <svg
                    width="26"
                    height="16"
                    viewBox="0 0 26 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="2" y1="8" x2="22" y2="8" />
                    <polyline points="16 2 22 8 16 14" />
                  </svg>
                </div>
                <div className="pv-node">
                  <div
                    className="ico"
                    style={{
                      background: "var(--emerald-bg)",
                      color: "var(--emerald)",
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18v12H3z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  </div>
                  Your bank
                </div>
              </div>
            </div>

            <div className="feat span3 reveal">
              <div className="feat-ico violet">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
                </svg>
              </div>
              <h3>Real-time stream alerts</h3>
              <p>
                Confirmed tips appear on your overlay in 3–8 seconds with the
                donor's name and message. Fully customizable to match your
                brand.
              </p>
              <div className="payout-vis" style={{ gap: "8px" }}>
                <div
                  className="pv-node"
                  style={{
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    className="ico"
                    style={{
                      margin: 0,
                      background: "linear-gradient(135deg,#FCD34D,#F472B6)",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: "13px",
                    }}
                  >
                    B
                  </div>
                  <div>
                    <div style={{ fontSize: "13px" }}>BoomJung tipped ฿250</div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "var(--ink-400)",
                        fontWeight: 500,
                      }}
                      className="th"
                    >
                      "ขอบคุณคอนเทนต์ดีๆ ครับ"
                    </div>
                  </div>
                  <span
                    className="live-dot"
                    style={{ color: "var(--brand)", marginLeft: "auto" }}
                  >
                    Now
                  </span>
                </div>
              </div>
            </div>

            <div className="feat span2 reveal">
              <div className="feat-ico teal">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </div>
              <h3>Bank-grade security</h3>
              <p>
                256-bit SSL and end-to-end encryption. We never store card or
                bank credentials.
              </p>
              <div className="feat-tag">PCI-aware · PromptPay verified</div>
            </div>

            <div className="feat span2 reveal">
              <div className="feat-ico amber">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3v18h18" />
                  <path d="M7 14l3-3 3 3 5-6" />
                </svg>
              </div>
              <h3>Goals &amp; analytics</h3>
              <p>
                Set funding goals, track top supporters and watch your progress
                bar fill live.
              </p>
              <div className="feat-tag">Dashboard included</div>
            </div>

            <div className="feat span2 reveal">
              <div className="feat-ico violet">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
                </svg>
              </div>
              <h3>Your brand, your page</h3>
              <p>
                Custom cover, avatar, colors and a clean URL. Looks great on
                every device.
              </p>
              <div className="feat-tag">Fully customizable</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ALERT SHOWCASE ============ */}
      <section className="sec" id="alerts" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="showcase reveal">
            <div className="showcase-grid">
              <div>
                <span className="kicker">On-stream alerts</span>
                <h2>Turn every tip into a moment</h2>
                <p>
                  Connect once and let Tippy do the rest. The instant a payment
                  clears, an animated alert fires on your overlay — keeping the
                  energy up and your community engaged.
                </p>
                <ul>
                  <li>
                    <span className="tick">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>{" "}
                    One-click OBS &amp; Streamlabs overlay URL
                  </li>
                  <li>
                    <span className="tick">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>{" "}
                    Donor name &amp; message read on screen
                  </li>
                  <li>
                    <span className="tick">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>{" "}
                    Custom sounds, fonts and animations
                  </li>
                </ul>
              </div>
              <div className="obs">
                <div className="obs-game"></div>
                <div className="obs-tag">
                  <span
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "50%",
                      background: "#E11D48",
                      display: "inline-block",
                      marginRight: "6px",
                    }}
                  ></span>{" "}
                  LIVE · Valorant Ranked
                </div>
                <div className="obs-alert">
                  <div className="orb">N</div>
                  <div>
                    <div className="nm">Niran_S</div>
                    <div className="ms">Keep up the good work! 🎉</div>
                  </div>
                  <div className="amt num">฿1,000</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ STATS BAND ============ */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="stats-band">
            <div className="stat-big reveal">
              <StatCounter target={0} suffix="%" />
              <div className="l">Taken from your tips</div>
            </div>
            <div className="stat-big reveal">
              <StatCounter target={8} suffix="s" />
              <div className="l">Avg. time to your bank</div>
            </div>
            <div className="stat-big reveal">
              <StatCounter target={2} suffix="min" />
              <div className="l">To set up your page</div>
            </div>
            <div className="stat-big reveal">
              <StatCounter target={7} suffix="+" />
              <div className="l">Thai banks supported</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="sec" id="faq" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">FAQ</span>
            <h2 className="sec-title">Questions, answered</h2>
            <p className="sec-sub">
              คำถามที่พบบ่อย — everything streamers ask before they start.
            </p>
          </div>
          <div className="faq">
            <FaqItem
              index={0}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              q="Does Tippy take a cut of my tips?"
              a="No. 100% of every tip goes to you — Tippy never holds or skims your funds. Payments move directly through PromptPay from the donor's bank to yours."
              th="ไม่หักเลย เงิน 100% เข้าบัญชีคุณผ่าน PromptPay โดยตรง"
            />
            <FaqItem
              index={1}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              q="How fast does a tip reach my bank?"
              a="Instantly. Because it's a direct PromptPay transfer, money lands in your account the moment the donor confirms — and the alert fires within 3–8 seconds."
              th="ทันที โอนตรงผ่าน PromptPay เงินเข้าทันทีที่ผู้โดเนทยืนยัน"
            />
            <FaqItem
              index={2}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              q="Which banks and apps work with Tippy?"
              a="Any Thai banking app that supports PromptPay — KBank, SCB, BBL, KTB, ttb, Krungsri and more. Donors just scan the QR with their usual app."
            />
            <FaqItem
              index={3}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              q="Do I need a business account or registration?"
              a="No. A personal PromptPay ID (your phone number or national ID) is all you need to start receiving tips today."
            />
            <FaqItem
              index={4}
              openFaq={openFaq}
              setOpenFaq={setOpenFaq}
              q="Is it really free?"
              a="Yes — creating your page, the overlay, and the dashboard are all free. Standard PromptPay transfer rules apply between banks, same as any transfer."
            />
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta reveal">
            <div className="cta-inner">
              <h2>Start accepting tips today</h2>
              <p>
                Set up your page in two minutes and share it with your
                community. <span className="th">เริ่มรับโดเนทวันนี้ ฟรี</span>
              </p>
              <div className="hero-actions" style={{ justifyContent: "center" }}>
                <Link href="/register" className="btn btn-primary btn-lg">
                  Create your page — free
                </Link>
                <Link href="/login" className="btn btn-ghost btn-lg">
                  Sign in
                </Link>
              </div>
              <div className="cta-note">
                No credit card · No setup fee · Cancel anytime
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link href="#top" className="brand">
                <span className="brand-mark">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 6h14M12 6v13M8 19h8"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <circle cx="19" cy="6" r="2.4" fill="currentColor" />
                  </svg>
                </span>
                <span className="brand-name">Tippy</span>
              </Link>
              <p>
                PromptPay donations and live stream alerts, built for Thai
                creators. Your money, direct to your bank.
              </p>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <Link href="#features">Features</Link>
              <Link href="#how">How it works</Link>
              <Link href="#alerts">Stream alerts</Link>
              <Link href="/dashboard">Dashboard</Link>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <Link href="#">About</Link>
              <Link href="#faq">FAQ</Link>
              <Link href="#">Contact</Link>
              <Link href="#">Blog</Link>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <Link href="#">Terms</Link>
              <Link href="#">Privacy</Link>
              <Link href="#">Security</Link>
            </div>
          </div>
          <div className="footer-bot">
            <span>© 2026 Tippy. Made for Thai streamers.</span>
            <div className="socials">
              <Link href="#" aria-label="X">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>
              <Link href="#" aria-label="YouTube">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.5 15.5v-7l6.5 3.5z" />
                </svg>
              </Link>
              <Link href="#" aria-label="Discord">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.2.4a14 14 0 0 1 4.3 2.2 17 17 0 0 0-14.9 0A14 14 0 0 1 8.9 3.4L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.7 9 0 13.4.3 17.8a19.9 19.9 0 0 0 6 3l.5-.7a13 13 0 0 1-2-1l.5-.3a14.2 14.2 0 0 0 12.2 0l.5.3a13 13 0 0 1-2 1l.5.7a19.9 19.9 0 0 0 6-3c.4-5.1-.7-9.5-2.7-13.4zM8.5 15.3c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

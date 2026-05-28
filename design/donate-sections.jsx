/* donate-sections.jsx — stateless sub-components for the donate page */

const { useState } = React;

function StreamerHero() {
  return (
    <div className="hero">
      <div className="hero-banner">
        <div className="hero-live">Live</div>
        <div className="hero-viewers">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/></svg>
          {STREAMER.viewers.toLocaleString()}
        </div>
      </div>
      <div className="hero-body">
        <div className="avatar">
          <span className="th">{STREAMER.initials}</span>
          <div className="avatar-verified" title="Verified streamer">
            <Icon name="check-bold" size={12} />
          </div>
        </div>
        <div className="hero-name">
          <div className="hero-displayname">
            <span className="th">{STREAMER.displayName}</span>
          </div>
          <div className="hero-handle">
            <span>{STREAMER.handle}</span>
            <span className="dot" />
            <span className="th">{STREAMER.game}</span>
            <span className="dot" />
            <span><Icon name="clock" size={11} style={{ verticalAlign: -2, marginRight: 2 }}/> {STREAMER.liveFor}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsStrip() {
  const pct = Math.min(100, (STREAMER.raised / STREAMER.goal) * 100);
  return (
    <React.Fragment>
      <div className="stats">
        <div className="stat">
          <div className="stat-label">Raised</div>
          <div className="stat-value num">฿{fmtBaht(STREAMER.raised)}</div>
          <div className="stat-sub">this stream</div>
        </div>
        <div className="stat">
          <div className="stat-label">Supporters</div>
          <div className="stat-value num">{fmtBaht(STREAMER.supporters)}</div>
          <div className="stat-sub">all-time</div>
        </div>
        <div className="stat">
          <div className="stat-label">Avg tip</div>
          <div className="stat-value num">฿103</div>
          <div className="stat-sub">last 24h</div>
        </div>
      </div>
      <div className="goal-bar">
        <div className="goal-bar-head">
          <span><strong>฿{fmtBaht(STREAMER.raised)}</strong> <span className="th">ของเป้า</span> <strong>฿{fmtBaht(STREAMER.goal)}</strong></span>
          <span className="num">{pct.toFixed(0)}%</span>
        </div>
        <div className="goal-bar-track">
          <div className="goal-bar-fill" style={{ width: pct + "%" }} />
        </div>
      </div>
    </React.Fragment>
  );
}

function StepRail({ step }) {
  const s1 = step >= 1 ? (step > 1 ? "done" : "active") : "";
  const s2 = step >= 2 ? (step > 2 ? "done" : "active") : "";
  const s3 = step >= 3 ? "active" : "";
  return (
    <div className="steps">
      <div className={`step ${s1}`}>
        <div className="step-num">{step > 1 ? <Icon name="check-bold" size={12}/> : "1"}</div>
        <div className="step-label">Details</div>
      </div>
      <div className={`step-line ${step > 1 ? "done" : ""}`} />
      <div className={`step ${s2}`}>
        <div className="step-num">{step > 2 ? <Icon name="check-bold" size={12}/> : "2"}</div>
        <div className="step-label">Pay</div>
      </div>
      <div className={`step-line ${step > 2 ? "done" : ""}`} />
      <div className={`step ${s3}`}>
        <div className="step-num">{step >= 3 ? <Icon name="check-bold" size={12}/> : "3"}</div>
        <div className="step-label">Done</div>
      </div>
    </div>
  );
}

function TrustStrip() {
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

function SupportersFeed() {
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
        {SUPPORTERS.map((s, i) => (
          <div className="feed-row" key={i}>
            <div className={`feed-avatar ${s.a}`}>{s.name[0]}</div>
            <div className="feed-meta">
              <div className="feed-name">
                <span>{s.name}</span>
                <span className="time">· {s.t} ago</span>
              </div>
              {s.msg && <div className="feed-msg th">{s.msg}</div>}
            </div>
            <div className="feed-amount">฿{fmtBaht(s.amount)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FAQList() {
  const [open, setOpen] = useState(0);
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">
          <Icon name="shield" size={14} />
          <span>FAQ <span style={{ color: "var(--ink-mute)", fontWeight: 500 }}>· คำถามที่พบบ่อย</span></span>
        </div>
      </div>
      <div className="faq">
        {FAQS.map((f, i) => (
          <div className={`faq-row ${open === i ? "open" : ""}`} key={i}>
            <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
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

function TrustBand() {
  return (
    <div className="trust-band">
      <div className="lock"><Icon name="lock" size={14} /></div>
      <div className="text">
        <strong>Powered by Tippy</strong> · <span className="th">เข้ารหัส 256-bit · ทำงานผ่าน PromptPay อย่างเป็นทางการ</span>
        <br/>
        100% of your tip reaches the streamer · no fees taken from donors
      </div>
    </div>
  );
}

Object.assign(window, { StreamerHero, StatsStrip, StepRail, TrustStrip, SupportersFeed, FAQList, TrustBand });

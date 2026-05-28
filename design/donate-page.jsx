/* donate-page.jsx — main DonatePage flow component */

const { useState: useStateDP, useEffect: useEffectDP, useMemo: useMemoDP, useRef: useRefDP } = React;

function AmountControl({ amount, setAmount, minAmount, style }) {
  const max = 2000;
  return (
    <React.Fragment>
      <div className="amount-display">
        <span className="currency">฿</span>
        <span className="value num">{fmtBaht(amount)}</span>
        <div className="min">Minimum ฿{minAmount} · <span className="th">ขั้นต่ำ</span></div>
      </div>
      {(style === "chips" || style === "both") && (
        <div className="chips">
          {CHIPS_DEFAULT.map((c) => (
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
      )}
      {(style === "slider" || style === "both") && (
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
              background: `linear-gradient(90deg, var(--accent) 0%, var(--accent) ${
                ((Math.min(amount, max) - minAmount) / (max - minAmount)) * 100
              }%, var(--bg-muted) ${
                ((Math.min(amount, max) - minAmount) / (max - minAmount)) * 100
              }%)`,
            }}
          />
          <div className="slider-marks">
            <span>฿{minAmount}</span>
            <span>฿500</span>
            <span>฿1k</span>
            <span>฿2k+</span>
          </div>
        </div>
      )}
    </React.Fragment>
  );
}

function FormStep({ name, setName, amount, setAmount, message, setMessage, minAmount, amountStyle, onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label className="field-label">
          <span><span className="th">ชื่อของคุณ</span> · Your name</span>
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
          <span><span className="th">จำนวนเงิน</span> · Amount</span>
          <span className="field-hint">฿ Thai Baht</span>
        </label>
        <AmountControl amount={amount} setAmount={setAmount} minAmount={minAmount} style={amountStyle} />
      </div>

      <div className="field">
        <label className="field-label">
          <span><span className="th">ข้อความ</span> · Message <span style={{ color: "var(--ink-mute)", fontWeight: 500 }}>(optional)</span></span>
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

      <button type="submit" className="btn-primary" disabled={!name || amount < minAmount}>
        <Icon name="qr" size={16}/>
        <span>Continue to pay · <span className="th">ดำเนินการต่อ</span></span>
      </button>

      <TrustStrip />
    </form>
  );
}

function fmtTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${m}:${ss}`;
}

function PayStep({ amount, name, currency, qrSeed, onPaid, dark }) {
  const [seconds, setSeconds] = useStateDP(599);
  const [copied, setCopied] = useStateDP(false);
  useEffectDP(() => {
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const copyAmount = () => {
    navigator.clipboard?.writeText(String(amount));
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="qr-stage">
      <div className="qr-amount"><span className="th">ยอดที่ต้องชำระ</span> · Pay this amount</div>
      <div className="qr-amount-value">
        <span className="currency">{currency}</span>
        <span className="num">{fmtBaht(amount)}</span>
      </div>

      <div className="qr-frame">
        <span className="qr-corners-tr" />
        <span className="qr-corners-bl" />
        <FakeQR
          size={220}
          fg={dark ? "#F4F0FF" : "#0E0A1E"}
          bg={dark ? "#FBF8F3" : "#FFFFFF"}
          seed={qrSeed}
        />
      </div>

      <div className="countdown">
        <Icon name="clock" size={12} />
        <span>QR expires in <span className="num">{fmtTime(seconds)}</span></span>
      </div>

      <div className="qr-meta">
        <div className="qr-meta-cell">
          <div className="l">Reference</div>
          <div className="v num">TPY · {String(qrSeed * 137 % 99999).padStart(5, "0")}</div>
        </div>
        <div className="qr-meta-cell">
          <div className="l">Recipient</div>
          <div className="v th">{STREAMER.displayName}</div>
        </div>
      </div>

      <div className="howto">
        <div className="howto-row">
          <div className="n">1</div>
          <div><strong>เปิดแอปธนาคาร</strong> ของคุณ <span style={{ color: "var(--ink-mute)" }}>· Open your banking app</span></div>
        </div>
        <div className="howto-row">
          <div className="n">2</div>
          <div><strong>สแกน QR</strong> และตรวจสอบยอด <span style={{ color: "var(--ink-mute)" }}>· Scan & verify the amount</span></div>
        </div>
        <div className="howto-row">
          <div className="n">3</div>
          <div><strong>กดยืนยัน</strong> ระบบตรวจสอบอัตโนมัติ <span style={{ color: "var(--ink-mute)" }}>· Confirm — auto-verified in 3–8s</span></div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14, width: "100%" }}>
        <button type="button" className="btn-secondary" onClick={copyAmount} style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="copy" size={13} /> {copied ? "Copied!" : "Copy amount"}
        </button>
        <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="download" size={13} /> Save QR
        </button>
      </div>

      <button type="button" className="btn-primary" onClick={onPaid} style={{ marginTop: 12 }}>
        <Icon name="check" size={16}/>
        <span>I've paid · <span className="th">ฉันชำระแล้ว</span></span>
      </button>

      <TrustStrip />
    </div>
  );
}

function DoneStep({ name, amount, currency }) {
  const ref = `TPY${Math.floor(Math.random() * 9000000 + 1000000)}`;
  return (
    <div className="done-stage">
      <div className="done-orb">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <h2 className="done-title">Thank you{name ? `, ${name}` : ""}!</h2>
      <p className="done-sub"><span className="th">ส่งกำลังใจถึงสตรีมแล้ว</span> · Your tip is on the stream</p>

      <div className="receipt">
        <div className="row"><span className="l">Recipient</span><span className="v th">{STREAMER.displayName}</span></div>
        <div className="row"><span className="l">From</span><span className="v">{name || "Anonymous"}</span></div>
        <div className="row"><span className="l">Method</span><span className="v" style={{ display:"inline-flex", alignItems:"center", gap:6 }}><Icon name="promptpay" size={14}/> PromptPay</span></div>
        <div className="row"><span className="l">Reference</span><span className="v num">{ref}</span></div>
        <div className="row total"><span className="l" style={{ color: "var(--ink)", fontWeight: 600 }}>Total</span><span className="v num">{currency}{fmtBaht(amount)}</span></div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="share" size={13} /> Share
        </button>
        <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: "center" }}>
          <Icon name="download" size={13} /> Receipt
        </button>
      </div>
      <button type="button" className="btn-primary" style={{ marginTop: 10 }}>
        <Icon name="heart" size={15}/> Tip again
      </button>
    </div>
  );
}

function DonatePage({ layout, tweaks, setTweak }) {
  const minAmount = 20;
  const currency = "฿";
  const [name, setName] = useStateDP("");
  const [amount, setAmount] = useStateDP(50);
  const [message, setMessage] = useStateDP("");

  const step = tweaks.step || 1;
  const setStep = (s) => setTweak("step", s);

  // mirror name for the done screen if user jumps to step 3 via tweaks
  const displayedName = name || (step >= 2 ? "Friend" : "");

  const formProps = {
    name, setName, amount, setAmount, message, setMessage,
    minAmount, amountStyle: tweaks.amountStyle,
    onSubmit: (e) => { e.preventDefault(); setStep(2); },
  };

  const isMobile = layout === "mobile";
  const wrapperClass = isMobile ? "dp dp-mobile" : "dp dp-desktop";

  const formPanel = (
    <div className="card">
      <StepRail step={step} />
      {step === 1 && <FormStep {...formProps} />}
      {step === 2 && (
        <PayStep
          amount={amount}
          name={name}
          currency={currency}
          qrSeed={amount + 3}
          dark={tweaks.dark}
          onPaid={() => setStep(3)}
        />
      )}
      {step === 3 && <DoneStep name={displayedName} amount={amount} currency={currency} />}
    </div>
  );

  if (isMobile) {
    return (
      <div className={wrapperClass}>
        <StreamerHero />
        <StatsStrip />
        <div style={{ height: 6 }} />
        {formPanel}
        <div style={{ height: 18 }} />
        {tweaks.showFeed && <div style={{ margin: "0 16px" }}><SupportersFeed /></div>}
        {tweaks.showFeed && <div style={{ height: 14 }} />}
        {tweaks.showFaq && <div style={{ margin: "0 16px" }}><FAQList /></div>}
        <TrustBand />
      </div>
    );
  }

  // desktop
  return (
    <div className={wrapperClass}>
      <div className="left-col">
        <StreamerHero />
        <StatsStrip />
        {tweaks.showFeed && <SupportersFeed />}
        {tweaks.showFaq && <FAQList />}
      </div>
      <div className="right-col">
        {formPanel}
        <TrustBand />
      </div>
    </div>
  );
}

Object.assign(window, { DonatePage, FormStep, PayStep, DoneStep, AmountControl });

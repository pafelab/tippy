// KBank "K Payment Gateway" — Thai QR Payment client (SANDBOX proof-of-concept).
//
// Flow:  OAuth2 token  ->  request QR  ->  inquiry (poll status).
// Endpoints/fields follow KBank's documented QR Payment sandbox. The exact
// toggle headers (env-id, x-test-mode) and base URLs differ between the
// dedicated sandbox host and the "test-mode on prod" host, so they're all
// env-driven — flip them to match your apiportal app without editing code.
//
// This module is intentionally standalone: it is NOT wired into the donation
// flow. See src/app/api/kbank/qr/route.ts for the test surface.

import { randomUUID } from "crypto";

interface KbankConfig {
  oauthBaseUrl: string;
  apiBaseUrl: string;
  consumerKey: string;
  consumerSecret: string;
  partnerId: string;
  partnerSecret: string;
  merchantId: string;
  terminalId: string;
  envId: string; // sent as the "env-id" header; "" => header omitted
  testMode: boolean; // sends "x-test-mode: true" when true
}

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name} (KBank QR sandbox)`);
  return v;
}

function loadConfig(): KbankConfig {
  return {
    oauthBaseUrl: requireEnv("KBANK_OAUTH_BASE_URL"),
    apiBaseUrl: requireEnv("KBANK_API_BASE_URL"),
    consumerKey: requireEnv("KBANK_CONSUMER_KEY"),
    consumerSecret: requireEnv("KBANK_CONSUMER_SECRET"),
    partnerId: requireEnv("KBANK_PARTNER_ID"),
    partnerSecret: requireEnv("KBANK_PARTNER_SECRET"),
    merchantId: requireEnv("KBANK_MERCHANT_ID"),
    terminalId: requireEnv("KBANK_TERMINAL_ID"),
    envId: process.env.KBANK_ENV_ID ?? "",
    testMode: process.env.KBANK_TEST_MODE === "true",
  };
}

// --- OAuth2 token cache (process-local, never persisted) ---
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(cfg: KbankConfig): Promise<string> {
  const now = Date.now();
  if (cachedToken && now < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const basic = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString("base64");
  const res = await fetch(`${cfg.oauthBaseUrl}/v2/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const body = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!res.ok || !body.access_token) {
    throw new Error(
      `KBank OAuth failed (${res.status}): ${body.error_description ?? body.error ?? JSON.stringify(body)}`,
    );
  }

  // Refresh ~60s before the server-stated expiry.
  const ttlMs = ((body.expires_in ?? 3600) - 60) * 1000;
  cachedToken = { value: body.access_token, expiresAt: now + Math.max(ttlMs, 0) };
  return body.access_token;
}

// ISO-8601 with an explicit +07:00 offset (Asia/Bangkok). KBank examples use
// the offset form rather than the trailing "Z".
function requestDt(): string {
  const d = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return d.toISOString().replace("Z", "+07:00");
}

function commonHeaders(cfg: KbankConfig, token: string): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  if (cfg.testMode) headers["x-test-mode"] = "true";
  if (cfg.envId) headers["env-id"] = cfg.envId;
  return headers;
}

export interface QrResult {
  ok: boolean;
  partnerTxnUid: string;
  qrCode?: string; // EMVCo payload string, ready to render as a QR image
  statusCode?: string;
  errorCode?: string;
  errorDesc?: string;
  raw: unknown;
}

// Creates a dynamic Thai QR (qrType "3" = QR PromptPay) for `amount` THB.
export async function requestThaiQr(params: {
  amount: number;
  reference1?: string;
  reference2?: string;
}): Promise<QrResult> {
  const cfg = loadConfig();
  const token = await getAccessToken(cfg);
  const partnerTxnUid = randomUUID();

  const payload = {
    partnerTxnUid,
    partnerId: cfg.partnerId,
    partnerSecret: cfg.partnerSecret,
    requestDt: requestDt(),
    merchantId: cfg.merchantId,
    terminalId: cfg.terminalId,
    qrType: "3",
    txnAmount: params.amount.toFixed(2),
    txnCurrencyCode: "THB",
    reference1: params.reference1 ?? "TIPPY",
    reference2: params.reference2 ?? "",
    reference3: "",
    reference4: "",
    metadata: "",
  };

  const res = await fetch(`${cfg.apiBaseUrl}/v1/qrpayment/request`, {
    method: "POST",
    headers: commonHeaders(cfg, token),
    body: JSON.stringify(payload),
  });

  const body = (await res.json().catch(() => ({}))) as {
    statusCode?: string;
    errorCode?: string;
    errorDesc?: string;
    qrCode?: string;
  };

  const ok = res.ok && body.statusCode === "00" && Boolean(body.qrCode);
  if (!ok) {
    // Surface the full response so a wrong header/field is obvious in dev.
    console.error("[kbank] requestThaiQr non-OK response:", JSON.stringify(body));
  }

  return {
    ok,
    partnerTxnUid,
    qrCode: body.qrCode,
    statusCode: body.statusCode,
    errorCode: body.errorCode,
    errorDesc: body.errorDesc,
    raw: body,
  };
}

export interface InquiryResult {
  ok: boolean;
  txnStatus?: string; // e.g. "PAID" | "UNPAID" | "EXPIRED"
  statusCode?: string;
  errorCode?: string;
  errorDesc?: string;
  raw: unknown;
}

// Polls the status of a previously created QR by its original partnerTxnUid.
export async function inquireThaiQr(origPartnerTxnUid: string): Promise<InquiryResult> {
  const cfg = loadConfig();
  const token = await getAccessToken(cfg);

  const payload = {
    partnerTxnUid: randomUUID(),
    partnerId: cfg.partnerId,
    partnerSecret: cfg.partnerSecret,
    requestDt: requestDt(),
    merchantId: cfg.merchantId,
    terminalId: cfg.terminalId,
    origPartnerTxnUid,
  };

  const res = await fetch(`${cfg.apiBaseUrl}/v1/qrpayment/inquiry`, {
    method: "POST",
    headers: commonHeaders(cfg, token),
    body: JSON.stringify(payload),
  });

  const body = (await res.json().catch(() => ({}))) as {
    statusCode?: string;
    errorCode?: string;
    errorDesc?: string;
    txnStatus?: string;
  };

  const ok = res.ok && body.statusCode === "00";
  if (!ok) {
    console.error("[kbank] inquireThaiQr non-OK response:", JSON.stringify(body));
  }

  return {
    ok,
    txnStatus: body.txnStatus,
    statusCode: body.statusCode,
    errorCode: body.errorCode,
    errorDesc: body.errorDesc,
    raw: body,
  };
}

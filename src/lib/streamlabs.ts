// Streamlabs OAuth2 + donations API.
// Connecting a streamer: redirect to getAuthorizeUrl() -> callback -> exchangeCode().
// Firing an alert: sendDonation() POSTs to /donations, which logs the donation in
// Streamlabs AND triggers the on-stream alert. Tokens are refreshed on 401.

const BASE = "https://streamlabs.com/api/v2.0";
const SCOPE = "donations.create";

export interface StreamlabsTokens {
  accessToken: string;
  refreshToken: string;
}

function clientConfig() {
  const clientId = process.env.STREAMLABS_CLIENT_ID;
  const clientSecret = process.env.STREAMLABS_CLIENT_SECRET;
  const redirectUri = process.env.STREAMLABS_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Streamlabs OAuth env vars are not configured");
  }
  return { clientId, clientSecret, redirectUri };
}

export function streamlabsConfigured(): boolean {
  return Boolean(
    process.env.STREAMLABS_CLIENT_ID &&
      process.env.STREAMLABS_CLIENT_SECRET &&
      process.env.STREAMLABS_REDIRECT_URI,
  );
}

export function getAuthorizeUrl(state: string): string {
  const { clientId, redirectUri } = clientConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPE,
    state,
  });
  return `${BASE}/authorize?${params.toString()}`;
}

async function requestTokens(extra: Record<string, string>): Promise<StreamlabsTokens> {
  const { clientId, clientSecret, redirectUri } = clientConfig();
  const res = await fetch(`${BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      ...extra,
    }),
  });
  if (!res.ok) {
    throw new Error(`Streamlabs token request failed (${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as { access_token: string; refresh_token: string };
  return { accessToken: json.access_token, refreshToken: json.refresh_token };
}

export function exchangeCode(code: string): Promise<StreamlabsTokens> {
  return requestTokens({ grant_type: "authorization_code", code });
}

export interface StreamlabsUser {
  id: string;
  displayName: string;
}

// Identifies the streamer behind an access token. Used by "Login with Streamlabs"
// to find-or-create the matching Tippy account. The /user response nests one
// object per linked platform; we key off the stable streamlabs.id.
export async function getStreamlabsUser(accessToken: string): Promise<StreamlabsUser> {
  const res = await fetch(`${BASE}/user`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`Streamlabs user request failed (${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as {
    streamlabs?: { id?: number | string; display_name?: string };
    twitch?: { display_name?: string; name?: string };
    youtube?: { title?: string };
  };
  const id = json.streamlabs?.id;
  if (id === undefined || id === null) {
    throw new Error("Streamlabs user response did not include an id");
  }
  const displayName =
    json.streamlabs?.display_name ||
    json.twitch?.display_name ||
    json.twitch?.name ||
    json.youtube?.title ||
    `streamer_${id}`;
  return { id: String(id), displayName };
}

export function refreshTokens(refreshToken: string): Promise<StreamlabsTokens> {
  return requestTokens({ grant_type: "refresh_token", refresh_token: refreshToken });
}

export interface SendDonationResult {
  ok: boolean;
  // Present when tokens were refreshed during the call; caller should persist them.
  newTokens?: StreamlabsTokens;
  error?: string;
}

async function postDonation(
  accessToken: string,
  fields: { name: string; identifier: string; amount: number; currency: string; message: string },
): Promise<Response> {
  // v2.0 authenticates via the Authorization header; passing access_token in the
  // body silently redirects to a login page (HTTP 200 HTML), so the alert never fires.
  return fetch(`${BASE}/donations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Bearer ${accessToken}`,
    },
    body: new URLSearchParams({
      name: fields.name,
      identifier: fields.identifier,
      amount: String(fields.amount),
      currency: fields.currency,
      message: fields.message,
    }),
  });
}

export async function sendDonation(params: {
  tokens: StreamlabsTokens;
  donorName: string;
  amount: number;
  currency?: string;
  message?: string;
  identifier?: string;
}): Promise<SendDonationResult> {
  // Streamlabs requires name 2-25 chars and message <= 255 chars.
  const trimmed = (params.donorName || "Anonymous").slice(0, 25).trim() || "Anon";
  const name = trimmed.length < 2 ? trimmed.padEnd(2, "_") : trimmed;
  const fields = {
    name,
    identifier: params.identifier ?? `tippy-${name}`,
    amount: params.amount,
    currency: params.currency ?? "THB",
    message: (params.message ?? "").slice(0, 255),
  };

  let res = await postDonation(params.tokens.accessToken, fields);
  let newTokens: StreamlabsTokens | undefined;

  if (res.status === 401) {
    try {
      newTokens = await refreshTokens(params.tokens.refreshToken);
      res = await postDonation(newTokens.accessToken, fields);
    } catch (err) {
      return { ok: false, error: `Token refresh failed: ${String(err)}` };
    }
  }

  if (!res.ok) {
    return { ok: false, newTokens, error: `Streamlabs donation failed (${res.status}): ${await res.text()}` };
  }
  return { ok: true, newTokens };
}

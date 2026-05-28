// SlipOK slip-verification client.
// Docs: https://slipok.com  — POST https://api.slipok.com/api/line/apikey/{branchId}
// We forward the uploaded slip image; SlipOK decodes the embedded QR and verifies
// the transfer against the bank, returning transRef / amount / receiver.

export interface SlipVerifyResult {
  ok: boolean;
  transRef?: string;
  amount?: number;
  receiverName?: string;
  receiverAccount?: string;
  errorCode?: number;
  errorMessage?: string;
  raw?: unknown;
}

interface SlipOkData {
  transRef?: string;
  amount?: number;
  receiver?: {
    displayName?: string;
    name?: string;
    account?: { value?: string };
  };
}

export async function verifySlip(params: {
  branchId: string;
  apiKey: string;
  image: Blob;
}): Promise<SlipVerifyResult> {
  const { branchId, apiKey, image } = params;

  const form = new FormData();
  form.append("files", image, "slip.jpg");
  form.append("log", "true");

  let res: Response;
  try {
    res = await fetch(`https://api.slipok.com/api/line/apikey/${branchId}`, {
      method: "POST",
      headers: { "x-authorization": apiKey },
      body: form,
    });
  } catch (err) {
    return { ok: false, errorMessage: `Network error contacting SlipOK: ${String(err)}` };
  }

  let body: { success?: boolean; code?: number; message?: string; data?: SlipOkData };
  try {
    body = await res.json();
  } catch {
    return { ok: false, errorCode: res.status, errorMessage: "Invalid response from SlipOK" };
  }

  if (!body.success || !body.data) {
    return {
      ok: false,
      errorCode: body.code,
      errorMessage: body.message ?? `SlipOK returned status ${res.status}`,
      raw: body,
    };
  }

  const d = body.data;
  return {
    ok: true,
    transRef: d.transRef,
    amount: typeof d.amount === "number" ? d.amount : undefined,
    receiverName: d.receiver?.displayName ?? d.receiver?.name,
    receiverAccount: d.receiver?.account?.value,
    raw: body,
  };
}

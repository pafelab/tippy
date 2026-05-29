import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { requestThaiQr, inquireThaiQr } from "@/lib/kbank";

// SANDBOX proof-of-concept surface for KBank Thai QR Payment.
// Not part of the donation flow — just lets you exercise the client by hand.
//
//   POST /api/kbank/qr        body: { "amount": 100 }
//     -> { partnerTxnUid, qrCode, qrDataUrl }
//   GET  /api/kbank/qr?txnUid=<partnerTxnUid>
//     -> { txnStatus, raw }
//
// Note: KBank sandbox doesn't move real money. To flip a txn to PAID, use the
// payment simulator in your apiportal account, then re-run the GET inquiry.

export const runtime = "nodejs";

export async function POST(req: Request) {
  const json = (await req.json().catch(() => ({}))) as { amount?: unknown };
  const amount = Number(json.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "amount must be a positive number" }, { status: 400 });
  }

  let result;
  try {
    result = await requestThaiQr({ amount });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }

  if (!result.ok) {
    return NextResponse.json(
      { error: result.errorDesc ?? "KBank rejected the QR request", statusCode: result.statusCode, raw: result.raw },
      { status: 502 },
    );
  }

  const qrDataUrl = await QRCode.toDataURL(result.qrCode!, { margin: 1, width: 320 });

  return NextResponse.json({
    partnerTxnUid: result.partnerTxnUid,
    qrCode: result.qrCode,
    qrDataUrl,
  });
}

export async function GET(req: Request) {
  const txnUid = new URL(req.url).searchParams.get("txnUid");
  if (!txnUid) {
    return NextResponse.json({ error: "txnUid query param is required" }, { status: 400 });
  }

  let result;
  try {
    result = await inquireThaiQr(txnUid);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }

  if (!result.ok) {
    return NextResponse.json(
      { error: result.errorDesc ?? "KBank inquiry failed", statusCode: result.statusCode, raw: result.raw },
      { status: 502 },
    );
  }

  return NextResponse.json({ txnStatus: result.txnStatus, raw: result.raw });
}

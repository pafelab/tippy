import generatePayload from "promptpay-qr";
import QRCode from "qrcode";

// Builds the EMVCo PromptPay payload for a given target + amount.
// `target` is a Thai mobile number (0xxxxxxxxx) or a 13-digit national ID.
export function buildPromptPayPayload(target: string, amount: number): string {
  const cleaned = target.replace(/[^0-9]/g, "");
  return generatePayload(cleaned, { amount });
}

// Returns a data: URL (PNG) of the PromptPay QR, ready to drop into an <img>.
export async function promptPayQrDataUrl(target: string, amount: number): Promise<string> {
  const payload = buildPromptPayPayload(target, amount);
  return QRCode.toDataURL(payload, { margin: 1, width: 320 });
}

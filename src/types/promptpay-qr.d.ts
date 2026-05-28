declare module "promptpay-qr" {
  interface Options {
    amount?: number;
  }
  // Returns the EMVCo QR payload string for a PromptPay target.
  export default function generatePayload(target: string, options?: Options): string;
}

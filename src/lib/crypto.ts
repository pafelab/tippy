import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

// Derive a stable 32-byte key from APP_ENCRYPTION_KEY (any length string).
function getKey(): Buffer {
  const secret = process.env.APP_ENCRYPTION_KEY;
  if (!secret) {
    throw new Error("APP_ENCRYPTION_KEY is not set");
  }
  return createHash("sha256").update(secret).digest();
}

const ALGO = "aes-256-gcm";

// Encrypts a string and returns "iv.tag.ciphertext", all base64.
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGO, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("base64"), tag.toString("base64"), ciphertext.toString("base64")].join(".");
}

export function decrypt(payload: string): string {
  const [ivB64, tagB64, dataB64] = payload.split(".");
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error("Malformed encrypted payload");
  }
  const decipher = createDecipheriv(ALGO, getKey(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

// Convenience for optional/nullable secret fields.
export function encryptOrNull(plain: string | null | undefined): string | null {
  return plain ? encrypt(plain) : null;
}

export function decryptOrNull(payload: string | null | undefined): string | null {
  return payload ? decrypt(payload) : null;
}

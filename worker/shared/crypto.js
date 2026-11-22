import { toHex, constantTimeEqualBytes } from "./utils.js";

export function generateTokenHex(byteLen = 32) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return toHex(buf);
}

export async function sha256Bytes(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

export async function sha256Hex(text) {
  return toHex(await sha256Bytes(String(text ?? "")));
}

export async function constantTimeEqualText(a, b) {
  const [ha, hb] = await Promise.all([sha256Bytes(String(a ?? "")), sha256Bytes(String(b ?? ""))]);
  return constantTimeEqualBytes(ha, hb);
}

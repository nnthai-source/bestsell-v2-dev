import { trimMax } from "./utils.js";
import { errorResponse } from "../security/headers.js";

export const MAX_BODY_BYTES = 65536;

export function requestClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp) return trimMax(cfIp, 64);
  const xff = request.headers.get("X-Forwarded-For");
  if (xff) return trimMax(xff.split(",")[0], 64);
  return "127.0.0.1";
}

export function requestUserAgent(request) {
  return trimMax(request.headers.get("User-Agent") || "Unknown-Client", 200);
}

export async function readJsonBody(request, maxBytes = MAX_BODY_BYTES) {
  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { error: errorResponse(413, "PAYLOAD_TOO_LARGE", "Dữ liệu gửi lên vượt quá giới hạn cho phép.") };
  }
  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return { error: errorResponse(400, "INVALID_JSON", "Không thể đọc dữ liệu JSON.") };
  }
  if (new TextEncoder().encode(raw).length > maxBytes) {
    return { error: errorResponse(413, "PAYLOAD_TOO_LARGE", "Dữ liệu gửi lên vượt quá giới hạn cho phép.") };
  }
  if (!raw.trim()) {
    return { error: errorResponse(400, "EMPTY_BODY", "Thiếu dữ liệu JSON.") };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { error: errorResponse(400, "INVALID_JSON", "Dữ liệu JSON phải là đối tượng hợp lệ.") };
    }
    return { body: parsed };
  } catch {
    return { error: errorResponse(400, "INVALID_JSON", "Dữ liệu JSON không hợp lệ.") };
  }
}

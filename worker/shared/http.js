import { trimMax } from "./utils.js";
import { errorResponse } from "../security/headers.js";

export const MAX_BODY_BYTES = 65536;

export const UNKNOWN_CLIENT_IP = "unknown";

function parseIpv4Bytes(input) {
  const parts = input.split(".");
  if (parts.length !== 4) return null;
  const bytes = [];
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    bytes.push(n);
  }
  return bytes;
}

function normalizeIpv6(input) {
  let s = input.toLowerCase();
  const zoneIdx = s.indexOf("%");
  if (zoneIdx !== -1) {
    const zone = s.slice(zoneIdx + 1);
    if (!zone || !/^[a-z0-9._-]+$/i.test(zone)) return null;
    s = s.slice(0, zoneIdx);
  }
  if (!s.includes(":")) return null;

  const lastColon = s.lastIndexOf(":");
  const tail = s.slice(lastColon + 1);
  if (tail.includes(".")) {
    const v4 = parseIpv4Bytes(tail);
    if (!v4) return null;
    const hi = ((v4[0] << 8) | v4[1]).toString(16);
    const lo = ((v4[2] << 8) | v4[3]).toString(16);
    s = s.slice(0, lastColon + 1) + hi + ":" + lo;
  }

  const dblParts = s.split("::");
  if (dblParts.length > 2) return null;

  const parseGroups = (seg) => {
    if (!seg) return [];
    const items = seg.split(":");
    const out = [];
    for (const item of items) {
      if (!/^[0-9a-f]{1,4}$/.test(item)) return null;
      out.push(parseInt(item, 16));
    }
    return out;
  };

  let groups;
  if (dblParts.length === 2) {
    const left = parseGroups(dblParts[0]);
    const right = parseGroups(dblParts[1]);
    if (!left || !right) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...new Array(missing).fill(0), ...right];
  } else {
    groups = parseGroups(dblParts[0]);
    if (!groups || groups.length !== 8) return null;
  }

  // Canonicalize IPv4-mapped IPv6 (::ffff:0:0/96) to IPv4 so both forms share one bucket
  if (
    groups[0] === 0 && groups[1] === 0 && groups[2] === 0 &&
    groups[3] === 0 && groups[4] === 0 && groups[5] === 0xffff
  ) {
    return `${(groups[6] >> 8) & 0xff}.${groups[6] & 0xff}.${(groups[7] >> 8) & 0xff}.${groups[7] & 0xff}`;
  }

  // RFC 5952: compress longest contiguous run of >= 2 zero groups (leftmost tie-break)
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < 8; i++) {
    if (groups[i] === 0) {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  const hex = groups.map((g) => g.toString(16));
  if (bestLen < 2) return hex.join(":");
  const leftStr = hex.slice(0, bestStart).join(":");
  const rightStr = hex.slice(bestStart + bestLen).join(":");
  return `${leftStr}::${rightStr}`;
}

export function normalizeClientIp(raw) {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s || s.length > 64 || /[\s,\/\\]/.test(s)) return null;

  // Bracketed IPv6 with optional port: [2001:db8::1]:443
  if (s.startsWith("[")) {
    const m = /^\[([^\]]+)\](?::(\d{1,5}))?$/.exec(s);
    if (!m) return null;
    if (m[2] !== undefined) {
      const port = Number(m[2]);
      if (!Number.isInteger(port) || port < 0 || port > 65535) return null;
    }
    return normalizeIpv6(m[1]);
  }

  // IPv4 with optional single :port (e.g. 203.0.113.10:54321)
  if (s.includes(".") && s.includes(":")) {
    const firstColon = s.indexOf(":");
    if (firstColon === s.lastIndexOf(":")) {
      const host = s.slice(0, firstColon);
      const portStr = s.slice(firstColon + 1);
      if (!/^\d{1,5}$/.test(portStr)) return null;
      const port = Number(portStr);
      if (!Number.isInteger(port) || port < 0 || port > 65535) return null;
      const v4 = parseIpv4Bytes(host);
      return v4 ? v4.join(".") : null;
    }
    return normalizeIpv6(s);
  }

  if (s.includes(":")) return normalizeIpv6(s);

  const v4 = parseIpv4Bytes(s);
  return v4 ? v4.join(".") : null;
}

function hasTrustedCloudflareEdgeContext(request) {
  const cf = request?.cf;
  if (!cf || typeof cf !== "object") return false;
  return typeof cf.colo === "string" && /^[A-Z]{3}$/.test(cf.colo.trim());
}

export function requestClientIp(request, env = null) {
  // 1. Non-serializable local/test harness override (never configurable via HTTP headers or env strings)
  if (typeof env?.__LOCAL_TEST_CLIENT_IP_RESOLVER === "function") {
    try {
      const resolved = normalizeClientIp(env.__LOCAL_TEST_CLIENT_IP_RESOLVER(request));
      if (resolved) return resolved;
    } catch {}
  }

  // 2. Explicit opt-in Cloudflare Edge trust (default OFF) + Cloudflare runtime-populated request.cf context.
  // Client-controlled headers (X-Forwarded-For, X-Real-IP, True-Client-IP, Forwarded) are NEVER trusted.
  // Even if TRUST_CF_CONNECTING_IP="1" is set, requests without Cloudflare runtime edge metadata (request.cf.colo)
  // are NOT treated as trusted proxy traffic and fall back safely to UNKNOWN_CLIENT_IP.
  const trustCfHeader = String(env?.TRUST_CF_CONNECTING_IP ?? "0").trim() === "1";
  if (trustCfHeader && hasTrustedCloudflareEdgeContext(request)) {
    const cfIp = normalizeClientIp(request.headers.get("CF-Connecting-IP"));
    if (cfIp) return cfIp;
  }

  return UNKNOWN_CLIENT_IP;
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

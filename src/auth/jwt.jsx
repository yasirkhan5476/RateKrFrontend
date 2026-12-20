export function parseJwt(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isJwtExpired(token, skewSeconds = 10) {
  const payload = parseJwt(token);
  if (!payload) return true; // malformed token = treat as invalid/expired
  if (typeof payload.exp !== "number") return false; // allow tokens without exp claim
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds + skewSeconds;
}

export function getJwtRemainingMs(token) {
  const payload = parseJwt(token);
  if (!payload || typeof payload.exp !== "number") return null;
  return Math.max(0, payload.exp * 1000 - Date.now());
}
export const TOKEN_KEY = "marketplace_token";
export const USER_KEY = "marketplace_user";

export function setToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export function setUser(user) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {}
  }
}

export function getUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(USER_KEY);
  }
}

// Decode a JWT and return the payload object (or null on error)
export function decodeToken(token) {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // base64url -> base64
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    // pad base64
    const pad = b64.length % 4;
    const padded = pad ? b64 + "====".slice(0, 4 - pad) : b64;
    let json = null;
    if (typeof window !== "undefined" && typeof atob === "function") {
      json = atob(padded);
    } else if (typeof Buffer !== "undefined") {
      json = Buffer.from(padded, "base64").toString("utf8");
    }
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

// Return expiration time in seconds since epoch, or null
export function getTokenExpiration(token) {
  const payload = decodeToken(token);
  if (!payload) return null;
  // typical JWT uses 'exp' claim (seconds since epoch)
  return payload.exp || null;
}

export function isTokenExpired(token) {
  const exp = getTokenExpiration(token);
  if (!exp) return true;
  const now = Math.floor(Date.now() / 1000);
  return now >= exp;
}

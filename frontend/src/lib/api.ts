function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  }
  /* Browser: same-origin proxy (next.config rewrites) — aman untuk HP/tablet di LAN. */
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/v1`;
  }
  return "http://127.0.0.1:8000/api/v1";
}

const TOKEN_KEY = "bbf_token";

function readTokenFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
    );
  } catch {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }
}

export function getToken(): string | null {
  return readTokenFromStorage();
}

export function setToken(token: string) {
  if (!token) {
    throw new Error("Respons login tidak berisi token.");
  }
  let stored = false;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    stored = localStorage.getItem(TOKEN_KEY) === token;
  } catch {
    /* localStorage kadang diblokir di mobile / HTTP */
  }
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    stored = stored || sessionStorage.getItem(TOKEN_KEY) === token;
  } catch {
    /* ignore */
  }
  if (!stored) {
    throw new Error(
      "Token tidak bisa disimpan (penyimpanan browser diblokir). Nonaktifkan mode penyamaran atau izinkan cookie/situs."
    );
  }
}

const JUST_LOGGED_IN_KEY = "bbf_just_logged_in";

/** Setelah redirect, beberapa browser mobile butuh satu tick sebelum localStorage terbaca. */
export function markJustLoggedIn() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(JUST_LOGGED_IN_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function consumeJustLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (sessionStorage.getItem(JUST_LOGGED_IN_KEY) !== "1") return false;
    sessionStorage.removeItem(JUST_LOGGED_IN_KEY);
    return true;
  } catch {
    return false;
  }
}

export function isAuthedClient(): boolean {
  if (getToken()) return true;
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(JUST_LOGGED_IN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Navigasi penuh lebih stabil di browser mobile setelah login. */
export function navigateToSessionsAfterAuth() {
  markJustLoggedIn();
  window.location.assign("/sessions");
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

const SESSION_KEYS = [
  "bbf_bot_code",
  "bbf_ticket_id",
  "bbf_group_code",
  "bbf_food_order_id",
] as const;

/** Hapus token dan state alur pemesanan di browser. */
export function logout() {
  clearToken();
  if (typeof window === "undefined") return;
  for (const key of SESSION_KEYS) {
    sessionStorage.removeItem(key);
  }
}

export async function api<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getToken();
  if (init.auth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${getApiBase()}${path}`, { ...init, headers });
  } catch {
    throw new Error(
      "Tidak bisa menghubungi server API. Pastikan backend Laravel jalan di laptop (scripts/serve.ps1) dan frontend di-restart setelah ubah env."
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data.message === "string" ? data.message : "Request gagal";
    throw new Error(message);
  }
  return data as T;
}

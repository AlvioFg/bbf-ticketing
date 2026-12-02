const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bbf_token");
}

export function setToken(token: string) {
  localStorage.setItem("bbf_token", token);
}

export function clearToken() {
  localStorage.removeItem("bbf_token");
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

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data.message === "string" ? data.message : "Request gagal";
    throw new Error(message);
  }
  return data as T;
}

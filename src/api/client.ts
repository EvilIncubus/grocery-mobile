import { tr, getLang } from "@/i18n";
import { storage } from "@/lib/storage";

/** The API. Set EXPO_PUBLIC_API_URL to use a local backend, e.g. http://192.168.1.20:8080/api */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://grocery-api-w11v.onrender.com/api").replace(/\/$/, "");

let token: string | null = null;
let onUnauthorized: () => void = () => {};

export const session = {
  async load() {
    token = await storage.get("gs_token");
    return token;
  },
  async set(value: string | null) {
    token = value;
    await storage.set("gs_token", value);
  },
  get token() {
    return token;
  },
  onUnauthorized(fn: () => void) {
    onUnauthorized = fn;
  },
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** the server's own words, before translation */
    readonly original: string = message,
  ) {
    super(message);
  }
}

/** The server's message when an account must confirm its email before logging in. */
export const EMAIL_NOT_CONFIRMED = "Please confirm your email first. We sent you a code.";

export const needsConfirmation = (e: unknown) => e instanceof ApiError && e.status === 403 && e.original === EMAIL_NOT_CONFIRMED;

/** Server messages built around a name or a number. */
const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Only (\d+) of (.+) in stock$/, (m) => `${tr(m[2])}: в наличии только ${m[1]}`],
  [/^Not enough stock for (.+)$/, (m) => `${tr(m[1])}: не хватает на складе`],
  [/^Product "(.+)" is not available$/, (m) => `${tr(m[1])}: сейчас недоступен`],
];

function translate(message: string) {
  if (getLang() !== "ru") return message;
  for (const [pattern, build] of PATTERNS) {
    const m = message.match(pattern);
    if (m) return build(m);
  }
  return tr(message);
}

export async function api<T>(path: string, init: { method?: string; body?: unknown; params?: Record<string, unknown> } = {}): Promise<T> {
  const query = Object.entries(init.params ?? {})
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  const response = await fetch(`${API_URL}${path}${query ? `?${query}` : ""}`, {
    method: init.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  if (response.status === 401 && token) {
    await session.set(null);
    onUnauthorized();
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
    } catch {
      // no JSON body
    }
    throw new ApiError(response.status, translate(message), message);
  }
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Image paths from the API are relative to it. */
export function assetUrl(url?: string | null) {
  if (!url) return undefined;
  return /^https?:/.test(url) ? url : `${API_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export const errorText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

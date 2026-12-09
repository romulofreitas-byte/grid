import { createHmac, timingSafeEqual } from "node:crypto";
import { CRM_ACTIVITY_KIND_LABELS } from "@/lib/crm/activity";
import { CRM_ACTIVITY_KINDS, type CrmActivityKind } from "@/lib/crm/types";

export const GOOGLE_CALENDAR_EVENT_MS = 30 * 60 * 1000;
export const GOOGLE_CALENDAR_CALLBACK_PATH =
  "/api/integrations/google-calendar/callback";
export const GOOGLE_CALENDAR_RETURN_PATH = "/integracoes/google-calendar";

const STATE_TTL_MS = 15 * 60 * 1000;
const GOOGLE_FETCH_MS = 8_000;
const SCOPE = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

export type GoogleCalendarConnectionStatus = "active" | "error" | "revoked";

export type GoogleCalendarConnection = {
  user_id: string;
  email: string;
  status: GoogleCalendarConnectionStatus;
  credentials_ciphertext: string;
  credentials_nonce: string;
  enabled_kinds: CrmActivityKind[];
  created_at: string;
  updated_at: string;
};

export type GoogleCalendarPublic = {
  configured: boolean;
  email: string;
  status: "disconnected" | GoogleCalendarConnectionStatus;
  enabled_kinds: CrmActivityKind[];
};

export type GoogleCalendarEventBody = {
  summary: string;
  description: string;
  start: { dateTime: string };
  end: { dateTime: string };
};

export class GoogleCalendarAuthError extends Error {
  constructor() {
    super("google_calendar_auth");
    this.name = "GoogleCalendarAuthError";
  }
}

export function googleCalendarConfigured(): boolean {
  return Boolean(googleClientId() && googleClientSecret());
}

export function defaultGoogleCalendarKinds(): CrmActivityKind[] {
  return [...CRM_ACTIVITY_KINDS];
}

export function normalizeEnabledKinds(value: unknown): CrmActivityKind[] {
  if (!Array.isArray(value)) return defaultGoogleCalendarKinds();
  const allowed = new Set<string>(CRM_ACTIVITY_KINDS);
  const kinds: CrmActivityKind[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.has(item)) continue;
    const kind = item as CrmActivityKind;
    if (!kinds.includes(kind)) kinds.push(kind);
  }
  return kinds;
}

export function googleCalendarOAuthUrl(redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: googleClientId(),
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "false",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function signGoogleCalendarState(userId: string, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ userId, t: now })).toString("base64url");
  const sig = createHmac("sha256", stateSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function parseGoogleCalendarState(
  state: string,
  now = Date.now(),
): { userId: string } | null {
  const [body, sig] = state.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", stateSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      userId?: string;
      t?: number;
    };
    if (!parsed.userId || typeof parsed.t !== "number") return null;
    if (parsed.t > now + 60_000) return null;
    if (now - parsed.t > STATE_TTL_MS) return null;
    return { userId: parsed.userId };
  } catch {
    return null;
  }
}

export function googleCalendarEventBody(input: {
  kind: CrmActivityKind;
  companyName: string;
  contactName: string;
  body: string;
  dueAt: string;
}): GoogleCalendarEventBody | null {
  const times = googleCalendarEventTimes(input.dueAt);
  if (!times) return null;
  const who =
    input.companyName.trim() || input.contactName.trim() || "Negócio";
  return {
    summary: `${CRM_ACTIVITY_KIND_LABELS[input.kind]}: ${who}`,
    description: input.body.trim(),
    start: { dateTime: times.start },
    end: { dateTime: times.end },
  };
}

export function googleCalendarEventTimes(
  dueAt: string,
): { start: string; end: string } | null {
  const startMs = Date.parse(dueAt);
  if (Number.isNaN(startMs)) return null;
  return {
    start: new Date(startMs).toISOString(),
    end: new Date(startMs + GOOGLE_CALENDAR_EVENT_MS).toISOString(),
  };
}

export function kindSyncsToGoogle(
  enabled: readonly CrmActivityKind[],
  kind: CrmActivityKind,
): boolean {
  return enabled.includes(kind);
}

export async function exchangeGoogleCalendarCode(
  code: string,
  redirectUri: string,
): Promise<{ refreshToken: string; email: string }> {
  const tokenRes = await googleFetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: googleClientId(),
      client_secret: googleClientSecret(),
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const token = await readGoogleBody(tokenRes);
  if (tokenRes.status === 401 || token.error === "invalid_grant") {
    throw new GoogleCalendarAuthError();
  }
  if (
    !tokenRes.ok ||
    typeof token.refresh_token !== "string" ||
    typeof token.access_token !== "string"
  ) {
    throw new Error("google_calendar_code");
  }
  const email = await googleAccountEmail(token.access_token);
  return { refreshToken: token.refresh_token, email };
}

export async function googleCalendarAccessToken(refreshToken: string): Promise<string> {
  const tokenRes = await googleFetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: googleClientId(),
      client_secret: googleClientSecret(),
      grant_type: "refresh_token",
    }),
  });
  const token = await readGoogleBody(tokenRes);
  if (tokenRes.status === 401 || token.error === "invalid_grant") {
    throw new GoogleCalendarAuthError();
  }
  if (!tokenRes.ok || typeof token.access_token !== "string") {
    throw new Error("google_calendar_token");
  }
  return token.access_token;
}

export async function createGoogleCalendarEvent(
  accessToken: string,
  event: GoogleCalendarEventBody,
): Promise<string> {
  const res = await googleFetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events",
    {
      method: "POST",
      headers: jsonHeaders(accessToken),
      body: JSON.stringify(event),
    },
  );
  const body = await readGoogleBody(res);
  assertCalendarOk(res.status, body);
  if (typeof body.id !== "string" || !body.id.trim()) {
    throw new Error("google_calendar_create");
  }
  return body.id;
}

export async function updateGoogleCalendarEvent(
  accessToken: string,
  eventId: string,
  event: GoogleCalendarEventBody,
): Promise<void> {
  const res = await googleFetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: "PATCH",
      headers: jsonHeaders(accessToken),
      body: JSON.stringify(event),
    },
  );
  const body = await readGoogleBody(res);
  if (res.status === 404 || res.status === 410) {
    throw new GoogleCalendarMissingEventError();
  }
  assertCalendarOk(res.status, body);
}

export async function deleteGoogleCalendarEvent(
  accessToken: string,
  eventId: string,
): Promise<void> {
  const res = await googleFetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    { method: "DELETE", headers: { authorization: `Bearer ${accessToken}` } },
  );
  if (res.status === 404 || res.status === 410 || res.status === 204) return;
  const body = await readGoogleBody(res);
  assertCalendarOk(res.status, body);
}

export class GoogleCalendarMissingEventError extends Error {
  constructor() {
    super("google_calendar_missing");
    this.name = "GoogleCalendarMissingEventError";
  }
}

function googleClientId(): string {
  return process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
}

function googleClientSecret(): string {
  return process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
}

function stateSecret(): string {
  return googleClientSecret() || "dev-google-calendar";
}

async function googleAccountEmail(accessToken: string): Promise<string> {
  const res = await googleFetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  const body = await readGoogleBody(res);
  assertCalendarOk(res.status, body);
  return typeof body.email === "string" ? body.email.trim() : "";
}

function jsonHeaders(accessToken: string): Record<string, string> {
  return {
    authorization: `Bearer ${accessToken}`,
    "content-type": "application/json",
  };
}

function assertCalendarOk(status: number, body: Record<string, unknown>): void {
  if (status === 401 || status === 403 || body.error === "invalid_grant") {
    throw new GoogleCalendarAuthError();
  }
  if (status >= 400) throw new Error("google_calendar_http");
}

async function readGoogleBody(res: Response): Promise<Record<string, unknown>> {
  if (res.status === 204) return {};
  try {
    const parsed = (await res.json()) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function googleFetch(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(GOOGLE_FETCH_MS) });
}

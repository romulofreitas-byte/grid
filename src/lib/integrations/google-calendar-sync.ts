import { decryptJson } from "@/lib/integrations/crypto";
import {
  GoogleCalendarAuthError,
  GoogleCalendarMissingEventError,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  googleCalendarAccessToken,
  googleCalendarEventBody,
  kindSyncsToGoogle,
  updateGoogleCalendarEvent,
  type GoogleCalendarConnection,
} from "@/lib/integrations/google-calendar";
import type {
  CrmActivity,
  CrmActivityKind,
  CrmDealCard,
} from "@/lib/crm/types";
import { getRepo } from "@/lib/data";
import type { GridRepo } from "@/lib/data/repo";

type CalendarRepo = Pick<
  GridRepo,
  | "getGoogleCalendarConnection"
  | "setCrmActivityGoogleEventId"
  | "setGoogleCalendarStatus"
>;

export function activityCreatedBySchedule(
  before: CrmDealCard | null,
  after: CrmDealCard,
  kind: CrmActivityKind,
  dueAt: string,
): CrmActivity | null {
  const previous = new Set((before?.open_activities ?? []).map((row) => row.id));
  const created = after.open_activities.filter((row) => !previous.has(row.id));
  const target = Date.parse(dueAt);
  const sameKind = created.filter((row) => row.kind === kind);
  const pool = sameKind.length > 0 ? sameKind : created;
  const first = pool[0];
  if (!first) return null;
  return pool.reduce((best, row) => {
    const bestGap = Math.abs(Date.parse(best.due_at) - target);
    const gap = Math.abs(Date.parse(row.due_at) - target);
    return gap < bestGap ? row : best;
  }, first);
}

export async function syncGoogleCalendarSchedule(input: {
  userId: string;
  before: CrmDealCard | null;
  after: CrmDealCard;
  activityId?: string;
  kind: CrmActivityKind;
  dueAt: string;
  repo?: CalendarRepo;
}): Promise<void> {
  try {
    const activity = input.activityId
      ? (input.after.open_activities.find((row) => row.id === input.activityId) ??
        null)
      : activityCreatedBySchedule(
          input.before,
          input.after,
          input.kind,
          input.dueAt,
        );
    if (!activity) return;
    await pushActivityToGoogleCalendar(
      input.userId,
      input.after,
      activity,
      input.repo,
    );
  } catch (err) {
    console.error("google_calendar_sync", err);
  }
}

export async function syncGoogleCalendarRemoval(
  userId: string,
  eventId: string | null | undefined,
  repo?: CalendarRepo,
): Promise<void> {
  if (!eventId) return;
  const store = repo ?? getRepo();
  try {
    const connection = await activeConnection(store, userId);
    if (!connection) return;
    const accessToken = await googleCalendarAccessToken(
      refreshToken(connection),
    );
    await deleteGoogleCalendarEvent(accessToken, eventId);
  } catch (err) {
    await noteAuthFailure(store, userId, err);
  }
}

export async function pushActivityToGoogleCalendar(
  userId: string,
  deal: CrmDealCard,
  activity: CrmActivity,
  repo?: CalendarRepo,
): Promise<void> {
  const store = repo ?? getRepo();
  try {
    const connection = await activeConnection(store, userId);
    if (!connection) return;
    const eventId = activity.meta.google_event_id?.trim() || null;
    if (!kindSyncsToGoogle(connection.enabled_kinds, activity.kind)) {
      if (!eventId) return;
      const accessToken = await googleCalendarAccessToken(refreshToken(connection));
      await deleteGoogleCalendarEvent(accessToken, eventId);
      await clearEventId(store, userId, deal.id, activity);
      return;
    }
    const event = googleCalendarEventBody({
      kind: activity.kind,
      companyName: deal.company_name,
      contactName: deal.contact_name,
      body: activity.body,
      dueAt: activity.due_at,
    });
    if (!event) return;
    const accessToken = await googleCalendarAccessToken(refreshToken(connection));
    if (eventId) {
      try {
        await updateGoogleCalendarEvent(accessToken, eventId, event);
        return;
      } catch (err) {
        if (!(err instanceof GoogleCalendarMissingEventError)) throw err;
      }
    }
    const created = await createGoogleCalendarEvent(accessToken, event);
    activity.meta = { ...activity.meta, google_event_id: created };
    await store.setCrmActivityGoogleEventId(userId, deal.id, activity.id, created);
  } catch (err) {
    await noteAuthFailure(store, userId, err);
  }
}

async function activeConnection(
  repo: CalendarRepo,
  userId: string,
): Promise<GoogleCalendarConnection | null> {
  const connection = await repo.getGoogleCalendarConnection(userId);
  if (!connection || connection.status !== "active") return null;
  return connection;
}

function refreshToken(connection: GoogleCalendarConnection): string {
  const creds = decryptJson(
    connection.credentials_ciphertext,
    connection.credentials_nonce,
  );
  const token = creds.refresh_token?.trim() ?? "";
  if (!token) throw new GoogleCalendarAuthError();
  return token;
}

async function clearEventId(
  repo: CalendarRepo,
  userId: string,
  dealId: string,
  activity: CrmActivity,
): Promise<void> {
  const meta = { ...activity.meta };
  delete meta.google_event_id;
  activity.meta = meta;
  await repo.setCrmActivityGoogleEventId(userId, dealId, activity.id, null);
}

async function noteAuthFailure(
  repo: CalendarRepo,
  userId: string,
  err: unknown,
): Promise<void> {
  if (err instanceof GoogleCalendarAuthError) {
    await repo.setGoogleCalendarStatus(userId, "error").catch((statusErr) => {
      console.error("google_calendar_status", statusErr);
    });
    return;
  }
  console.error("google_calendar_sync", err);
}

import { afterEach, describe, expect, it, vi } from "vitest";
import { encryptJson } from "@/lib/integrations/crypto";
import type { CrmActivity, CrmDealCard } from "@/lib/crm/types";
import {
  defaultGoogleCalendarKinds,
  type GoogleCalendarConnection,
} from "./google-calendar";
import {
  activityCreatedBySchedule,
  pushActivityToGoogleCalendar,
  syncGoogleCalendarRemoval,
  syncGoogleCalendarSchedule,
} from "./google-calendar-sync";

const sealed = encryptJson({ refresh_token: "refresh-1" });

function connection(
  patch: Partial<GoogleCalendarConnection> = {},
): GoogleCalendarConnection {
  return {
    user_id: "user-1",
    email: "ana@example.com",
    status: "active",
    credentials_ciphertext: sealed.ciphertext,
    credentials_nonce: sealed.nonce,
    enabled_kinds: defaultGoogleCalendarKinds(),
    created_at: "2026-12-09T12:00:00.000Z",
    updated_at: "2026-12-09T12:00:00.000Z",
    ...patch,
  };
}

function activity(patch: Partial<CrmActivity> = {}): CrmActivity {
  return {
    id: "act-1",
    deal_id: "deal-1",
    kind: "reuniao",
    due_at: "2026-12-09T15:00:00.000Z",
    status: "open",
    body: "Trazer o cardápio",
    meta: {},
    created_at: "2026-12-09T12:00:00.000Z",
    ...patch,
  };
}

function deal(rows: CrmActivity[]): CrmDealCard {
  return {
    id: "deal-1",
    company_name: "Padaria Sol",
    contact_name: "Ana",
    open_activities: rows,
  } as CrmDealCard;
}

function repo(row: GoogleCalendarConnection | null = connection()) {
  return {
    getGoogleCalendarConnection: vi.fn(async () => row),
    setCrmActivityGoogleEventId: vi.fn(async () => true),
    setGoogleCalendarStatus: vi.fn(async () => undefined),
  };
}

describe("google calendar sync", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("creates an event and stores the id without calling Google when disconnected", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const idle = repo(null);
    const row = activity();
    await pushActivityToGoogleCalendar("user-1", deal([row]), row, idle);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(idle.setCrmActivityGoogleEventId).not.toHaveBeenCalled();
  });

  it("creates the event for an enabled kind and keeps the CRM if Google fails", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push(`${init?.method ?? "GET"} ${url}`);
        if (String(url).includes("oauth2.googleapis.com/token")) {
          return new Response(JSON.stringify({ access_token: "ya29" }), { status: 200 });
        }
        if (init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as { summary: string; attendees?: unknown };
          expect(body.summary).toBe("Reunião: Padaria Sol");
          expect(body.attendees).toBeUndefined();
          return new Response(JSON.stringify({ id: "evt-1" }), { status: 200 });
        }
        return new Response("no", { status: 500 });
      }),
    );
    const store = repo();
    const row = activity();
    await pushActivityToGoogleCalendar("user-1", deal([row]), row, store);
    expect(row.meta.google_event_id).toBe("evt-1");
    expect(store.setCrmActivityGoogleEventId).toHaveBeenCalledWith(
      "user-1",
      "deal-1",
      "act-1",
      "evt-1",
    );
    expect(calls.some((line) => line.startsWith("POST"))).toBe(true);

    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "backend" }), { status: 500 })),
    );
    const broken = activity();
    await expect(
      pushActivityToGoogleCalendar("user-1", deal([broken]), broken, store),
    ).resolves.toBeUndefined();
    expect(broken.meta.google_event_id).toBeUndefined();
    expect(errorLog).toHaveBeenCalled();
  });

  it("patches a reschedule and drops the event when the kind is off", async () => {
    const methods: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        methods.push(init?.method ?? "GET");
        if (String(url).includes("oauth2.googleapis.com/token")) {
          return new Response(JSON.stringify({ access_token: "ya29" }), { status: 200 });
        }
        if (init?.method === "PATCH") {
          return new Response(JSON.stringify({ id: "evt-1" }), { status: 200 });
        }
        if (init?.method === "POST") {
          return new Response(JSON.stringify({ id: "evt-1" }), { status: 200 });
        }
        if (init?.method === "DELETE") return new Response(null, { status: 204 });
        return new Response("no", { status: 500 });
      }),
    );
    const store = repo();
    const before = deal([activity({ id: "old" })]);
    const created = activity({ id: "new" });
    const after = deal([activity({ id: "old" }), created]);
    expect(activityCreatedBySchedule(before, after, "reuniao", created.due_at)?.id).toBe(
      "new",
    );
    await syncGoogleCalendarSchedule({
      userId: "user-1",
      before,
      after,
      kind: "reuniao",
      dueAt: created.due_at,
      repo: store,
    });
    expect(methods).toContain("POST");

    const moved = activity({ meta: { google_event_id: "evt-1" }, due_at: "2026-12-09T16:00:00.000Z" });
    await syncGoogleCalendarSchedule({
      userId: "user-1",
      before: null,
      after: deal([moved]),
      activityId: moved.id,
      kind: "reuniao",
      dueAt: moved.due_at,
      repo: store,
    });
    expect(methods).toContain("PATCH");

    const quiet = repo(connection({ enabled_kinds: ["ligar"] }));
    const hidden = activity({ meta: { google_event_id: "evt-9" } });
    await pushActivityToGoogleCalendar("user-1", deal([hidden]), hidden, quiet);
    expect(hidden.meta.google_event_id).toBeUndefined();
    expect(quiet.setCrmActivityGoogleEventId).toHaveBeenCalledWith(
      "user-1",
      "deal-1",
      "act-1",
      null,
    );
    expect(methods).toContain("DELETE");
  });

  it("marks the connection when Google rejects the refresh token", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 }),
      ),
    );
    const store = repo();
    await syncGoogleCalendarRemoval("user-1", "evt-1", store);
    expect(store.setGoogleCalendarStatus).toHaveBeenCalledWith("user-1", "error");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GOOGLE_CALENDAR_EVENT_MS,
  defaultGoogleCalendarKinds,
  googleCalendarConfigured,
  googleCalendarEventBody,
  googleCalendarOAuthUrl,
  kindSyncsToGoogle,
  normalizeEnabledKinds,
  parseGoogleCalendarState,
  signGoogleCalendarState,
} from "./google-calendar";
import { CRM_ACTIVITY_KINDS } from "@/lib/crm/types";

describe("google calendar preference and oauth", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("treats every activity kind as on until the person changes it", () => {
    expect(defaultGoogleCalendarKinds()).toEqual([...CRM_ACTIVITY_KINDS]);
    expect(normalizeEnabledKinds(undefined)).toEqual([...CRM_ACTIVITY_KINDS]);
    expect(normalizeEnabledKinds(["reuniao", "ligar", "reuniao", "nope"])).toEqual([
      "reuniao",
      "ligar",
    ]);
    expect(normalizeEnabledKinds([])).toEqual([]);
    expect(kindSyncsToGoogle(["ligar"], "ligar")).toBe(true);
    expect(kindSyncsToGoogle(["ligar"], "nota")).toBe(false);
  });

  it("asks for calendar events without inviting anyone", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    expect(googleCalendarConfigured()).toBe(true);
    const url = new URL(
      googleCalendarOAuthUrl("https://grid.test/api/integrations/google-calendar/callback", "state-1"),
    );
    expect(url.searchParams.get("scope")).toContain("calendar.events");
    expect(url.searchParams.get("scope")).not.toContain("calendar.readonly");
    expect(url.searchParams.get("access_type")).toBe("offline");
    expect(url.searchParams.get("prompt")).toBe("consent");
    expect(url.searchParams.get("include_granted_scopes")).toBe("false");
    const event = googleCalendarEventBody({
      kind: "reuniao",
      companyName: "Padaria Sol",
      contactName: "Ana",
      body: "Trazer o cardápio",
      dueAt: "2026-12-09T15:00:00.000Z",
    });
    expect(event?.summary).toBe("Reunião: Padaria Sol");
    expect(event?.description).toBe("Trazer o cardápio");
    expect(event).not.toHaveProperty("attendees");
    expect(Date.parse(event!.end.dateTime) - Date.parse(event!.start.dateTime)).toBe(
      GOOGLE_CALENDAR_EVENT_MS,
    );
  });

  it("rejects a signed state after fifteen minutes", () => {
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    const now = Date.parse("2026-12-09T12:00:00.000Z");
    const state = signGoogleCalendarState("user-1", now);
    expect(parseGoogleCalendarState(state, now + 60_000)).toEqual({ userId: "user-1" });
    expect(parseGoogleCalendarState(state, now + 16 * 60 * 1000)).toBeNull();
    expect(parseGoogleCalendarState(`${state}x`, now)).toBeNull();
  });
});

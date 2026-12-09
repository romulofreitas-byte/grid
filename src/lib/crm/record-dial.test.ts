import { afterEach, describe, expect, it, vi } from "vitest";
import { recordCrmDialAfterCall } from "./record-dial";
import type { CrmDealCard } from "./types";

function jsonResponse(body: unknown) {
  const text = JSON.stringify(body);
  return {
    ok: true,
    json: async () => body,
    text: async () => text,
  };
}

function deal(overrides: Partial<CrmDealCard> = {}): CrmDealCard {
  return {
    id: "deal-1",
    pipeline_id: "p1",
    stage_id: "s1",
    company_name: "Acme",
    contact_name: "Ana",
    secretaries: [],
    people: [],
    phones: ["(11) 4123-3244"],
    notes: "",
    cnpj: "12345678000199",
    meta: {},
    outcome: "open",
    amount_cents: null,
    position: 0,
    created_at: "2026-09-01T12:00:00.000Z",
    updated_at: "2026-09-01T12:00:00.000Z",
    next_activity: null,
    open_activities: [],
    ...overrides,
  };
}

describe("recordCrmDialAfterCall", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("completes an open ligar activity", async () => {
    const updated = deal({ next_activity: null });
    const event = {
      id: "e1",
      deal_id: "deal-1",
      kind: "ligar" as const,
      body: "",
      meta: {},
      created_at: "2026-09-01T12:00:00.000Z",
      updated_at: "2026-09-01T12:00:00.000Z",
    };
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ deal: updated, event }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await recordCrmDialAfterCall(
      deal({
        next_activity: {
          id: "a1",
          deal_id: "deal-1",
          kind: "ligar",
          due_at: "2026-09-05T18:00:00.000Z",
          status: "open",
          body: "",
          meta: {},
          created_at: "2026-09-01T12:00:00.000Z",
        },
        open_activities: [
          {
            id: "a1",
            deal_id: "deal-1",
            kind: "ligar",
            due_at: "2026-09-05T18:00:00.000Z",
            status: "open",
            body: "",
            meta: {},
            created_at: "2026-09-01T12:00:00.000Z",
          },
        ],
      }),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/crm/deals/deal-1/complete",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ activityId: "a1" }),
      }),
    );
    expect(result.deal).toEqual(updated);
    expect(result.event).toEqual(event);
  });

  it("logs a profile call when there is no ligar activity", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(jsonResponse({ events: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const card = deal({ next_activity: null });
    const result = await recordCrmDialAfterCall(card);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/profile/call",
      expect.objectContaining({ method: "POST" }),
    );
    expect(result.deal).toEqual(card);
    expect(result.event).toBeNull();
    expect(result.events).toEqual([]);
  });

  it("sends the API4COM call id with the history write", async () => {
    const updated = deal({ next_activity: null });
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        deal: updated,
        event: {
          id: "e1",
          deal_id: "deal-1",
          kind: "ligar",
          body: "",
          meta: { call_id: "call-1" },
          created_at: "2026-09-01T12:00:00.000Z",
          updated_at: "2026-09-01T12:00:00.000Z",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await recordCrmDialAfterCall(
      deal({
        open_activities: [
          {
            id: "a1",
            deal_id: "deal-1",
            kind: "ligar",
            due_at: "2026-09-05T18:00:00.000Z",
            status: "open",
            body: "",
            meta: {},
            created_at: "2026-09-01T12:00:00.000Z",
          },
        ],
      }),
      "call-1",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/crm/deals/deal-1/complete",
      expect.objectContaining({
        body: JSON.stringify({ activityId: "a1", callId: "call-1" }),
      }),
    );
  });

  it("sends the dialed number when completing an open ligar", async () => {
    const updated = deal({ next_activity: null });
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        deal: updated,
        event: {
          id: "e1",
          deal_id: "deal-1",
          kind: "ligar",
          body: "",
          meta: { phone: "(11) 4123-3244" },
          created_at: "2026-09-01T12:00:00.000Z",
          updated_at: "2026-09-01T12:00:00.000Z",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await recordCrmDialAfterCall(
      deal({
        open_activities: [
          {
            id: "a1",
            deal_id: "deal-1",
            kind: "ligar",
            due_at: "2026-09-05T18:00:00.000Z",
            status: "open",
            body: "",
            meta: {},
            created_at: "2026-09-01T12:00:00.000Z",
          },
        ],
      }),
      "call-1",
      "(11) 4123-3244",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/crm/deals/deal-1/complete",
      expect.objectContaining({
        body: JSON.stringify({
          activityId: "a1",
          callId: "call-1",
          phone: "(11) 4123-3244",
        }),
      }),
    );
  });

  it("sends the dialed number on the profile call", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(jsonResponse({ events: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await recordCrmDialAfterCall(deal(), undefined, "(11) 4123-3244");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/profile/call",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          cnpj: "12345678000199",
          dealId: "deal-1",
          phone: "(11) 4123-3244",
          outcome: "discagem",
        }),
      }),
    );
  });

  it("skips profile call when there is no CNPJ", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const card = deal({ cnpj: null, next_activity: null });
    const result = await recordCrmDialAfterCall(card);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.deal).toEqual(card);
  });
});

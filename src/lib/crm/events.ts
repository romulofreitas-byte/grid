import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatPhoneDisplay } from "@/lib/crm/dial";
import { NOTE_IMAGE_LIMIT, readNoteImages } from "@/lib/crm/note-images";
import type {
  CrmActivity,
  CrmDealCard,
  CrmEvent,
  CrmEventKind,
  CrmOutcome,
} from "@/lib/crm/types";

export const CRM_EVENT_HISTORY_LIMIT = 50;

export const CRM_CALL_RECORDING_LABEL = "Gravação da ligação";

export const CRM_CALL_ID_MAX = 120;

/** How often the open card asks for the hangup recording. */
export const CRM_RECORDING_POLL_MS = 4_000;

/** Keep asking while the card is open. The file often lands after hangup. */
export const CRM_RECORDING_WATCH_MS = 10 * 60 * 1000;

/** Don't hit API4COM on every history refresh. */
export const CRM_RECORDING_SYNC_WAIT_MS = 20_000;

/** A call can still receive its file the next time the card is opened. */
export const CRM_RECORDING_SYNC_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

/** Hangup and the history row can be this far apart and still be the same call. */
export const CRM_RECORDING_MATCH_WINDOW_MS = 30 * 60 * 1000;

const CALL_EVENT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function normalizeCallId(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed || trimmed.length > CRM_CALL_ID_MAX) return null;
  return trimmed;
}

export function readCrmEventMeta(value: unknown): CrmEvent["meta"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const raw = value as Record<string, unknown>;
  const meta: CrmEvent["meta"] = {};
  if (typeof raw.phone === "string" && raw.phone.trim()) {
    meta.phone = raw.phone;
  }
  if (raw.outcome === "open" || raw.outcome === "won" || raw.outcome === "lost") {
    meta.outcome = raw.outcome;
  }
  if (typeof raw.record_url === "string" && raw.record_url.startsWith("https://")) {
    meta.record_url = raw.record_url;
  }
  const callId = normalizeCallId(
    typeof raw.call_id === "string" ? raw.call_id : null,
  );
  if (callId) meta.call_id = callId;
  const callRef = normalizeCallId(
    typeof raw.call_ref === "string" ? raw.call_ref : null,
  );
  if (callRef) meta.call_ref = callRef;
  if (raw.call_outcome === "discagem" || raw.call_outcome === "decisor") {
    meta.call_outcome = raw.call_outcome;
  }
  if (
    typeof raw.call_event_id === "string" &&
    CALL_EVENT_ID.test(raw.call_event_id.trim())
  ) {
    meta.call_event_id = raw.call_event_id.trim();
  }
  if (
    typeof raw.recording_checked_at === "string" &&
    /^\d{4}-\d{2}-\d{2}T/.test(raw.recording_checked_at)
  ) {
    meta.recording_checked_at = raw.recording_checked_at;
  }
  const images = readNoteImages(raw.images);
  if (images.length) meta.images = images;
  return meta;
}

/** A planned ligar completed later should reuse the row written when the call started. */
export function findReusableLigarEvent(
  events: CrmEvent[],
  activityCreatedAt: string,
): CrmEvent | undefined {
  let match: CrmEvent | undefined;
  for (const event of events) {
    if (event.kind !== "ligar" || !event.meta.call_event_id) continue;
    if (event.created_at < activityCreatedAt) continue;
    if (!match || event.created_at > match.created_at) match = event;
  }
  return match;
}

export function findLigarByCallId(
  events: CrmEvent[],
  callId: string | null | undefined,
): CrmEvent | undefined {
  const id = normalizeCallId(callId ?? null);
  if (!id) return undefined;
  return events.find((row) => row.kind === "ligar" && row.meta.call_id === id);
}

/** Copies a planned briefing onto a history row without replacing a note already there. */
export function applyActivityBriefing(
  event: Pick<CrmEvent, "body" | "meta">,
  activity: Pick<CrmActivity, "body" | "meta">,
): { body: string; meta: CrmEvent["meta"]; changed: boolean } {
  const body = event.body.trim() ? event.body : activity.body.trim();
  const current = event.meta.images ?? [];
  const seen = new Set(current.map((image) => image.path));
  const images = [...current];
  for (const image of activity.meta.images ?? []) {
    if (images.length >= NOTE_IMAGE_LIMIT) break;
    if (seen.has(image.path)) continue;
    images.push(image);
    seen.add(image.path);
  }
  const meta: CrmEvent["meta"] = { ...event.meta };
  if (images.length) meta.images = images;
  const changed = body !== event.body || images.length !== current.length;
  return { body, meta, changed };
}

export function recordingSyncDue(
  event: Pick<CrmEvent, "kind" | "created_at" | "meta">,
  now = Date.now(),
): boolean {
  if (event.kind !== "ligar" || event.meta.record_url || !event.meta.call_id) {
    return false;
  }
  const created = new Date(event.created_at).getTime();
  if (Number.isNaN(created) || now - created > CRM_RECORDING_SYNC_WINDOW_MS) {
    return false;
  }
  const checked = event.meta.recording_checked_at
    ? new Date(event.meta.recording_checked_at).getTime()
    : Number.NaN;
  if (!Number.isNaN(checked) && now - checked < CRM_RECORDING_SYNC_WAIT_MS) {
    return false;
  }
  return true;
}

export function callRecordingReady(events: CrmEvent[], callId: string): boolean {
  const id = normalizeCallId(callId);
  if (!id) return false;
  return events.some(
    (event) =>
      event.kind === "ligar" &&
      event.meta.call_id === id &&
      Boolean(event.meta.record_url),
  );
}

export const CRM_COMPOSER_KINDS = [
  "nota",
  "ligar",
  "whatsapp",
  "followup",
  "reuniao",
  "proposta",
  "email",
] as const;

export type CrmComposerKind = (typeof CRM_COMPOSER_KINDS)[number];

export const CRM_EVENT_KIND_LABELS: Record<CrmEventKind, string> = {
  ligar: "Ligação feita",
  whatsapp: "WhatsApp enviado",
  email: "E-mail enviado",
  reuniao: "Reunião registrada",
  followup: "Follow-up registrado",
  proposta: "Proposta registrada",
  nota: "Nota",
  outcome: "Status",
};

export const CRM_OUTCOME_LABELS: Record<CrmOutcome, string> = {
  open: "Em andamento",
  won: "Ganho",
  lost: "Perdido",
};

export function eventTitle(event: Pick<CrmEvent, "kind" | "meta">): string {
  if (event.kind === "outcome") {
    const outcome = event.meta.outcome;
    if (outcome === "won") return "Marcado como ganho";
    if (outcome === "lost") return "Marcado como perdido";
    if (outcome === "open") return "Voltou para em andamento";
  }
  if (event.kind === "ligar") {
    const phone = event.meta.phone?.trim();
    if (phone) return `Ligação feita · ${formatPhoneDisplay(phone)}`;
  }
  return CRM_EVENT_KIND_LABELS[event.kind];
}

export function formatEventWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return format(date, "d/MMM HH:mm", { locale: ptBR });
}

export function visibleKanbanDeals(
  deals: CrmDealCard[],
  showClosed: boolean,
): CrmDealCard[] {
  if (showClosed) return deals;
  return deals.filter((deal) => deal.outcome === "open");
}

export function closedDealCount(deals: CrmDealCard[]): number {
  return deals.filter((deal) => deal.outcome !== "open").length;
}

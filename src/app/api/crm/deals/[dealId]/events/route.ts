import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi, jsonError, readJson } from "@/app/api/crm/_http";
import { getRepo } from "@/lib/data";
import { fromDatetimeLocal } from "@/lib/crm/activity";
import { syncDealCallRecordings } from "@/lib/crm/sync-call-recording";
import { claimNoteImages } from "@/lib/crm/note-images";
import { eventCreateSchema } from "@/lib/crm/schema";
import { syncGoogleCalendarSchedule } from "@/lib/integrations/google-calendar-sync";
import type { CrmEvent } from "@/lib/crm/types";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ dealId: string }> },
) {
  const gated = await guardCrmApi(req, "read");
  if (isGuardReject(gated)) return gated;
  const { dealId } = await ctx.params;
  const repo = getRepo();
  const events = await repo.listCrmEvents(gated.userId, dealId);
  if (!events) return jsonError("Negócio não encontrado.", 404);
  const withAudio = await syncDealCallRecordings(
    repo,
    gated.userId,
    dealId,
    events,
  ).catch(() => events);
  return NextResponse.json({ events: withAudio });
}

export async function POST(
  req: Request,
  ctx: { params: Promise<{ dealId: string }> },
) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  const { dealId } = await ctx.params;
  const parsed = eventCreateSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError("Payload inválido.");
  let next = parsed.data.next ?? null;
  if (next) {
    const dueAt =
      fromDatetimeLocal(next.dueAt) ??
      (Number.isNaN(Date.parse(next.dueAt))
        ? null
        : new Date(next.dueAt).toISOString());
    if (!dueAt) return jsonError("Horário da próxima ação inválido.");
    next = { kind: next.kind, dueAt };
  }
  const meta: CrmEvent["meta"] = {};
  if (parsed.data.phone) meta.phone = parsed.data.phone;
  if (parsed.data.images?.length) {
    const images = claimNoteImages(gated.userId, dealId, parsed.data.images);
    if (!images) return jsonError("Imagem inválida.");
    meta.images = images;
  }
  const repo = getRepo();
  const before = next ? await repo.getCrmDeal(gated.userId, dealId) : null;
  const result = await repo.createCrmEvent(gated.userId, dealId, {
    kind: parsed.data.kind,
    body: parsed.data.body,
    meta,
    next,
  });
  if (!result) return jsonError("Negócio não encontrado.", 404);
  if (next) {
    await syncGoogleCalendarSchedule({
      userId: gated.userId,
      before,
      after: result.deal,
      kind: next.kind,
      dueAt: next.dueAt,
    });
  }
  return NextResponse.json(result);
}

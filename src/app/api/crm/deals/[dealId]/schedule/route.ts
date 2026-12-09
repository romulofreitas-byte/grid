import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi, jsonError, readJson } from "@/app/api/crm/_http";
import { getRepo } from "@/lib/data";
import { fromDatetimeLocal } from "@/lib/crm/activity";
import { claimNoteImages } from "@/lib/crm/note-images";
import { scheduleSchema } from "@/lib/crm/schema";
import { syncGoogleCalendarSchedule } from "@/lib/integrations/google-calendar-sync";
import type { CrmEventImage } from "@/lib/crm/types";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ dealId: string }> },
) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  const { dealId } = await ctx.params;
  const parsed = scheduleSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError("Escolha a ação e o horário.");
  const dueAt =
    fromDatetimeLocal(parsed.data.dueAt) ??
    (Number.isNaN(Date.parse(parsed.data.dueAt))
      ? null
      : new Date(parsed.data.dueAt).toISOString());
  if (!dueAt) return jsonError("Horário inválido.");
  const repo = getRepo();
  const before = parsed.data.activityId
    ? null
    : await repo.getCrmDeal(gated.userId, dealId);
  let images: CrmEventImage[] | undefined;
  if (!parsed.data.activityId && parsed.data.images?.length) {
    const claimed = claimNoteImages(gated.userId, dealId, parsed.data.images);
    if (!claimed) return jsonError("Imagem inválida.");
    images = claimed;
  }
  const deal = parsed.data.activityId
    ? await repo.rescheduleCrmActivity(
        gated.userId,
        dealId,
        parsed.data.activityId,
        parsed.data.kind,
        dueAt,
      )
    : await repo.scheduleCrmActivity(
        gated.userId,
        dealId,
        parsed.data.kind,
        dueAt,
        {
          body: parsed.data.body?.trim() ?? "",
          ...(images ? { images } : {}),
        },
      );
  if (!deal) return jsonError("Negócio não encontrado.", 404);
  await syncGoogleCalendarSchedule({
    userId: gated.userId,
    before,
    after: deal,
    activityId: parsed.data.activityId,
    kind: parsed.data.kind,
    dueAt,
  });
  return NextResponse.json({ deal });
}

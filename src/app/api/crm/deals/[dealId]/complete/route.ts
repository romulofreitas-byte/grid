import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi, jsonError, readJson } from "@/app/api/crm/_http";
import { completeSchema } from "@/lib/crm/schema";
import { getRepo } from "@/lib/data";
import { syncGoogleCalendarRemoval } from "@/lib/integrations/google-calendar-sync";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ dealId: string }> },
) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  const { dealId } = await ctx.params;
  const parsed = completeSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError("Escolha a ação a concluir.");
  const repo = getRepo();
  const before = await repo.getCrmDeal(gated.userId, dealId);
  const eventId = before?.open_activities.find(
    (row) => row.id === parsed.data.activityId,
  )?.meta.google_event_id;
  const result = await repo.completeCrmActivity(
    gated.userId,
    dealId,
    parsed.data.activityId,
    parsed.data.callId,
    parsed.data.phone,
  );
  if (!result) return jsonError("Negócio não encontrado.", 404);
  if (!result.event) return jsonError("Nenhuma atividade a concluir.");
  await syncGoogleCalendarRemoval(gated.userId, eventId);
  return NextResponse.json(result);
}

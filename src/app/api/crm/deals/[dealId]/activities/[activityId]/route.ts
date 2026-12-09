import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi, jsonError } from "@/app/api/crm/_http";
import { getRepo } from "@/lib/data";
import { syncGoogleCalendarRemoval } from "@/lib/integrations/google-calendar-sync";

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ dealId: string; activityId: string }> },
) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  const { dealId, activityId } = await ctx.params;
  const repo = getRepo();
  const before = await repo.getCrmDeal(gated.userId, dealId);
  const eventId = before?.open_activities.find((row) => row.id === activityId)
    ?.meta.google_event_id;
  const deal = await repo.deleteCrmActivity(gated.userId, dealId, activityId);
  if (!deal) return jsonError("Não foi possível excluir a ação.", 404);
  await syncGoogleCalendarRemoval(gated.userId, eventId);
  return NextResponse.json({ deal });
}

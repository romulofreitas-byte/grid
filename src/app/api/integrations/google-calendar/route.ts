import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi, jsonError, readJson } from "@/app/api/crm/_http";
import { getRepo } from "@/lib/data";
import { CRM_ACTIVITY_KINDS, type CrmActivityKind } from "@/lib/crm/types";
import { z } from "zod";
import {
  defaultGoogleCalendarKinds,
  googleCalendarConfigured,
  type GoogleCalendarPublic,
} from "@/lib/integrations/google-calendar";

const patchSchema = z.object({
  enabled_kinds: z.array(z.enum(CRM_ACTIVITY_KINDS)),
});

function uniqueKinds(kinds: CrmActivityKind[]): CrmActivityKind[] {
  const seen = new Set<CrmActivityKind>();
  const next: CrmActivityKind[] = [];
  for (const kind of kinds) {
    if (seen.has(kind)) continue;
    seen.add(kind);
    next.push(kind);
  }
  return next;
}

export async function GET(req: Request) {
  const gated = await guardCrmApi(req, "read");
  if (isGuardReject(gated)) return gated;
  const row = await getRepo().getGoogleCalendarConnection(gated.userId);
  return NextResponse.json(toPublic(row));
}

export async function PATCH(req: Request) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  const parsed = patchSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError("Escolha os tipos de agendamento.");
  const row = await getRepo().updateGoogleCalendarKinds(
    gated.userId,
    uniqueKinds(parsed.data.enabled_kinds),
  );
  if (!row) return jsonError("Conecte o Google Calendar antes de escolher os tipos.", 404);
  return NextResponse.json(toPublic(row));
}

export async function DELETE(req: Request) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  await getRepo().deleteGoogleCalendarConnection(gated.userId);
  return NextResponse.json(toPublic(null));
}

function toPublic(
  row: {
    email: string;
    status: "active" | "error" | "revoked";
    enabled_kinds: CrmActivityKind[];
  } | null,
): GoogleCalendarPublic {
  if (!row || row.status === "revoked") {
    return {
      configured: googleCalendarConfigured(),
      email: "",
      status: "disconnected",
      enabled_kinds: defaultGoogleCalendarKinds(),
    };
  }
  return {
    configured: googleCalendarConfigured(),
    email: row.email,
    status: row.status,
    enabled_kinds: row.enabled_kinds,
  };
}

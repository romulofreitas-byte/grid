import { NextResponse } from "next/server";
import { isGuardReject } from "@/lib/auth/api-guard";
import { guardCrmApi } from "@/app/api/crm/_http";
import { publicRequestOrigin } from "@/lib/crm/inbound-token";
import {
  GOOGLE_CALENDAR_CALLBACK_PATH,
  GOOGLE_CALENDAR_RETURN_PATH,
  googleCalendarConfigured,
  googleCalendarOAuthUrl,
  signGoogleCalendarState,
} from "@/lib/integrations/google-calendar";

export async function GET(req: Request) {
  const gated = await guardCrmApi(req, "crm");
  if (isGuardReject(gated)) return gated;
  if (!googleCalendarConfigured()) {
    return NextResponse.redirect(
      new URL(`${GOOGLE_CALENDAR_RETURN_PATH}?gcal=unconfigured`, req.url),
    );
  }
  const origin = publicRequestOrigin(req);
  const url = googleCalendarOAuthUrl(
    `${origin}${GOOGLE_CALENDAR_CALLBACK_PATH}`,
    signGoogleCalendarState(gated.userId),
  );
  return NextResponse.redirect(url);
}

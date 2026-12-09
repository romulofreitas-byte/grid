import { NextResponse } from "next/server";
import { getRepo } from "@/lib/data";
import { publicRequestOrigin } from "@/lib/crm/inbound-token";
import { encryptJson } from "@/lib/integrations/crypto";
import {
  GOOGLE_CALENDAR_CALLBACK_PATH,
  GOOGLE_CALENDAR_RETURN_PATH,
  exchangeGoogleCalendarCode,
  parseGoogleCalendarState,
} from "@/lib/integrations/google-calendar";

export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("error")) {
    return redirect("denied", req);
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const parsed = code && state ? parseGoogleCalendarState(state) : null;
  if (!code || !parsed) return redirect("error", req);
  try {
    const origin = publicRequestOrigin(req);
    const exchanged = await exchangeGoogleCalendarCode(
      code,
      `${origin}${GOOGLE_CALENDAR_CALLBACK_PATH}`,
    );
    const sealed = encryptJson({ refresh_token: exchanged.refreshToken });
    const saved = await getRepo().upsertGoogleCalendarConnection(parsed.userId, {
      email: exchanged.email,
      credentialsCiphertext: sealed.ciphertext,
      credentialsNonce: sealed.nonce,
    });
    if (!saved) return redirect("error", req);
    return redirect("ok", req);
  } catch (err) {
    console.error("google_calendar_oauth", err);
    return redirect("error", req);
  }
}

function redirect(flash: "ok" | "denied" | "error", req: Request) {
  return NextResponse.redirect(
    new URL(`${GOOGLE_CALENDAR_RETURN_PATH}?gcal=${flash}`, req.url),
  );
}

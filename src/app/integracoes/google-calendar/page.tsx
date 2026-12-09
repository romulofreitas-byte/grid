import { GoogleCalendarConnect } from "@/components/integracoes/GoogleCalendarConnect";
import { requireSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function IntegracoesGoogleCalendarPage() {
  const session = await requireSession();
  if (!session) redirect("/entrar");
  return <GoogleCalendarConnect />;
}

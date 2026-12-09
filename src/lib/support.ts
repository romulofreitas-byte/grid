export const AURA_WHATSAPP_CAMPAIGN_URL =
  "https://aura.codecentauri.com/c/k7LCCZECLn";

export type SupportWhatsAppIntent = "help" | "piloto_pro_waitlist" | "equipe";

export type SupportWhatsAppOptions = {
  search?: string | null;
  name?: string | null;
  pathname?: string | null;
  phone?: string | null;
  intent?: SupportWhatsAppIntent;
};

export function supportWhatsAppBaseUrl(): string {
  const override = process.env.NEXT_PUBLIC_AURA_WHATSAPP_URL?.trim();
  return override || AURA_WHATSAPP_CAMPAIGN_URL;
}

/** Official Mundo Pódium WhatsApp campaign. Optional `search` forwards page UTMs. */
export function supportWhatsAppHref(
  options: SupportWhatsAppOptions = {},
): string {
  const base = supportWhatsAppBaseUrl();
  const raw = options.search?.trim();
  if (!raw) return base;
  const query = raw.startsWith("?") ? raw.slice(1) : raw;
  if (!query) return base;
  return `${base}${base.includes("?") ? "&" : "?"}${query}`;
}

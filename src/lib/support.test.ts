import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AURA_WHATSAPP_CAMPAIGN_URL,
  supportWhatsAppHref,
} from "./support";

describe("supportWhatsAppHref", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns the Aura campaign URL", () => {
    expect(supportWhatsAppHref()).toBe(AURA_WHATSAPP_CAMPAIGN_URL);
  });

  it("ignores legacy intent fields — same destination", () => {
    expect(
      supportWhatsAppHref({
        name: "Rômulo",
        pathname: "/automacoes",
        intent: "piloto_pro_waitlist",
      }),
    ).toBe(AURA_WHATSAPP_CAMPAIGN_URL);
  });

  it("appends page search like the Aura snippet", () => {
    expect(
      supportWhatsAppHref({ search: "?utm_source=instagram&utm_medium=bio" }),
    ).toBe(
      `${AURA_WHATSAPP_CAMPAIGN_URL}?utm_source=instagram&utm_medium=bio`,
    );
  });

  it("accepts search without a leading question mark", () => {
    expect(supportWhatsAppHref({ search: "utm_source=grid" })).toBe(
      `${AURA_WHATSAPP_CAMPAIGN_URL}?utm_source=grid`,
    );
  });

  it("uses NEXT_PUBLIC_AURA_WHATSAPP_URL when set", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_AURA_WHATSAPP_URL",
      "https://aura.codecentauri.com/c/custom",
    );
    expect(supportWhatsAppHref({ search: "?ref=planos" })).toBe(
      "https://aura.codecentauri.com/c/custom?ref=planos",
    );
  });
});

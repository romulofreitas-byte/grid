import type { CrmPerson } from "@/lib/crm/types";
import type { ContactInfo } from "@/lib/types";
import { normalizePhoneBR, phonesMatch } from "@/lib/phone";

export class HidePhoneError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "HidePhoneError";
    this.status = status;
  }
}

/** Stable key for a hidden line: E.164 digits, or the raw digits when normalization fails. */
export function phoneHideKey(raw: string): string | null {
  const parsed = normalizePhoneBR(raw);
  if (parsed) return parsed.e164.replace(/^\+/, "");
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

/** Every key that means the same line, including the ninth-digit form. */
export function phoneHideKeys(raw: string): string[] {
  const primary = phoneHideKey(raw);
  if (!primary) return [];
  const keys = new Set<string>([primary]);
  const parsed = normalizePhoneBR(raw);
  if (parsed?.ddd && parsed.local.length === 9 && parsed.local.startsWith("9")) {
    const short = phoneHideKey(`${parsed.ddd}${parsed.local.slice(1)}`);
    if (short) keys.add(short);
  } else if (parsed?.ddd && parsed.local.length === 8) {
    const long = phoneHideKey(`${parsed.ddd}9${parsed.local}`);
    if (long) keys.add(long);
  }
  return [...keys];
}

export function phonesFromPeople(
  people: ReadonlyArray<{ phone?: string | null }> | null | undefined,
): string[] {
  const out: string[] = [];
  for (const person of people ?? []) {
    const phone = person.phone?.trim();
    if (phone) out.push(phone);
  }
  return out;
}

/** Phones the piloto just saved on the card. Typing one of these undoes a hide. */
export function phonesMentionedInPatch(patch: {
  phones?: readonly string[] | null;
  people?: ReadonlyArray<{ phone?: string | null }> | null;
  secretaries?: ReadonlyArray<string | { phone?: string | null }> | null;
}): string[] {
  const out = [...(patch.phones ?? []).map((phone) => phone.trim()).filter(Boolean)];
  out.push(...phonesFromPeople(patch.people));
  for (const row of patch.secretaries ?? []) {
    if (typeof row === "string") continue;
    const phone = row.phone?.trim();
    if (phone) out.push(phone);
  }
  return out;
}

export function cnpjKey(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  const padded = digits.padStart(14, "0").slice(-14);
  if (!/[1-9]/.test(padded)) return null;
  return padded;
}

export function phoneIsHidden(
  raw: string | null | undefined,
  hidden: readonly string[],
): boolean {
  if (!raw?.trim() || hidden.length === 0) return false;
  return hidden.some((key) => key === phoneHideKey(raw) || phonesMatch(key, raw));
}

export function omitHiddenContacts(
  contacts: readonly ContactInfo[],
  hidden: readonly string[],
): ContactInfo[] {
  if (!hidden.length) return [...contacts];
  return contacts.filter((contact) => {
    const raw =
      contact.ddd && contact.telefone
        ? `${contact.ddd}${contact.telefone}`
        : contact.telefone;
    return !phoneIsHidden(raw, hidden);
  });
}

export function stripPhoneFromDealFields<
  T extends {
    phones: string[];
    people: CrmPerson[];
    secretaries: CrmPerson[];
  },
>(deal: T, phone: string): T {
  const keys = [phoneHideKey(phone) ?? phone];
  return {
    ...deal,
    phones: deal.phones.filter((item) => !phoneIsHidden(item, keys)),
    people: deal.people.map((person) =>
      phoneIsHidden(person.phone, keys) ? { ...person, phone: "" } : person,
    ),
    secretaries: deal.secretaries.map((person) =>
      phoneIsHidden(person.phone, keys) ? { ...person, phone: "" } : person,
    ),
  };
}

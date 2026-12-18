import { saoPauloDay } from "@/lib/call-stats";
import type { PainelRange } from "@/lib/painel/types";

function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d + delta, 15);
  return saoPauloDay(new Date(utc));
}

/** Midnight America/Sao_Paulo as UTC ms (no DST since 2019). */
function spMidnightUtc(day: string): number {
  return Date.parse(`${day}T03:00:00.000Z`);
}

export function periodStartMs(range: PainelRange, now: Date): number | null {
  if (range === "all") return null;
  const today = saoPauloDay(now);
  if (range === "today") return spMidnightUtc(today);
  if (range === "month") return spMidnightUtc(`${today.slice(0, 7)}-01`);
  const days = range === "7d" ? 7 : 30;
  return now.getTime() - days * 86_400_000;
}

export function inPeriod(iso: string, startMs: number | null): boolean {
  if (startMs == null) return true;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return false;
  return t >= startMs;
}

export function lastNDays(now: Date, count: number): string[] {
  const n = Math.max(1, Math.min(120, Math.floor(count)));
  const end = saoPauloDay(now);
  const days: string[] = [];
  let cursor = shiftDay(end, -(n - 1));
  while (cursor <= end) {
    days.push(cursor);
    cursor = shiftDay(cursor, 1);
    if (days.length > 120) break;
  }
  return days;
}

export type HistoryBucket = { key: string; days: string[] };

/** Monday (America/Sao_Paulo civil date) of the week that contains `day`. */
function weekStartMonday(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const dow = new Date(Date.UTC(y!, (m ?? 1) - 1, d ?? 1, 15)).getUTCDay();
  const delta = dow === 0 ? -6 : 1 - dow;
  return shiftDay(day, delta);
}

/**
 * Buckets drawn on the history charts.
 * Today still shows the last 7 civil days so the line is not a single point.
 * All groups the last 16 weeks.
 */
export function historyBuckets(range: PainelRange, now: Date): HistoryBucket[] {
  if (range === "all") {
    const thisWeek = weekStartMonday(saoPauloDay(now));
    const start = shiftDay(thisWeek, -15 * 7);
    const buckets: HistoryBucket[] = [];
    let cursor = start;
    while (cursor <= thisWeek && buckets.length < 16) {
      const days: string[] = [];
      for (let i = 0; i < 7; i++) days.push(shiftDay(cursor, i));
      buckets.push({ key: cursor, days });
      cursor = shiftDay(cursor, 7);
    }
    return buckets;
  }
  const days =
    range === "month" ? seriesDays("month", now) : lastNDays(now, range === "30d" ? 30 : 7);
  return days.map((day) => ({ key: day, days: [day] }));
}

const WORK_START_MIN = 8 * 60;
const WORK_END_MIN = 18 * 60;

/** How many of today's call goal should be done by `now`, across an 8h–18h São Paulo day. */
export function callsExpectedNow(callGoal: number, now: Date): number {
  if (callGoal <= 0) return 0;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const nowMin = hour * 60 + minute;
  if (nowMin <= WORK_START_MIN) return 0;
  if (nowMin >= WORK_END_MIN) return callGoal;
  const fraction = (nowMin - WORK_START_MIN) / (WORK_END_MIN - WORK_START_MIN);
  return Math.round(callGoal * fraction);
}

export function seriesDays(range: PainelRange, now: Date): string[] {
  const end = saoPauloDay(now);
  let start = end;
  if (range === "7d") start = shiftDay(end, -6);
  else if (range === "30d") start = shiftDay(end, -29);
  else if (range === "month") start = `${end.slice(0, 7)}-01`;
  else if (range === "all") start = shiftDay(end, -89);
  const days: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = shiftDay(cursor, 1);
    if (days.length > 120) break;
  }
  return days;
}

/**
 * Indian Standard Time (IST, Asia/Kolkata) Date & Time Utilities
 *
 * WHAT THIS FILE DOES:
 * Provides client- and server-safe date helpers for Halo Dental.
 * Guarantees consistent date boundaries in Indian Standard Time (UTC+05:30)
 * to prevent calendar/availability skew across local dev, Vercel edge/serverless runtimes (UTC),
 * and client browsers.
 */

const TIMEZONE = "Asia/Kolkata";

/**
 * Returns today's date formatted as "YYYY-MM-DD" in Indian Standard Time (Asia/Kolkata).
 */
export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(new Date());
}

/**
 * Returns a date string "YYYY-MM-DD" offset by N days relative to today (or a given YYYY-MM-DD base date).
 * Performs date arithmetic in UTC day intervals to avoid DST and browser timezone shifts.
 */
export function getOffsetDateIST(offsetDays: number, fromDateStr?: string): string {
  const base = fromDateStr || getTodayIST();
  const parts = base.split("-").map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  const dateObj = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dateObj.toISOString().slice(0, 10);
}

/**
 * Checks whether a given "YYYY-MM-DD" date string falls on a Sunday.
 * Halo Dental is closed on Sundays.
 */
export function isSunday(dateStr: string): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split("-").map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0;
}

/**
 * Formats a "YYYY-MM-DD" date string into a human-readable Indian format,
 * e.g., "Wednesday, 21 October 2026" or "21 Oct 2026".
 */
export function formatDateIST(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-").map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-IN", { timeZone: TIMEZONE, ...options }).format(dateObj);
}

/**
 * Clock times in the format chosen in the Home Assistant user profile.
 *
 * A native <input type="time"> follows the browser or operating system and
 * cannot be told otherwise, so the panel formats and parses times itself.
 */

import type { HomeAssistant } from "./types";

/** Same decision as the Home Assistant frontend makes for its own clocks. */
export function usesAmPm(hass: HomeAssistant): boolean {
  const format = hass.locale?.time_format ?? "language";
  if (format === "12") return true;
  if (format === "24") return false;
  // "system" asks the browser, "language" the selected frontend language.
  const language = format === "system" ? undefined : hass.language;
  return new Date(2023, 0, 1, 22, 0).toLocaleTimeString(language).includes("10");
}

/** 830 -> "08:30" or "8:30 AM"; null and out-of-range values render empty. */
export function formatClock(hhmm: number | null, amPm: boolean): string {
  if (hhmm === null || hhmm < 0) return "";
  const h = Math.floor(hhmm / 100);
  const m = hhmm % 100;
  if (h > 23 || m > 59) return "";
  const minutes = String(m).padStart(2, "0");
  if (!amPm) return `${String(h).padStart(2, "0")}:${minutes}`;
  return `${h % 12 || 12}:${minutes} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * "08:30", "830", "8.30 pm" -> HHMM, null for anything else.
 *
 * On a 12-hour clock a time typed without AM/PM stays in the half of the day
 * the field showed before (`current`).
 */
export function parseClock(
  text: string,
  amPm: boolean,
  current: number | null,
): number | null {
  const match = /^(\d{1,2})(?:[:.]?(\d{2}))?\s*(?:([ap])\.?(?:m\.?)?)?$/i.exec(
    text.trim(),
  );
  if (!match) return null;
  let h = Number(match[1]);
  const m = Number(match[2] ?? 0);
  const half = match[3]?.toLowerCase();
  if (half) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (half === "p" ? 12 : 0);
  } else if (amPm && h >= 1 && h <= 12) {
    h = (h % 12) + (current !== null && current >= 1200 ? 12 : 0);
  }
  if (h > 23 || m > 59) return null;
  return h * 100 + m;
}

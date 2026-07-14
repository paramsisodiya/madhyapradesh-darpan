import type { Lang } from "./i18n";

const HI_WEEKDAYS = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];
const HI_MONTHS = [
  "जनवरी",
  "फ़रवरी",
  "मार्च",
  "अप्रैल",
  "मई",
  "जून",
  "जुलाई",
  "अगस्त",
  "सितंबर",
  "अक्टूबर",
  "नवंबर",
  "दिसंबर",
];
const EN_WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Parse an ISO "YYYY-MM-DD" as a local date (no timezone drift). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Full descriptive date: "सोमवार, 13 जुलाई 2026" / "Monday, 13 July 2026". */
export function formatLongDate(iso: string, lang: Lang): string {
  const date = parseISODate(iso);
  const wd = lang === "hi" ? HI_WEEKDAYS : EN_WEEKDAYS;
  const mo = lang === "hi" ? HI_MONTHS : EN_MONTHS;
  return `${wd[date.getDay()]}, ${date.getDate()} ${mo[date.getMonth()]} ${date.getFullYear()}`;
}

/** Compact date: "13 जुलाई 2026" / "13 July 2026". */
export function formatShortDate(iso: string, lang: Lang): string {
  const date = parseISODate(iso);
  const mo = lang === "hi" ? HI_MONTHS : EN_MONTHS;
  return `${date.getDate()} ${mo[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return "—";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

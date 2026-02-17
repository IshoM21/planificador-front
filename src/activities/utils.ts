import { format } from "date-fns";
import { es } from "date-fns/locale";

export function weekdayEsFromLocalDate(dateStr?: string | null) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return format(d, "EEEE", { locale: es }); // "lunes"
}

export function getStoredMonth(): number {
  const raw = localStorage.getItem("planMonth");
  const n = raw ? Number(raw) : NaN;
  return Number.isFinite(n) && n >= 1 && n <= 12 ? n : 1;
}

export function setStoredMonth(m: number) {
  localStorage.setItem("planMonth", String(m));
}

export function getStoredYear(): number {
  const raw = localStorage.getItem("planYear");
  const n = raw ? Number(raw) : NaN;
  const now = new Date().getFullYear();
  return Number.isFinite(n) ? n : now;
}

export function setStoredYear(y: number) {
  localStorage.setItem("planYear", String(y));
}

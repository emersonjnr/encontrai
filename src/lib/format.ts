const TZ = "America/Sao_Paulo";

/** Data no fuso de Brasília no formato YYYY-MM-DD */
export function spDateKey(d: Date | string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(d),
  );
}

function hourLabel(d: Date) {
  const parts = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(d)
    .reduce<Record<string, string>>((acc, p) => ((acc[p.type] = p.value), acc), {});
  return parts.minute === "00" ? `${parts.hour}h` : `${parts.hour}h${parts.minute}`;
}

export function dayLabel(iso: string) {
  const key = spDateKey(iso);
  const now = new Date();
  if (key === spDateKey(now)) return "Hoje";
  if (key === spDateKey(new Date(now.getTime() + 86400000))) return "Amanhã";
  const s = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" })
    .format(new Date(iso))
    .replace(/\./g, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function eventWhen(startIso: string, endIso?: string | null) {
  const start = new Date(startIso);
  let s = `${dayLabel(startIso)} · ${hourLabel(start)}`;
  if (endIso) s += ` – ${hourLabel(new Date(endIso))}`;
  return s;
}

export function isHappeningNow(startIso: string, endIso: string) {
  const now = Date.now();
  return new Date(startIso).getTime() <= now && now <= new Date(endIso).getTime();
}

export function hasEnded(endIso: string) {
  return new Date(endIso).getTime() < Date.now();
}

/** Janela em que dá pra votar "Como tá?" num evento (2h antes até 2h depois) */
export function canVoteEvent(startIso: string, endIso: string) {
  const now = Date.now();
  return new Date(startIso).getTime() - 2 * 3600e3 <= now && now <= new Date(endIso).getTime() + 2 * 3600e3;
}

export function timeAgo(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  return `há ${h}h`;
}

export function mapsDirectionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

import Link from "next/link";
import { EVENT_CATEGORIES, PLACE_CATEGORIES, cityName, statusFromLevel } from "@/lib/constants";
import { eventWhen, isHappeningNow, timeAgo } from "@/lib/format";
import type { EventItem, LiveStatus, Place } from "@/lib/types";

const GRADIENTS = [
  "from-sea to-cyan-400",
  "from-coral to-sun",
  "from-indigo-500 to-sea",
  "from-amber-400 to-coral",
  "from-emerald-500 to-sea",
];

function gradientFor(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export function Cover({ id, imageUrl, emoji, className = "" }: { id: string; imageUrl: string | null; emoji: string; className?: string }) {
  if (imageUrl) {
    return <img src={imageUrl} alt="" className={`object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div className={`grid place-items-center bg-gradient-to-br ${gradientFor(id)} ${className}`} aria-hidden>
      <span className="text-3xl drop-shadow">{emoji}</span>
    </div>
  );
}

export function StatusPill({ status, compact = false }: { status: LiveStatus; compact?: boolean }) {
  const s = statusFromLevel(status.level);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ring-1 ${s.className}`}>
      <span aria-hidden>{s.emoji}</span>
      {s.label}
      {!compact && (
        <span className="font-medium opacity-75">
          · {status.votes} {status.votes === 1 ? "aviso" : "avisos"} · {timeAgo(status.last_vote)}
        </span>
      )}
    </span>
  );
}

export function NowBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-white">
      <span className="size-1.5 animate-pulse rounded-full bg-white" /> Rolando agora
    </span>
  );
}

export function EventCard({ event, status }: { event: EventItem; status?: LiveStatus }) {
  const cat = EVENT_CATEGORIES[event.category];
  const live = isHappeningNow(event.starts_at, event.ends_at);
  const where = event.venue_name || event.place?.name;
  return (
    <Link
      href={`/evento/${event.id}`}
      className="flex gap-3 rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-sand-200 transition hover:shadow-md"
    >
      <Cover id={event.id} imageUrl={event.image_url} emoji={cat?.emoji ?? "🎉"} className="size-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 py-0.5">
        <p className="text-xs font-bold tracking-wide text-coral uppercase">{eventWhen(event.starts_at)}</p>
        <h3 className="truncate leading-snug font-bold">{event.title}</h3>
        <p className="truncate text-sm text-ink-soft">
          {where ? `${where} · ` : ""}
          {cityName(event.city)}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {status ? <StatusPill status={status} compact /> : live ? <NowBadge /> : null}
          {event.going_count > 0 && (
            <span className="text-xs font-semibold text-ink-soft">
              🙋 {event.going_count} {event.going_count === 1 ? "vai" : "vão"}
            </span>
          )}
          {event.price && <span className="text-xs font-semibold text-ink-soft">· {event.price}</span>}
        </div>
      </div>
    </Link>
  );
}

export function PlaceCard({ place, status }: { place: Place; status?: LiveStatus }) {
  const cat = PLACE_CATEGORIES[place.category];
  return (
    <Link
      href={`/point/${place.id}`}
      className="flex gap-3 rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-sand-200 transition hover:shadow-md"
    >
      <Cover id={place.id} imageUrl={place.image_url} emoji={cat?.emoji ?? "📍"} className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="truncate leading-snug font-bold">{place.name}</h3>
        <p className="truncate text-sm text-ink-soft">
          {cat?.name} · {cityName(place.city)}
        </p>
        {status && (
          <div className="mt-1">
            <StatusPill status={status} compact />
          </div>
        )}
      </div>
    </Link>
  );
}

/** Card grande pro carrossel "Bombando agora" */
export function HotCard({
  href,
  id,
  title,
  subtitle,
  imageUrl,
  emoji,
  status,
}: {
  href: string;
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  emoji: string;
  status?: LiveStatus;
}) {
  return (
    <Link href={href} className="w-44 shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand-200">
      <Cover id={id} imageUrl={imageUrl} emoji={emoji} className="h-24 w-full" />
      <div className="p-2.5">
        <h3 className="truncate text-sm font-bold">{title}</h3>
        <p className="truncate text-xs text-ink-soft">{subtitle}</p>
        <div className="mt-1.5">{status ? <StatusPill status={status} compact /> : <NowBadge />}</div>
      </div>
    </Link>
  );
}

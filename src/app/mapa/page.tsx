import type { Metadata } from "next";
import { FilterBar } from "@/components/FilterBar";
import { MapView, type MapMarker } from "@/components/map";
import { CITIES, EVENT_CATEGORIES, PLACE_CATEGORIES, REGION_CENTER, cityName, isCity, isVibe, statusFromLevel } from "@/lib/constants";
import { getLiveStatuses, getPlaces, getUpcomingEvents } from "@/lib/data";
import { eventWhen, spDateKey } from "@/lib/format";

export const metadata: Metadata = { title: "Mapa" };

export default async function MapaPage({ searchParams }: PageProps<"/mapa">) {
  const sp = await searchParams;
  const city = isCity(sp.cidade) ? sp.cidade : undefined;
  const vibe = isVibe(sp.vibe) ? sp.vibe : undefined;

  const [events, places, live] = await Promise.all([
    getUpcomingEvents({ city, vibe }),
    getPlaces({ city, vibe }),
    getLiveStatuses(),
  ]);

  const levelOf = (key: string) => {
    const s = live.get(key);
    return s ? (statusFromLevel(s.level).level as 1 | 2 | 3) : undefined;
  };

  const todayKey = spDateKey(new Date());
  const markers: MapMarker[] = [
    ...places.map((p) => ({
      id: `p-${p.id}`,
      lat: p.lat,
      lng: p.lng,
      emoji: PLACE_CATEGORIES[p.category]?.emoji ?? "📍",
      title: p.name,
      subtitle: `${PLACE_CATEGORIES[p.category]?.name} · ${cityName(p.city)}`,
      href: `/point/${p.id}`,
      level: levelOf(`place:${p.id}`),
    })),
    // no mapa: só eventos de hoje (os outros poluem)
    ...events
      .filter((e) => spDateKey(e.starts_at) <= todayKey)
      .map((e) => ({
        id: `e-${e.id}`,
        lat: e.lat,
        lng: e.lng,
        emoji: EVENT_CATEGORIES[e.category]?.emoji ?? "🎉",
        title: e.title,
        subtitle: eventWhen(e.starts_at, e.ends_at),
        href: `/evento/${e.id}`,
        level: levelOf(`event:${e.id}`),
      })),
  ];

  const center = CITIES.find((c) => c.slug === city)?.center ?? REGION_CENTER;

  return (
    <div className="space-y-3">
      <FilterBar base="/mapa" city={city} vibe={vibe} />
      <MapView key={`${city}-${vibe}`} markers={markers} center={center} zoom={city ? 13 : 11} className="h-[calc(100dvh-15rem)] min-h-80" />
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-soft">
        <span>Borda do ícone:</span>
        <Legend color="bg-emerald-500" label="Tranquilo" />
        <Legend color="bg-amber-500" label="Movimentado" />
        <Legend color="bg-rose-500" label="Bombando" />
        <Legend color="bg-sea" label="Sem aviso" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`size-2.5 rounded-full ${color}`} /> {label}
    </span>
  );
}

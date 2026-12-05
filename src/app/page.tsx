import Link from "next/link";
import { EventCard, HotCard, PlaceCard } from "@/components/Cards";
import { FilterBar } from "@/components/FilterBar";
import { SetupNotice } from "@/components/SetupNotice";
import { EVENT_CATEGORIES, PLACE_CATEGORIES, cityName, isCity, isVibe } from "@/lib/constants";
import { getLiveStatuses, getPlaces, getUpcomingEvents } from "@/lib/data";
import { isHappeningNow, spDateKey } from "@/lib/format";
import { supabaseConfigured } from "@/lib/supabase/server";

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const city = isCity(sp.cidade) ? sp.cidade : undefined;
  const vibe = isVibe(sp.vibe) ? sp.vibe : undefined;

  const [events, places, live] = await Promise.all([
    getUpcomingEvents({ city, vibe }),
    getPlaces({ city, vibe }),
    getLiveStatuses(),
  ]);

  // "Bombando agora": tudo que tem aviso nas últimas 2h + eventos rolando agora
  const hot = [
    ...events
      .filter((e) => live.has(`event:${e.id}`) || isHappeningNow(e.starts_at, e.ends_at))
      .map((e) => ({
        hotKey: `event:${e.id}`,
        href: `/evento/${e.id}`,
        id: e.id,
        title: e.title,
        subtitle: `${e.venue_name || e.place?.name || ""} · ${cityName(e.city)}`.replace(/^ · /, ""),
        imageUrl: e.image_url,
        emoji: EVENT_CATEGORIES[e.category]?.emoji ?? "🎉",
        status: live.get(`event:${e.id}`),
      })),
    ...places
      .filter((p) => live.has(`place:${p.id}`))
      .map((p) => ({
        hotKey: `place:${p.id}`,
        href: `/point/${p.id}`,
        id: p.id,
        title: p.name,
        subtitle: `${PLACE_CATEGORIES[p.category]?.name} · ${cityName(p.city)}`,
        imageUrl: p.image_url,
        emoji: PLACE_CATEGORIES[p.category]?.emoji ?? "📍",
        status: live.get(`place:${p.id}`),
      })),
  ].sort((a, b) => (b.status?.level ?? 2.5) - (a.status?.level ?? 2.5) || (b.status?.votes ?? 0) - (a.status?.votes ?? 0));

  const todayKey = spDateKey(new Date());
  const today = events.filter((e) => spDateKey(e.starts_at) <= todayKey);
  const next = events.filter((e) => spDateKey(e.starts_at) > todayKey);

  const placesByLive = [...places].sort(
    (a, b) => (live.get(`place:${b.id}`)?.level ?? 0) - (live.get(`place:${a.id}`)?.level ?? 0),
  );

  return (
    <div className="space-y-7">
      {!supabaseConfigured() && <SetupNotice />}

      <section className="eai-sunset relative overflow-hidden rounded-3xl px-5 pt-6 pb-16 text-white shadow-lg">
        <div aria-hidden className="eai-sun absolute -top-10 -right-10 size-36 rounded-full bg-sun/85" />
        <div aria-hidden className="eai-palm absolute right-3 bottom-6 origin-bottom text-6xl drop-shadow-lg sm:right-8 sm:text-7xl">
          🌴
        </div>
        <div aria-hidden className="eai-wave eai-wave-move absolute inset-x-0 bottom-0 h-20" />
        <p className="relative text-sm font-bold text-white/85">Verão na Baixada ☀️</p>
        <h1 className="relative mt-1 text-3xl leading-tight font-extrabold">
          Onde tá bombando
          <br />
          <span className="underline decoration-sun decoration-4 underline-offset-[6px]">
            {city ? `em ${cityName(city)}` : "agora?"}
          </span>
        </h1>
        <p className="relative mt-2 max-w-sm text-sm text-white/90">
          Festas, points e eventos de Santos, São Vicente, Praia Grande e Guarujá. Quem tá lá avisa como tá.
        </p>

        <div className="relative mt-4 flex flex-wrap gap-2">
          {hot.length > 0 && <Stat value={hot.length} label="bombando agora" emoji="🔥" pulse />}
          {today.length > 0 && (
            <Stat value={today.length} label={today.length === 1 ? "evento hoje" : "eventos hoje"} emoji="📅" />
          )}
          <Stat value={places.length} label="points" emoji="📍" />
        </div>

        <div className="relative mt-4 flex gap-2">
          <Link
            href="/mapa"
            className="rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-sea-dark shadow-lg active:translate-y-px"
          >
            🗺️ Ver no mapa
          </Link>
          <Link
            href="/criar/evento"
            className="rounded-2xl bg-white/20 px-4 py-2.5 text-sm font-extrabold text-white ring-1 ring-white/50 backdrop-blur active:translate-y-px"
          >
            📣 Divulgar
          </Link>
        </div>
      </section>

      <FilterBar city={city} vibe={vibe} />

      <section>
        <SectionTitle title="🔥 Bombando agora" />
        {hot.length ? (
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {hot.map((h) => (
              <HotCard key={h.hotKey} href={h.href} id={h.id} title={h.title} subtitle={h.subtitle} imageUrl={h.imageUrl} emoji={h.emoji} status={h.status} />
            ))}
          </div>
        ) : (
          <EmptyState
            emoji="📣"
            text="Ninguém avisou ainda como tá. Tá num point? Abre ele aqui e conta pra galera em 1 toque."
          />
        )}
      </section>

      <section>
        <SectionTitle title="📅 Hoje" action={{ href: "/criar/evento", label: "+ Divulgar evento" }} />
        {today.length ? (
          <div className="space-y-2.5">
            {today.map((e) => (
              <EventCard key={e.id} event={e} status={live.get(`event:${e.id}`)} />
            ))}
          </div>
        ) : (
          <EmptyState emoji="🎈" text="Nenhum evento hoje por aqui ainda. Sabe de algum? Divulga!" />
        )}
      </section>

      {next.length > 0 && (
        <section>
          <SectionTitle title="🗓️ Próximos dias" />
          <div className="space-y-2.5">
            {next.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle title="📍 Points" action={{ href: "/criar/point", label: "+ Sugerir point" }} />
        {placesByLive.length ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {placesByLive.slice(0, 40).map((p) => (
              <PlaceCard key={p.id} place={p} status={live.get(`place:${p.id}`)} />
            ))}
          </div>
        ) : (
          <EmptyState emoji="🏖️" text="Nenhum point com esse filtro." />
        )}
        {placesByLive.length > 40 && (
          <Link href="/mapa" className="mt-3 block text-center text-sm font-bold text-sea">
            Ver todos no mapa →
          </Link>
        )}
      </section>
    </div>
  );
}

function Stat({ value, label, emoji, pulse = false }: { value: number; label: string; emoji: string; pulse?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-white/95 py-1 pr-3 pl-1.5 text-xs font-bold text-ink shadow">
      <span aria-hidden className={`grid size-6 place-items-center rounded-full bg-sand-200 ${pulse ? "eai-live" : ""}`}>
        {emoji}
      </span>
      <b className="text-sm">{value}</b> {label}
    </span>
  );
}

function SectionTitle({ title, action }: { title: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {action && (
        <Link href={action.href} className="text-sm font-bold text-sea">
          {action.label}
        </Link>
      )}
    </div>
  );
}

function EmptyState({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-sand-200 p-4 text-sm text-ink-soft">
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <p>{text}</p>
    </div>
  );
}

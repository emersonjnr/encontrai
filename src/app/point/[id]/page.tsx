import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover, EventCard } from "@/components/Cards";
import { MapView } from "@/components/map";
import { ShareButtons } from "@/components/ShareButtons";
import { StatusVote } from "@/components/StatusVote";
import { PLACE_CATEGORIES, VIBES, cityName, statusFromLevel } from "@/lib/constants";
import { getCurrentUser, getEventsAtPlace, getLiveStatuses, getPlace } from "@/lib/data";
import { mapsDirectionsUrl } from "@/lib/format";
import { moderate } from "@/app/actions";

export async function generateMetadata({ params }: PageProps<"/point/[id]">): Promise<Metadata> {
  const { id } = await params;
  const place = await getPlace(id);
  if (!place || place.status !== "approved") return { title: "Point" };
  const description = `${PLACE_CATEGORIES[place.category]?.name} em ${cityName(place.city)}. Veja como tá agora, avisado por quem tá lá.`;
  return {
    title: place.name,
    description,
    openGraph: { title: place.name, description, ...(place.image_url ? { images: [{ url: place.image_url }] } : {}) },
  };
}

export default async function PlacePage({ params, searchParams }: PageProps<"/point/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const [place, user, live] = await Promise.all([getPlace(id), getCurrentUser(), getLiveStatuses()]);
  if (!place) notFound();

  const cat = PLACE_CATEGORIES[place.category];
  const status = live.get(`place:${place.id}`);
  const events = place.status === "approved" ? await getEventsAtPlace(place.id) : [];

  return (
    <article className="space-y-5">
      {sp.novo && (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm ring-1 ring-emerald-200">
          <p className="font-bold text-emerald-900">🙌 Valeu pela dica!</p>
          <p className="text-emerald-900/80">
            {place.status === "approved" ? "O point já está no ar." : "Ele aparece pra todo mundo assim que for aprovado."}
          </p>
        </div>
      )}
      {place.status !== "approved" && (
        <div className="rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
          {place.status === "pending" ? "⏳ Em análise" : "❌ Não aprovado"}
        </div>
      )}

      <div className="-mx-4 sm:mx-0">
        <Cover id={place.id} imageUrl={place.image_url} emoji={cat?.emoji ?? "📍"} className="h-48 w-full sm:rounded-3xl" />
      </div>

      <header>
        <span className="rounded-full bg-sea-light px-2.5 py-0.5 text-xs font-bold text-sea-dark">
          {cat?.emoji} {cat?.name}
        </span>
        <h1 className="mt-2 text-2xl leading-tight font-extrabold">{place.name}</h1>
        <p className="text-ink-soft">
          {place.address ? `${place.address} · ` : ""}
          {cityName(place.city)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {VIBES.filter((v) => place.vibes.includes(v.slug)).map((v) => (
            <span key={v.slug} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-sand-200">
              {v.emoji} {v.name}
            </span>
          ))}
          {place.instagram && (
            <a
              href={`https://instagram.com/${place.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-sea ring-1 ring-sand-200"
            >
              📸 @{place.instagram}
            </a>
          )}
        </div>
      </header>

      {place.status === "approved" && (
        <StatusVote type="place" id={place.id} name={place.name} status={status} canVote />
      )}

      {place.description && <p className="text-ink/90">{place.description}</p>}

      {events.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-extrabold">Eventos aqui</h2>
          <div className="space-y-2.5">
            {events.map((e) => (
              <EventCard key={e.id} event={e} status={live.get(`event:${e.id}`)} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <MapView
          className="h-52"
          center={[place.lat, place.lng]}
          zoom={15}
          fit={false}
          markers={[{ id: place.id, lat: place.lat, lng: place.lng, emoji: cat?.emoji ?? "📍", title: place.name, href: `/point/${place.id}` }]}
        />
        <a
          href={mapsDirectionsUrl(place.lat, place.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl bg-ink px-4 py-3 text-center font-bold text-white"
        >
          🧭 Como chegar
        </a>
      </section>

      {place.status === "approved" && (
        <>
          <ShareButtons
            path={`/point/${place.id}`}
            inviteText={`${cat?.emoji ?? "📍"} Bora pro ${place.name} (${cityName(place.city)})?${status ? ` Tá ${statusFromLevel(status.level).label.toLowerCase()} agora!` : ""}`}
            askText={`Alguém tá no ${place.name}? Avisa como tá em 1 toque:`}
          />
          <Link
            href={`/criar/evento?point=${place.id}`}
            className="block rounded-xl bg-white px-4 py-3 text-center font-bold ring-1 ring-sand-200"
          >
            ➕ Divulgar um evento aqui
          </Link>
        </>
      )}

      {user?.isAdmin && (
        <section className="flex flex-wrap gap-2 rounded-2xl bg-white p-3 ring-1 ring-sand-200">
          <Link href={`/admin/point/${place.id}`} className="rounded-full bg-ink px-3 py-1.5 text-sm font-bold text-white">
            Editar
          </Link>
          {place.status !== "approved" ? (
            <form action={moderate.bind(null, "place", place.id, "approved")}>
              <button className="rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white">Aprovar</button>
            </form>
          ) : (
            <form action={moderate.bind(null, "place", place.id, "rejected")}>
              <button className="rounded-full bg-amber-500 px-3 py-1.5 text-sm font-bold text-white">Despublicar</button>
            </form>
          )}
        </section>
      )}
    </article>
  );
}

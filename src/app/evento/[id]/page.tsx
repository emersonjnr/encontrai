import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover, NowBadge } from "@/components/Cards";
import { GoingButton } from "@/components/GoingButton";
import { MapView } from "@/components/map";
import { ShareButtons } from "@/components/ShareButtons";
import { StatusVote } from "@/components/StatusVote";
import { EVENT_CATEGORIES, VIBES, cityName } from "@/lib/constants";
import { getCurrentUser, getEvent, getLiveStatuses, isGoing } from "@/lib/data";
import { canVoteEvent, hasEnded, eventWhen, isHappeningNow, mapsDirectionsUrl } from "@/lib/format";
import { deleteMyEvent, moderate } from "@/app/actions";

export async function generateMetadata({ params }: PageProps<"/evento/[id]">): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event || event.status !== "approved") return { title: "Evento" };
  const where = event.venue_name || event.place?.name;
  const description = `${eventWhen(event.starts_at, event.ends_at)}${where ? ` · ${where}` : ""} · ${cityName(event.city)}. Confirma presença e vê como tá!`;
  return {
    title: event.title,
    description,
    openGraph: {
      title: event.title,
      description,
      ...(event.image_url ? { images: [{ url: event.image_url }] } : {}),
    },
  };
}

export default async function EventPage({ params, searchParams }: PageProps<"/evento/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const [event, user, live] = await Promise.all([getEvent(id), getCurrentUser(), getLiveStatuses()]);
  if (!event) notFound();

  const cat = EVENT_CATEGORIES[event.category];
  const where = event.venue_name || event.place?.name;
  const going = user ? await isGoing(event.id, user.id) : false;
  const status = live.get(`event:${event.id}`);
  const ended = hasEnded(event.ends_at);
  const voteOpen = canVoteEvent(event.starts_at, event.ends_at);
  const isOwner = user?.id === event.created_by;

  return (
    <article className="space-y-5">
      {sp.novo && (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm ring-1 ring-emerald-200">
          <p className="font-bold text-emerald-900">🎉 Evento enviado!</p>
          <p className="text-emerald-900/80">Ele aparece pra todo mundo assim que for aprovado (geralmente rapidinho).</p>
        </div>
      )}
      {event.status !== "approved" && (
        <div className="rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
          {event.status === "pending" ? "⏳ Em análise: só você está vendo este evento." : "❌ Este evento não foi aprovado."}
        </div>
      )}

      <div className="-mx-4 sm:mx-0">
        <Cover id={event.id} imageUrl={event.image_url} emoji={cat?.emoji ?? "🎉"} className="h-52 w-full sm:rounded-3xl" />
      </div>

      <header>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sea-light px-2.5 py-0.5 text-xs font-bold text-sea-dark">
            {cat?.emoji} {cat?.name}
          </span>
          {isHappeningNow(event.starts_at, event.ends_at) && <NowBadge />}
          {ended && <span className="rounded-full bg-sand-200 px-2.5 py-0.5 text-xs font-bold">Já acabou</span>}
        </div>
        <h1 className="mt-2 text-2xl leading-tight font-extrabold">{event.title}</h1>
        <p className="mt-1 font-bold text-coral">{eventWhen(event.starts_at, event.ends_at)}</p>
        <p className="text-ink-soft">
          {event.place ? (
            <Link href={`/point/${event.place.id}`} className="font-semibold text-sea underline-offset-2 hover:underline">
              {where}
            </Link>
          ) : (
            where
          )}
          {where ? " · " : ""}
          {cityName(event.city)}
        </p>
        {event.address && <p className="text-sm text-ink-soft">{event.address}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {event.price && <Tag>💸 {event.price}</Tag>}
          {VIBES.filter((v) => event.vibes.includes(v.slug)).map((v) => (
            <Tag key={v.slug}>
              {v.emoji} {v.name}
            </Tag>
          ))}
        </div>
      </header>

      {event.status === "approved" && !ended && (
        <GoingButton eventId={event.id} initialGoing={going} initialCount={event.going_count} loggedIn={Boolean(user)} />
      )}

      {event.status === "approved" && (
        <StatusVote
          type="event"
          id={event.id}
          name={event.title}
          status={status}
          canVote={voteOpen}
          closedMessage={
            ended
              ? "Esse evento já acabou."
              : "No dia, a partir de 2h antes do início, quem estiver lá pode avisar se tá tranquilo, movimentado ou bombando."
          }
        />
      )}

      {event.description && (
        <section>
          <h2 className="mb-1 text-lg font-extrabold">Sobre</h2>
          <p className="whitespace-pre-line text-ink/90">{event.description}</p>
        </section>
      )}

      {event.link && (
        <a
          href={event.link}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="block rounded-xl bg-white px-4 py-3 text-center font-bold text-sea ring-1 ring-sand-200"
        >
          🎟️ Ingressos / mais informações
        </a>
      )}

      <section className="space-y-2">
        <MapView
          className="h-52"
          center={[event.lat, event.lng]}
          zoom={15}
          fit={false}
          markers={[{ id: event.id, lat: event.lat, lng: event.lng, emoji: cat?.emoji ?? "🎉", title: event.title, href: `/evento/${event.id}` }]}
        />
        <a
          href={mapsDirectionsUrl(event.lat, event.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl bg-ink px-4 py-3 text-center font-bold text-white"
        >
          🧭 Como chegar
        </a>
      </section>

      {event.status === "approved" && (
        <ShareButtons
          path={`/evento/${event.id}`}
          inviteText={`${cat?.emoji ?? "🎉"} Bora? ${event.title}, ${eventWhen(event.starts_at)}${where ? ` no ${where}` : ""} (${cityName(event.city)}). Confirma aqui:`}
          askText={`Alguém tá no ${event.title}? Avisa como tá em 1 toque:`}
        />
      )}

      {(isOwner || user?.isAdmin) && (
        <section className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-sand-200">
          <p className="text-sm font-bold">Gerenciar</p>
          <div className="flex flex-wrap gap-2">
            {user?.isAdmin && event.status !== "approved" && (
              <form action={moderate.bind(null, "event", event.id, "approved")}>
                <button className="rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white">Aprovar</button>
              </form>
            )}
            {user?.isAdmin && event.status === "approved" && (
              <form action={moderate.bind(null, "event", event.id, "rejected")}>
                <button className="rounded-full bg-amber-500 px-3 py-1.5 text-sm font-bold text-white">Despublicar</button>
              </form>
            )}
            <form action={deleteMyEvent.bind(null, event.id)}>
              <button className="rounded-full bg-rose-600 px-3 py-1.5 text-sm font-bold text-white">Excluir evento</button>
            </form>
          </div>
        </section>
      )}
    </article>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-sand-200">{children}</span>;
}

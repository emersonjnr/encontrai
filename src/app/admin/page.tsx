import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { moderate } from "@/app/actions";
import { EVENT_CATEGORIES, PLACE_CATEGORIES, cityName } from "@/lib/constants";
import { getCurrentUser, getPendingQueue } from "@/lib/data";
import { eventWhen, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Moderação", robots: { index: false } };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/admin");
  if (!user.isAdmin) notFound();
  const { events, places } = await getPendingQueue();

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">🛡️ Moderação</h1>
        <Link href="/criar/point" className="rounded-full bg-coral px-3 py-1.5 text-sm font-bold text-white">
          + Cadastrar point
        </Link>
      </header>

      <section>
        <h2 className="mb-2 text-lg font-extrabold">Eventos esperando ({events.length})</h2>
        {events.length === 0 && <p className="text-sm text-ink-soft">Nada na fila 🎉</p>}
        <div className="space-y-3">
          {events.map((e) => (
            <div key={e.id} className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-sand-200">
              <Link href={`/evento/${e.id}`} className="block">
                <p className="text-xs font-bold text-coral uppercase">{eventWhen(e.starts_at, e.ends_at)}</p>
                <p className="font-bold">
                  {EVENT_CATEGORIES[e.category]?.emoji} {e.title}
                </p>
                <p className="text-sm text-ink-soft">
                  {e.venue_name || e.place?.name} · {cityName(e.city)} · enviado {timeAgo(e.created_at)}
                </p>
                {e.description && <p className="mt-1 line-clamp-3 text-sm">{e.description}</p>}
                {e.link && <p className="mt-1 truncate text-xs text-sea">{e.link}</p>}
              </Link>
              <Decision kind="event" id={e.id} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold">Points sugeridos ({places.length})</h2>
        {places.length === 0 && <p className="text-sm text-ink-soft">Nada na fila 🎉</p>}
        <div className="space-y-3">
          {places.map((p) => (
            <div key={p.id} className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-sand-200">
              <Link href={`/point/${p.id}`} className="block">
                <p className="font-bold">
                  {PLACE_CATEGORIES[p.category]?.emoji} {p.name}
                </p>
                <p className="text-sm text-ink-soft">
                  {cityName(p.city)} · enviado {timeAgo(p.created_at)}
                </p>
                {p.description && <p className="mt-1 line-clamp-3 text-sm">{p.description}</p>}
              </Link>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/point/${p.id}`} className="rounded-full bg-ink px-3 py-1.5 text-sm font-bold text-white">
                  Revisar/editar
                </Link>
                <Decision kind="place" id={p.id} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Decision({ kind, id }: { kind: "event" | "place"; id: string }) {
  return (
    <div className="flex gap-2">
      <form action={moderate.bind(null, kind, id, "approved")}>
        <button className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-bold text-white">Aprovar</button>
      </form>
      <form action={moderate.bind(null, kind, id, "rejected")}>
        <button className="rounded-full bg-rose-600 px-4 py-1.5 text-sm font-bold text-white">Recusar</button>
      </form>
    </div>
  );
}

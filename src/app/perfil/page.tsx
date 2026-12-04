import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EventCard } from "@/components/Cards";
import { getCurrentUser, getMyEvents, getMyGoingEvents } from "@/lib/data";
import { signOut } from "@/app/actions";

export const metadata: Metadata = { title: "Meu perfil" };

const STATUS_LABEL = { pending: "⏳ Em análise", approved: "✅ Publicado", rejected: "❌ Não aprovado" } as const;

export default async function PerfilPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/perfil");
  const [mine, going] = await Promise.all([getMyEvents(user.id), getMyGoingEvents(user.id)]);

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="size-14 rounded-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="grid size-14 place-items-center rounded-full bg-sea text-xl font-bold text-white">{user.name[0]?.toUpperCase()}</span>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold">{user.name}</h1>
          <p className="truncate text-sm text-ink-soft">{user.email}</p>
        </div>
      </header>

      {user.isAdmin && (
        <Link href="/admin" className="block rounded-2xl bg-ink p-4 font-bold text-white">
          🛡️ Painel de moderação →
        </Link>
      )}

      <section>
        <h2 className="mb-2 text-lg font-extrabold">🙋 Eventos que eu vou</h2>
        {going.length ? (
          <div className="space-y-2.5">
            {going.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">
            Nenhum ainda. <Link href="/" className="font-bold text-sea">Bora achar um rolê →</Link>
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold">📣 Eventos que eu divulguei</h2>
        {mine.length ? (
          <div className="space-y-2.5">
            {mine.map((e) => (
              <div key={e.id}>
                <p className="mb-1 text-xs font-bold text-ink-soft">{STATUS_LABEL[e.status]}</p>
                <EventCard event={e} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">
            Nenhum ainda. <Link href="/criar/evento" className="font-bold text-sea">Divulgar evento →</Link>
          </p>
        )}
      </section>

      <form action={signOut}>
        <button className="w-full rounded-xl bg-white px-4 py-3 font-bold ring-1 ring-sand-200">Sair</button>
      </form>

      <p className="text-center text-xs text-ink-soft">
        <Link href="/privacidade" className="underline">Privacidade</Link> · <Link href="/termos" className="underline">Termos</Link>
      </p>
    </div>
  );
}

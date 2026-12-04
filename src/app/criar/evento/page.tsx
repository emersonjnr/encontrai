import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EventForm } from "@/components/EventForm";
import { getCurrentUser, getPlaceOptions, isUuid } from "@/lib/data";
import { spDateKey } from "@/lib/format";

export const metadata: Metadata = { title: "Divulgar evento" };

export default async function CriarEventoPage({ searchParams }: PageProps<"/criar/evento">) {
  const sp = await searchParams;
  const preset = typeof sp.point === "string" && isUuid(sp.point) ? sp.point : undefined;
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(`/criar/evento${preset ? `?point=${preset}` : ""}`)}`);
  const places = await getPlaceOptions();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Divulgar evento</h1>
        <p className="text-sm text-ink-soft">Leva 1 minuto. Quanto mais detalhe, mais gente vai.</p>
      </div>
      <EventForm userId={user.id} places={places} today={spDateKey(new Date())} presetPlaceId={preset} />
    </div>
  );
}

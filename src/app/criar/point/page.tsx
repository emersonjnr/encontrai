import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PlaceForm } from "@/components/PlaceForm";
import { createPlace } from "@/app/actions";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = { title: "Sugerir point" };

export default async function CriarPointPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/criar/point");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">{user.isAdmin ? "Cadastrar point" : "Sugerir um point"}</h1>
        <p className="text-sm text-ink-soft">Bar, quiosque, balada, praia… onde a galera tem que ir?</p>
      </div>
      <PlaceForm
        action={createPlace}
        userId={user.id}
        submitLabel={user.isAdmin ? "Publicar point" : "Enviar sugestão"}
        note={user.isAdmin ? "Você é admin: o point já entra publicado." : "A gente confere antes de publicar."}
      />
    </div>
  );
}

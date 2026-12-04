import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PlaceForm } from "@/components/PlaceForm";
import { updatePlace } from "@/app/actions";
import { getCurrentUser, getPlace } from "@/lib/data";

export const metadata: Metadata = { title: "Editar point", robots: { index: false } };

export default async function EditPointPage({ params }: PageProps<"/admin/point/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=/admin/point/${id}`);
  if (!user.isAdmin) notFound();
  const place = await getPlace(id);
  if (!place) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Editar point</h1>
      <PlaceForm action={updatePlace.bind(null, place.id)} userId={user.id} place={place} submitLabel="Salvar alterações" />
    </div>
  );
}

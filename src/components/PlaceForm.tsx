"use client";

import { useActionState, useState, useTransition } from "react";
import type { FormState } from "@/app/actions";
import { CITIES, PLACE_CATEGORIES, REGION_CENTER } from "@/lib/constants";
import type { Place } from "@/lib/types";
import { ChoiceChips, Field, FormError, SubmitButton, VibeChips, inputCls, submitWithoutReset } from "./form";
import { ImageUpload } from "./ImageUpload";
import { LocationPicker } from "./map";

export function PlaceForm({
  action,
  userId,
  place,
  submitLabel,
  note,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  userId: string;
  place?: Place;
  submitLabel: string;
  note?: string;
}) {
  const [state, dispatch, isPending] = useActionState<FormState, FormData>(action, undefined);
  const [transitioning, startTransition] = useTransition();
  const [city, setCity] = useState<string>(place?.city ?? "");
  const focus = CITIES.find((c) => c.slug === city)?.center ?? REGION_CENTER;

  return (
    <form onSubmit={submitWithoutReset(dispatch, startTransition)} className="space-y-5">
      <Field label="Nome do lugar *">
        <input name="name" required minLength={2} maxLength={80} defaultValue={place?.name} placeholder="Ex: Bar do Canal 4" className={inputCls} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-bold">Tipo *</span>
        <ChoiceChips
          name="category"
          required
          defaultValue={place?.category}
          options={Object.entries(PLACE_CATEGORIES).map(([value, c]) => ({ value, label: `${c.emoji} ${c.name}` }))}
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-bold">É a cara de quem?</span>
        <VibeChips defaultValue={place?.vibes} />
      </div>

      <Field label="Cidade *">
        <select name="city" required value={city} onChange={(e) => setCity(e.target.value)} className={inputCls}>
          <option value="" disabled>
            Escolhe…
          </option>
          {CITIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-bold">Onde fica? *</span>
        <LocationPicker focus={focus} initial={place ? { lat: place.lat, lng: place.lng } : null} />
      </div>

      <Field label="Endereço">
        <input name="address" maxLength={200} defaultValue={place?.address ?? ""} placeholder="Av. da Praia, 123" className={inputCls} />
      </Field>

      <Field label="Por que vale a pena?">
        <textarea
          name="description"
          rows={3}
          maxLength={600}
          defaultValue={place?.description ?? ""}
          placeholder="Música ao vivo, pé na areia, bom pra criança…"
          className={inputCls}
        />
      </Field>

      <Field label="Instagram">
        <input name="instagram" maxLength={100} defaultValue={place?.instagram ?? ""} placeholder="@obar" className={inputCls} />
      </Field>

      <ImageUpload userId={userId} initialUrl={place?.image_url} />

      <FormError error={state?.error} />
      <SubmitButton pending={isPending || transitioning}>{submitLabel}</SubmitButton>
      {note && <p className="text-center text-xs text-ink-soft">{note}</p>}
    </form>
  );
}

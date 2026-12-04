"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { createEvent, type FormState } from "@/app/actions";
import { CITIES, EVENT_CATEGORIES, REGION_CENTER, cityName } from "@/lib/constants";
import type { Place } from "@/lib/types";
import { ChoiceChips, Field, FormError, SubmitButton, VibeChips, inputCls, submitWithoutReset } from "./form";
import { ImageUpload } from "./ImageUpload";
import { LocationPicker } from "./map";

type PlaceOption = Pick<Place, "id" | "name" | "city" | "lat" | "lng" | "category">;

export function EventForm({ userId, places, today, presetPlaceId }: { userId: string; places: PlaceOption[]; today: string; presetPlaceId?: string }) {
  const [state, dispatch, isPending] = useActionState<FormState, FormData>(createEvent, undefined);
  const [transitioning, startTransition] = useTransition();
  const [mode, setMode] = useState<"point" | "outro">(presetPlaceId || places.length ? "point" : "outro");
  const [city, setCity] = useState<string>("");
  const pending = isPending || transitioning;

  const grouped = useMemo(
    () => CITIES.map((c) => ({ city: c, items: places.filter((p) => p.city === c.slug) })).filter((g) => g.items.length),
    [places],
  );
  const focus = CITIES.find((c) => c.slug === city)?.center ?? REGION_CENTER;

  return (
    <form onSubmit={submitWithoutReset(dispatch, startTransition)} className="space-y-5">
      <Field label="Nome do evento *">
        <input name="title" required minLength={3} maxLength={90} placeholder="Ex: Luau na Pitangueiras" className={inputCls} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-bold">Tipo *</span>
        <ChoiceChips
          name="category"
          required
          options={Object.entries(EVENT_CATEGORIES).map(([value, c]) => ({ value, label: `${c.emoji} ${c.name}` }))}
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-bold">É a cara de quem?</span>
        <VibeChips />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Dia *">
          <input type="date" name="date" required min={today} defaultValue={today} className={inputCls} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Começa *">
            <input type="time" name="start_time" required defaultValue="20:00" className={`${inputCls} px-2`} />
          </Field>
          <Field label="Termina">
            <input type="time" name="end_time" className={`${inputCls} px-2`} />
          </Field>
        </div>
      </div>

      <fieldset className="space-y-3 rounded-2xl bg-white/60 p-3 ring-1 ring-sand-200">
        <legend className="px-1 text-sm font-bold">Onde vai ser? *</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["point", "outro"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              disabled={m === "point" && !places.length}
              className={`rounded-xl px-3 py-2 text-sm font-bold ring-1 disabled:opacity-40 ${
                mode === m ? "bg-ink text-white ring-ink" : "bg-white ring-sand-200"
              }`}
            >
              {m === "point" ? "Num point do app" : "Outro lugar"}
            </button>
          ))}
        </div>

        {mode === "point" ? (
          <select name="place_id" required defaultValue={presetPlaceId ?? ""} className={inputCls}>
            <option value="" disabled>
              Escolhe o point…
            </option>
            {grouped.map((g) => (
              <optgroup key={g.city.slug} label={g.city.name}>
                {g.items.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        ) : (
          <>
            <select name="city" required value={city} onChange={(e) => setCity(e.target.value)} className={inputCls}>
              <option value="" disabled>
                Cidade…
              </option>
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {cityName(c.slug)}
                </option>
              ))}
            </select>
            <input name="venue_name" maxLength={80} placeholder="Nome do local (ex: Quiosque do Zé)" className={inputCls} />
            <input name="address" maxLength={200} placeholder="Endereço ou referência (ex: em frente ao canal 3)" className={inputCls} />
            <LocationPicker focus={focus} />
          </>
        )}
      </fieldset>

      <Field label="Conta mais sobre o evento">
        <textarea
          name="description"
          rows={4}
          maxLength={1500}
          placeholder="Atrações, o que levar, se tem estacionamento, se aceita criança…"
          className={inputCls}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Preço">
          <input name="price" maxLength={60} placeholder="Grátis / R$ 30" className={inputCls} />
        </Field>
        <Field label="Link (ingresso/Insta)">
          <input name="link" maxLength={300} inputMode="url" placeholder="instagram.com/..." className={inputCls} />
        </Field>
      </div>

      <ImageUpload userId={userId} />

      <FormError error={state?.error} />
      <SubmitButton pending={pending}>Enviar evento</SubmitButton>
      <p className="text-center text-xs text-ink-soft">
        A gente dá uma olhada rápida antes de publicar, pra evitar golpe e evento falso.
      </p>
    </form>
  );
}

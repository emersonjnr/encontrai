"use client";

import { VIBES } from "@/lib/constants";

export const inputCls =
  "w-full rounded-xl border-0 bg-white px-3.5 py-3 text-base ring-1 ring-sand-200 outline-none placeholder:text-ink-soft/60 focus:ring-2 focus:ring-sea";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

export function ChoiceChips({
  name,
  options,
  multiple = false,
  defaultValue,
  required,
}: {
  name: string;
  options: { value: string; label: string }[];
  multiple?: boolean;
  defaultValue?: string | string[];
  required?: boolean;
}) {
  const defaults = Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : [];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input
            type={multiple ? "checkbox" : "radio"}
            name={name}
            value={o.value}
            defaultChecked={defaults.includes(o.value)}
            required={!multiple && required}
            className="peer sr-only"
          />
          <span className="block rounded-full bg-white px-3.5 py-2 text-sm font-semibold ring-1 ring-sand-200 peer-checked:bg-ink peer-checked:text-white peer-checked:ring-ink peer-focus-visible:ring-2 peer-focus-visible:ring-sea">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function VibeChips({ defaultValue }: { defaultValue?: string[] }) {
  return (
    <ChoiceChips
      name="vibes"
      multiple
      defaultValue={defaultValue}
      options={VIBES.map((v) => ({ value: v.slug, label: `${v.emoji} ${v.name}` }))}
    />
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-coral px-4 py-3.5 text-base font-extrabold text-white shadow-lg shadow-coral/25 hover:bg-coral-dark disabled:opacity-60"
    >
      {pending ? "Enviando…" : children}
    </button>
  );
}

export function FormError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-coral-dark ring-1 ring-rose-200">
      {error}
    </p>
  );
}

/** Submete sem resetar o formulário (o React reseta quando usa action={}) */
export function submitWithoutReset(dispatch: (fd: FormData) => void, startTransition: (cb: () => void) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}

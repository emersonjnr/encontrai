"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

async function shrink(file: File, max = 1280): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("falha ao converter"))), "image/jpeg", 0.82),
  );
}

export function ImageUpload({ userId, initialUrl, label = "Foto de capa (opcional)" }: { userId: string; initialUrl?: string | null; label?: string }) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Escolhe uma imagem.");
    setError(null);
    setBusy(true);
    try {
      const blob = await shrink(file);
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.jpg`;
      const { error: upErr } = await supabase.storage.from("covers").upload(path, blob, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
      });
      if (upErr) throw upErr;
      setUrl(supabase.storage.from("covers").getPublicUrl(path).data.publicUrl);
    } catch {
      setError("Não deu pra enviar a foto. Tenta outra.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-bold">{label}</span>
      {url ? (
        <div className="relative">
          <img src={url} alt="Prévia da capa" className="h-44 w-full rounded-xl object-cover" />
          <button
            type="button"
            onClick={() => setUrl("")}
            className="absolute top-2 right-2 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white"
          >
            Trocar
          </button>
        </div>
      ) : (
        <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sand-200 bg-white text-sm font-semibold text-ink-soft hover:border-sea">
          {busy ? "Enviando…" : "📷 Toque pra escolher uma foto"}
          <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={onChange} disabled={busy} />
        </label>
      )}
      {error && <p className="mt-1 text-sm font-semibold text-coral-dark">{error}</p>}
      <input type="hidden" name="image_url" value={url} />
    </div>
  );
}

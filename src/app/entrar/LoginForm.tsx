"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { inputCls } from "@/components/form";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function google() {
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
    if (error) {
      setError("Login com Google indisponível agora. Tenta pelo e-mail.");
      setBusy(false);
    }
  }

  async function magicLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    setBusy(false);
    if (error) setError("Não deu pra enviar o e-mail. Confere o endereço ou tenta daqui a pouco.");
    else setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-2xl bg-sea-light p-5 text-center">
        <p className="text-3xl">📬</p>
        <p className="mt-2 font-bold text-sea-dark">Te mandamos um link no e-mail!</p>
        <p className="mt-1 text-sm text-sea-dark/80">
          Abre o e-mail <b>{email}</b> neste mesmo celular e toca no link. (Olha o spam também.)
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={google}
        disabled={busy}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3.5 font-bold ring-1 ring-sand-200 hover:ring-ink/30 disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
        </svg>
        Entrar com Google
      </button>

      <div className="flex items-center gap-3 text-xs font-semibold text-ink-soft">
        <span className="h-px flex-1 bg-sand-200" /> ou <span className="h-px flex-1 bg-sand-200" />
      </div>

      <form onSubmit={magicLink} className="space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          autoComplete="email"
          className={inputCls}
        />
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-ink px-4 py-3.5 font-bold text-white disabled:opacity-60">
          {busy ? "Enviando…" : "Receber link de acesso por e-mail"}
        </button>
      </form>
      {error && <p className="text-center text-sm font-semibold text-coral-dark">{error}</p>}
    </div>
  );
}

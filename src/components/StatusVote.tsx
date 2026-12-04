"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { castVote } from "@/app/actions";
import { STATUS_LEVELS, statusFromLevel } from "@/lib/constants";
import type { LiveStatus } from "@/lib/types";
import { StatusPill } from "./Cards";
import { whatsappUrl } from "./share";

type Props = {
  type: "place" | "event";
  id: string;
  name: string;
  status?: LiveStatus;
  canVote: boolean;
  closedMessage?: string;
};

export function StatusVote({ type, id, name, status, canVote, closedMessage }: Props) {
  const router = useRouter();
  const storageKey = `eai-vote:${type}:${id}`;
  const [mine, setMine] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [justVoted, setJustVoted] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const { level, at } = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lendo do localStorage depois de montar
        if (Date.now() - at < 30 * 60e3) setMine(level);
      }
    } catch {}
  }, [storageKey]);

  function vote(level: number) {
    setMessage(null);
    start(async () => {
      const res = await castVote(type, id, level);
      if (res.ok) {
        setMine(level);
        setJustVoted(true);
        try {
          localStorage.setItem(storageKey, JSON.stringify({ level, at: Date.now() }));
        } catch {}
        router.refresh();
      } else {
        setMessage(res.message ?? "Não deu certo.");
      }
    });
  }

  const shareLevel = mine ? STATUS_LEVELS[mine - 1] : status ? statusFromLevel(status.level) : null;
  const pageUrl = typeof window !== "undefined" ? window.location.href.split("#")[0].split("?")[0] : "";

  return (
    <section id="como-ta" className="scroll-mt-20 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand-200">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold">Como tá agora?</h2>
          <p className="text-sm text-ink-soft">
            {status ? "Segundo quem tá lá:" : "Ninguém avisou ainda. Seja o primeiro!"}
          </p>
        </div>
        {status && <StatusPill status={status} />}
      </div>

      {canVote ? (
        <>
          <p className="mt-3 text-sm font-semibold">Tá aí? Conta pra galera em 1 toque:</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {STATUS_LEVELS.map((s) => (
              <button
                key={s.level}
                type="button"
                disabled={pending}
                onClick={() => vote(s.level)}
                aria-pressed={mine === s.level}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2 py-3 ring-1 transition active:scale-95 disabled:opacity-60 ${
                  mine === s.level ? `${s.className} ring-2` : "bg-sand ring-sand-200 hover:ring-ink/30"
                }`}
              >
                <span className="text-2xl" aria-hidden>
                  {s.emoji}
                </span>
                <span className="text-sm font-bold">{s.label}</span>
                <span className="text-[11px] leading-tight text-ink-soft">{s.hint}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-soft">Não precisa de cadastro. Seu aviso some depois de 2 horas.</p>
        </>
      ) : (
        <p className="mt-3 rounded-xl bg-sand p-3 text-sm text-ink-soft">{closedMessage}</p>
      )}

      {message && <p className="mt-2 text-sm font-semibold text-coral-dark">{message}</p>}

      {justVoted && shareLevel && (
        <div className="mt-3 rounded-xl bg-sea-light p-3">
          <p className="text-sm font-bold text-sea-dark">Valeu! 🙌 Você ajudou quem tá decidindo pra onde ir.</p>
          <a
            href={whatsappUrl(`${shareLevel.emoji} Tá ${shareLevel.label.toLowerCase()} no ${name} agora! Vê como tá e avisa também: ${pageUrl}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-whats px-4 py-2.5 text-sm font-bold text-white"
          >
            Avisar no grupo do WhatsApp
          </a>
        </div>
      )}
    </section>
  );
}

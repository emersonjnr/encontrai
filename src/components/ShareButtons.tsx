"use client";

import { useState } from "react";
import { whatsappUrl } from "./share";

/**
 * inviteText: convite ("Bora?")
 * askText: pedido pra quem tá lá avisar como tá (leva direto pro "Como tá?")
 */
export function ShareButtons({ path, inviteText, askText }: { path: string; inviteText: string; askText?: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;

  function open(text: string, hash = "") {
    window.open(whatsappUrl(`${text} ${url()}${hash}`), "_blank", "noopener,noreferrer");
  }

  async function copy() {
    try {
      if (navigator.share) {
        await navigator.share({ url: url(), text: inviteText });
        return;
      }
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => open(inviteText)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-whats px-4 py-3 font-bold text-white active:scale-[0.98]"
      >
        <WhatsIcon /> Chamar a galera no WhatsApp
      </button>
      <div className="grid grid-cols-2 gap-2">
        {askText && (
          <button
            type="button"
            onClick={() => open(askText, "#como-ta")}
            className="rounded-xl bg-white px-3 py-2.5 text-sm font-bold ring-1 ring-sand-200 hover:ring-ink/30"
          >
            📣 Pedir pra avisarem como tá
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          className={`rounded-xl bg-white px-3 py-2.5 text-sm font-bold ring-1 ring-sand-200 hover:ring-ink/30 ${askText ? "" : "col-span-2"}`}
        >
          {copied ? "✅ Link copiado" : "🔗 Compartilhar link"}
        </button>
      </div>
    </div>
  );
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

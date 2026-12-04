"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleGoing } from "@/app/actions";

export function GoingButton({
  eventId,
  initialGoing,
  initialCount,
  loggedIn,
}: {
  eventId: string;
  initialGoing: boolean;
  initialCount: number;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [going, setGoing] = useState(initialGoing);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onClick() {
    if (!loggedIn) {
      router.push(`/entrar?next=/evento/${eventId}`);
      return;
    }
    setError(null);
    // atualização otimista
    setGoing(!going);
    setCount(count + (going ? -1 : 1));
    start(async () => {
      const res = await toggleGoing(eventId);
      if (res.needLogin) return router.push(`/entrar?next=/evento/${eventId}`);
      if (res.error) {
        setGoing(going);
        setCount(count);
        setError(res.error);
        return;
      }
      setGoing(Boolean(res.going));
      setCount(res.count ?? 0);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-extrabold transition active:scale-[0.98] ${
          going ? "bg-sea-light text-sea-dark ring-2 ring-sea" : "bg-coral text-white shadow-lg shadow-coral/25 hover:bg-coral-dark"
        }`}
      >
        {going ? "✅ Você vai! (toque pra desmarcar)" : "🙋 Eu vou!"}
      </button>
      <p className="mt-1.5 text-center text-sm text-ink-soft">
        {count === 0 ? "Seja o primeiro a confirmar" : `${count} ${count === 1 ? "pessoa confirmou" : "pessoas confirmaram"}`}
      </p>
      {error && <p className="text-center text-sm font-semibold text-coral-dark">{error}</p>}
    </div>
  );
}

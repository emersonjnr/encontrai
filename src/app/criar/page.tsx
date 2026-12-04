import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Criar" };

export default function CriarPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">O que você quer divulgar?</h1>
      <Option
        href="/criar/evento"
        emoji="🎉"
        title="Um evento"
        text="Festa, show, luau, futevôlei, feirinha, réveillon… Qualquer coisa com dia e hora."
      />
      <Option
        href="/criar/point"
        emoji="📍"
        title="Um point"
        text="Aquele bar, quiosque ou praia que todo mundo devia conhecer."
      />
      <p className="text-center text-sm text-ink-soft">
        Tudo passa por uma revisão rápida antes de aparecer no app.
      </p>
    </div>
  );
}

function Option({ href, emoji, title, text }: { href: string; emoji: string; title: string; text: string }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand-200 hover:shadow-md">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sea-light text-3xl" aria-hidden>
        {emoji}
      </span>
      <span>
        <span className="block text-lg font-extrabold">{title}</span>
        <span className="block text-sm text-ink-soft">{text}</span>
      </span>
    </Link>
  );
}

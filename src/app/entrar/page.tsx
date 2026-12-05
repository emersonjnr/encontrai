import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "./LoginForm";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = { title: "Entrar" };

function safeNext(v: unknown) {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

const PERKS = [
  { icon: "🙋", text: "Confirmar presença nos eventos" },
  { icon: "📣", text: "Divulgar festas, shows e points" },
  { icon: "⭐", text: "Seu perfil com o que você curte" },
];

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getCurrentUser()) redirect(next);

  return (
    <div className="space-y-5">
      {/* Cartão de pôr do sol na praia, com prévias do "Como tá?" */}
      <section className="eai-sunset relative overflow-hidden rounded-3xl px-5 pt-6 pb-36 text-white shadow-lg">
        <div aria-hidden className="absolute -top-12 -right-12 size-32 rounded-full bg-sun/80 blur-[2px]" />
        <div aria-hidden className="eai-wave absolute inset-x-0 bottom-0 h-24" />
        <p className="relative text-sm font-bold text-white/85">Bem-vindo ao encontrAI 🌴</p>
        <h1 className="relative mt-1 text-3xl leading-tight font-extrabold">
          Saiba onde tá bombando <span className="underline decoration-sun decoration-4 underline-offset-[6px]">antes de sair de casa</span>.
        </h1>
        <p className="relative mt-2 max-w-sm text-sm text-white/90">
          Festas, shows e points de Santos, São Vicente, Praia Grande e Guarujá, com quem tá lá avisando como tá.
        </p>

        <div aria-hidden className="absolute right-4 bottom-5 left-4 flex flex-col gap-2">
          <div className="eai-float flex w-fit items-center gap-2 self-end rounded-2xl bg-white px-3 py-2 text-sm font-bold text-ink shadow-xl">
            🔥 <span>Bombando</span>
            <span className="font-medium text-ink-soft">· Gonzaga, Santos</span>
          </div>
          <div
            className="eai-float flex w-fit items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm font-bold text-ink shadow-xl"
            style={{ animationDelay: "-1.5s" }}
          >
            😌 <span>Tranquilo</span>
            <span className="font-medium text-ink-soft">· Praia do Tombo</span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-200">
        <h2 className="text-xl font-extrabold">Entrar ou criar conta</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Ver os eventos e avisar como tá <b>não precisa de conta</b>. Com ela você também pode:
        </p>
        <ul className="mt-3 space-y-1.5">
          {PERKS.map((p) => (
            <li key={p.text} className="flex items-center gap-2.5 text-sm font-semibold">
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-sea-light text-base">
                {p.icon}
              </span>
              {p.text}
            </li>
          ))}
        </ul>

        {sp.erro && (
          <p className="mt-4 rounded-xl bg-rose-50 p-3 text-center text-sm font-semibold text-coral-dark ring-1 ring-rose-200">
            Não deu pra entrar. Tenta de novo.
          </p>
        )}
        <div className="mt-5">
          <LoginForm next={next} />
        </div>
        <p className="mt-4 text-center text-xs text-ink-soft">
          Ao entrar você concorda com os <a href="/termos" className="underline">Termos</a> e a{" "}
          <a href="/privacidade" className="underline">Política de Privacidade</a>.
        </p>
      </section>
    </div>
  );
}

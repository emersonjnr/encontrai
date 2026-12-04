import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "./LoginForm";
import { getCurrentUser } from "@/lib/data";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Entrar" };

function safeNext(v: unknown) {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getCurrentUser()) redirect(next);

  return (
    <div className="mx-auto max-w-sm space-y-6 pt-6">
      <div className="text-center">
        <Logo className="justify-center text-3xl" />
        <h1 className="mt-4 text-xl font-extrabold">Entre pra confirmar presença e divulgar eventos</h1>
        <p className="mt-1 text-sm text-ink-soft">Pra ver os eventos e avisar como tá, não precisa de conta.</p>
      </div>
      {sp.erro && (
        <p className="rounded-xl bg-rose-50 p-3 text-center text-sm font-semibold text-coral-dark ring-1 ring-rose-200">
          Não deu pra entrar. Tenta de novo.
        </p>
      )}
      <LoginForm next={next} />
      <p className="text-center text-xs text-ink-soft">
        Ao entrar você concorda com os <a href="/termos" className="underline">Termos</a> e a{" "}
        <a href="/privacidade" className="underline">Política de Privacidade</a>.
      </p>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3 pt-16 text-center">
      <p className="text-5xl">🏝️</p>
      <h1 className="text-xl font-extrabold">Não achamos isso aqui</h1>
      <p className="text-ink-soft">Pode ter acabado, sido removido ou o link tá errado.</p>
      <Link href="/" className="inline-block rounded-full bg-ink px-5 py-2.5 font-bold text-white">
        Voltar pro início
      </Link>
    </div>
  );
}

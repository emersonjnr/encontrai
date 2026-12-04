export function SetupNotice() {
  return (
    <div className="rounded-2xl bg-amber-50 p-4 text-sm ring-1 ring-amber-200">
      <p className="font-bold text-amber-900">⚙️ Falta conectar o banco de dados</p>
      <p className="mt-1 text-amber-900/80">
        Crie o arquivo <code className="rounded bg-amber-100 px-1">.env.local</code> com as chaves do Supabase (veja o{" "}
        <code className="rounded bg-amber-100 px-1">LEIA-ME.md</code>) e reinicie o servidor.
      </p>
    </div>
  );
}

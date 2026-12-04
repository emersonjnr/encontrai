import Link from "next/link";
import { getCurrentUser } from "@/lib/data";
import { Logo } from "./Logo";

export async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-[1100] border-b border-sand-200/80 bg-sand/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <Link href="/" aria-label="encontrAI, início">
          <Logo />
        </Link>
        {user ? (
          <Link href="/perfil" className="flex items-center gap-2 rounded-full py-1 pr-1 pl-3 text-sm font-semibold hover:bg-sand-200">
            <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="size-8 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-sea text-white">{user.name[0]?.toUpperCase()}</span>
            )}
          </Link>
        ) : (
          <Link href="/entrar" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/85">
            Entrar
          </Link>
        )}
      </div>
    </header>
  );
}

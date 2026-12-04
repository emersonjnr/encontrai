"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Início", icon: "M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/mapa", label: "Mapa", icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" },
  { href: "/criar", label: "Criar", icon: "M12 5v14M5 12h14", primary: true },
  { href: "/perfil", label: "Eu", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-[1100] border-t border-sand-200 bg-white/95 backdrop-blur">
      <ul className="mx-auto flex max-w-2xl items-end justify-around px-2 pt-1.5">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold ${
                  active ? "text-sea" : "text-ink-soft"
                }`}
              >
                {item.primary ? (
                  <span className="-mt-5 grid size-12 place-items-center rounded-full bg-coral text-white shadow-lg shadow-coral/30">
                    <Icon d={item.icon} />
                  </span>
                ) : (
                  <Icon d={item.icon} />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

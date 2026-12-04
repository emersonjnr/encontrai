import Link from "next/link";
import { CITIES, VIBES } from "@/lib/constants";

function href(base: string, city?: string, vibe?: string) {
  const p = new URLSearchParams();
  if (city) p.set("cidade", city);
  if (vibe) p.set("vibe", vibe);
  const qs = p.toString();
  return qs ? `${base}?${qs}` : base;
}

function Chip({ active, href, children }: { active: boolean; href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      replace
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap ring-1 transition ${
        active ? "bg-ink text-white ring-ink" : "bg-white text-ink ring-sand-200 hover:ring-ink/30"
      }`}
    >
      {children}
    </Link>
  );
}

export function FilterBar({ base = "/", city, vibe }: { base?: string; city?: string; vibe?: string }) {
  return (
    <div className="-mx-4 space-y-2">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
        <Chip active={!city} href={href(base, undefined, vibe)}>
          Toda a Baixada
        </Chip>
        {CITIES.map((c) => (
          <Chip key={c.slug} active={city === c.slug} href={href(base, c.slug, vibe)}>
            {c.name}
          </Chip>
        ))}
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
        <Chip active={!vibe} href={href(base, city, undefined)}>
          ✨ Tudo
        </Chip>
        {VIBES.map((v) => (
          <Chip key={v.slug} active={vibe === v.slug} href={href(base, city, v.slug)}>
            {v.emoji} {v.name}
          </Chip>
        ))}
      </div>
    </div>
  );
}

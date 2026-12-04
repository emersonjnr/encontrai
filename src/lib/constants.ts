export const CITIES = [
  { slug: "santos", name: "Santos", center: [-23.967, -46.333] as [number, number] },
  { slug: "sao-vicente", name: "São Vicente", center: [-23.968, -46.383] as [number, number] },
  { slug: "praia-grande", name: "Praia Grande", center: [-24.012, -46.42] as [number, number] },
  { slug: "guaruja", name: "Guarujá", center: [-23.993, -46.245] as [number, number] },
] as const;

export type CitySlug = (typeof CITIES)[number]["slug"];

export const REGION_CENTER: [number, number] = [-23.985, -46.34];

export const VIBES = [
  { slug: "familia", name: "Família", emoji: "👨‍👩‍👧" },
  { slug: "universitario", name: "Universitário", emoji: "🎓" },
  { slug: "jovem", name: "Jovem & Balada", emoji: "🪩" },
] as const;

export type VibeSlug = (typeof VIBES)[number]["slug"];

export const PLACE_CATEGORIES = {
  praia: { name: "Praia", emoji: "🏖️" },
  bar: { name: "Bar", emoji: "🍻" },
  quiosque: { name: "Quiosque", emoji: "🥥" },
  balada: { name: "Balada", emoji: "🪩" },
  restaurante: { name: "Restaurante", emoji: "🍤" },
  passeio: { name: "Passeio", emoji: "🧭" },
  cultura: { name: "Cultura", emoji: "🏛️" },
} as const;

export type PlaceCategory = keyof typeof PLACE_CATEGORIES;

export const EVENT_CATEGORIES = {
  festa: { name: "Festa", emoji: "🎉" },
  show: { name: "Show", emoji: "🎤" },
  esporte: { name: "Esporte & praia", emoji: "🏐" },
  familia: { name: "Família & criança", emoji: "🎈" },
  gastronomia: { name: "Comida & bebida", emoji: "🍢" },
  cultura: { name: "Cultura", emoji: "🎭" },
  reveillon: { name: "Réveillon", emoji: "🎆" },
} as const;

export type EventCategory = keyof typeof EVENT_CATEGORIES;

export const STATUS_LEVELS = [
  { level: 1, label: "Tranquilo", emoji: "😌", hint: "dá pra chegar de boa", className: "bg-emerald-100 text-emerald-800 ring-emerald-300" },
  { level: 2, label: "Movimentado", emoji: "🙂", hint: "tá enchendo", className: "bg-amber-100 text-amber-800 ring-amber-300" },
  { level: 3, label: "Bombando", emoji: "🔥", hint: "lotado, muita gente", className: "bg-rose-100 text-rose-700 ring-rose-300" },
] as const;

export function statusFromLevel(level: number) {
  if (level < 1.67) return STATUS_LEVELS[0];
  if (level < 2.34) return STATUS_LEVELS[1];
  return STATUS_LEVELS[2];
}

export function cityName(slug: string) {
  return CITIES.find((c) => c.slug === slug)?.name ?? slug;
}

export function isCity(v: unknown): v is CitySlug {
  return CITIES.some((c) => c.slug === v);
}

export function isVibe(v: unknown): v is VibeSlug {
  return VIBES.some((c) => c.slug === v);
}

export const DEVICE_COOKIE = "eai_device";

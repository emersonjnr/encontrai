"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getCurrentUser, isUuid } from "@/lib/data";
import {
  DEVICE_COOKIE,
  EVENT_CATEGORIES,
  PLACE_CATEGORIES,
  isCity,
  isVibe,
} from "@/lib/constants";

export type FormState = { error?: string; ok?: boolean } | undefined;

// ---------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------
function str(fd: FormData, key: string, max = 2000) {
  const v = fd.get(key);
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function optional(v: string) {
  return v.length ? v : null;
}

function parseCoord(v: string, min: number, max: number) {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

function normalizeLink(v: string) {
  if (!v) return null;
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withProto);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function normalizeInstagram(v: string) {
  if (!v) return null;
  const m = v.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  const handle = (m ? m[1] : v).replace(/^@/, "").trim();
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : null;
}

function coverUrl(v: string) {
  if (!v) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base && v.startsWith(`${base}/storage/v1/object/public/covers/`) ? v : null;
}

/** Converte data+hora digitadas (horário de Brasília) para ISO */
function spToIso(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(`${date}T${time}:00-03:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function dbError(message: string) {
  if (message.includes("Limite")) return message.replace(/^.*?(Limite)/, "$1");
  return "Não deu pra salvar agora. Tenta de novo em instantes.";
}

// ---------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------
export async function createEvent(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/criar/evento");

  const title = str(fd, "title", 90);
  const category = str(fd, "category");
  const vibes = fd.getAll("vibes").filter(isVibe);
  const placeId = str(fd, "place_id");
  const date = str(fd, "date");
  const startTime = str(fd, "start_time");
  const endTime = str(fd, "end_time");

  if (title.length < 3) return { error: "Dá um nome pro evento (mínimo 3 letras)." };
  if (!(category in EVENT_CATEGORIES)) return { error: "Escolhe o tipo do evento." };

  const start = spToIso(date, startTime);
  if (!start) return { error: "Coloca a data e o horário de início." };
  const now = Date.now();
  if (start.getTime() < now - 3600e3) return { error: "A data do evento já passou." };
  if (start.getTime() > now + 180 * 86400e3) return { error: "Só dá pra divulgar eventos dos próximos 6 meses." };

  let end: Date | null = null;
  if (endTime) {
    end = spToIso(date, endTime);
    if (end && end <= start) end = new Date(end.getTime() + 86400e3); // termina no dia seguinte
  }

  const supabase = await createClient();
  let city = str(fd, "city");
  let lat = parseCoord(str(fd, "lat"), -24.25, -23.75);
  let lng = parseCoord(str(fd, "lng"), -46.75, -46.0);
  let venueName = optional(str(fd, "venue_name", 80));

  if (placeId && isUuid(placeId)) {
    const { data: place } = await supabase
      .from("places")
      .select("id, name, city, lat, lng")
      .eq("id", placeId)
      .eq("status", "approved")
      .maybeSingle();
    if (!place) return { error: "Esse point não foi encontrado." };
    city = place.city;
    lat = place.lat;
    lng = place.lng;
    venueName = venueName ?? place.name;
  }

  if (!isCity(city)) return { error: "Escolhe a cidade." };
  if (lat === null || lng === null) return { error: "Marca no mapa onde vai ser (toque no mapa)." };

  const { data, error } = await supabase
    .from("events")
    .insert({
      title,
      description: optional(str(fd, "description", 1500)),
      category,
      city,
      vibes,
      place_id: placeId && isUuid(placeId) ? placeId : null,
      venue_name: venueName,
      address: optional(str(fd, "address", 200)),
      lat,
      lng,
      starts_at: start.toISOString(),
      ends_at: end ? end.toISOString() : null,
      price: optional(str(fd, "price", 60)),
      link: normalizeLink(str(fd, "link", 300)),
      image_url: coverUrl(str(fd, "image_url", 500)),
    })
    .select("id")
    .single();

  if (error || !data) return { error: dbError(error?.message ?? "") };
  revalidatePath("/");
  redirect(`/evento/${data.id}?novo=1`);
}

export async function deleteMyEvent(eventId: string) {
  const user = await getCurrentUser();
  if (!user || !isUuid(eventId)) return;
  const supabase = await createClient();
  await supabase.from("events").delete().eq("id", eventId);
  revalidatePath("/perfil");
  redirect("/perfil");
}

// ---------------------------------------------------------------------
// Points
// ---------------------------------------------------------------------
function placePayload(fd: FormData) {
  const name = str(fd, "name", 80);
  const category = str(fd, "category");
  const city = str(fd, "city");
  const lat = parseCoord(str(fd, "lat"), -24.25, -23.75);
  const lng = parseCoord(str(fd, "lng"), -46.75, -46.0);
  if (name.length < 2) return { error: "Coloca o nome do lugar." } as const;
  if (!(category in PLACE_CATEGORIES)) return { error: "Escolhe o tipo do lugar." } as const;
  if (!isCity(city)) return { error: "Escolhe a cidade." } as const;
  if (lat === null || lng === null) return { error: "Marca no mapa onde fica (toque no mapa)." } as const;
  return {
    payload: {
      name,
      category,
      city,
      vibes: fd.getAll("vibes").filter(isVibe),
      description: optional(str(fd, "description", 600)),
      address: optional(str(fd, "address", 200)),
      instagram: normalizeInstagram(str(fd, "instagram", 100)),
      image_url: coverUrl(str(fd, "image_url", 500)),
      lat,
      lng,
    },
  } as const;
}

export async function createPlace(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar?next=/criar/point");
  const parsed = placePayload(fd);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("places")
    .insert({ ...parsed.payload, status: user.isAdmin ? "approved" : "pending" })
    .select("id")
    .single();
  if (error || !data) return { error: dbError(error?.message ?? "") };
  revalidatePath("/");
  redirect(`/point/${data.id}?novo=1`);
}

export async function updatePlace(placeId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user?.isAdmin || !isUuid(placeId)) return { error: "Só administradores podem editar." };
  const parsed = placePayload(fd);
  if ("error" in parsed) return { error: parsed.error };
  const supabase = await createClient();
  const { error } = await supabase.from("places").update(parsed.payload).eq("id", placeId);
  if (error) return { error: dbError(error.message) };
  revalidatePath("/", "layout");
  redirect(`/point/${placeId}`);
}

// ---------------------------------------------------------------------
// Moderação
// ---------------------------------------------------------------------
export async function moderate(kind: "event" | "place", id: string, decision: "approved" | "rejected" | "delete") {
  const user = await getCurrentUser();
  if (!user?.isAdmin || !isUuid(id)) return;
  const supabase = await createClient();
  const table = kind === "event" ? "events" : "places";
  if (decision === "delete") {
    await supabase.from(table).delete().eq("id", id);
  } else {
    await supabase.from(table).update({ status: decision }).eq("id", id);
  }
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------
// "Eu vou"
// ---------------------------------------------------------------------
export async function toggleGoing(eventId: string): Promise<{ needLogin?: boolean; going?: boolean; count?: number; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { needLogin: true };
  if (!isUuid(eventId)) return { error: "Evento inválido." };
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("event_attendees")
    .select("event_id")
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from("event_attendees").delete().eq("event_id", eventId).eq("user_id", user.id)
    : await supabase.from("event_attendees").insert({ event_id: eventId, user_id: user.id });
  if (error) return { error: "Não deu certo, tenta de novo." };

  const { data: ev } = await supabase.from("events").select("going_count").eq("id", eventId).maybeSingle();
  return { going: !existing, count: ev?.going_count ?? 0 };
}

// ---------------------------------------------------------------------
// "Como tá?" — voto de lotação (sem login, 1 toque)
// ---------------------------------------------------------------------
const VOTE_MESSAGES: Record<string, string> = {
  not_live: "Dá pra avisar como tá só perto do horário do evento.",
  not_found: "Não encontramos esse lugar.",
  rate_limited: "Muitos avisos seguidos. Espera um pouquinho.",
  invalid: "Voto inválido.",
};

export async function castVote(type: "place" | "event", targetId: string, level: number): Promise<{ ok: boolean; message?: string }> {
  if ((type !== "place" && type !== "event") || !isUuid(targetId) || ![1, 2, 3].includes(level)) {
    return { ok: false, message: VOTE_MESSAGES.invalid };
  }
  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "O servidor ainda não foi configurado (falta SUPABASE_SECRET_KEY)." };

  const store = await cookies();
  let device = store.get(DEVICE_COOKIE)?.value;
  if (!device) {
    device = crypto.randomUUID();
    store.set(DEVICE_COOKIE, device, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  const salt = process.env.VOTE_SALT ?? "encontrai";
  const hash = (v: string) => createHash("sha256").update(`${salt}:${v}`).digest("hex").slice(0, 32);

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip");
  const user = await getCurrentUser();

  const { data, error } = await admin.rpc("cast_status_vote", {
    p_type: type,
    p_target: targetId,
    p_level: level,
    p_voter: hash(user?.id ?? device),
    p_ip_hash: ip ? hash(ip) : null,
    p_user: user?.id ?? null,
    p_source: "web",
  });
  if (error) {
    console.error("cast_status_vote", error.message);
    return { ok: false, message: "Não deu pra registrar agora." };
  }
  if (data !== "ok") return { ok: false, message: VOTE_MESSAGES[data as string] ?? VOTE_MESSAGES.invalid };
  return { ok: true };
}

// ---------------------------------------------------------------------
// Sessão
// ---------------------------------------------------------------------
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

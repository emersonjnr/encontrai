import { cache } from "react";
import { connection } from "next/server";
import { createClient, supabaseConfigured } from "./supabase/server";
import type { CitySlug, VibeSlug } from "./constants";
import type { CurrentUser, EventItem, LiveStatus, Place } from "./types";

export type Filters = { city?: CitySlug; vibe?: VibeSlug };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

const EVENT_SELECT = "*, place:places(id,name)";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  await connection(); // sempre por requisição (depende do login)
  if (!supabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, is_admin")
    .eq("id", user.id)
    .maybeSingle();
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email ?? null,
    name: profile?.display_name || meta.full_name || meta.name || user.email?.split("@")[0] || "Você",
    avatarUrl: profile?.avatar_url || meta.avatar_url || null,
    isAdmin: Boolean(profile?.is_admin),
  };
});

export async function getUpcomingEvents(f: Filters & { limit?: number } = {}): Promise<EventItem[]> {
  if (!supabaseConfigured()) return [];
  const supabase = await createClient();
  let q = supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("status", "approved")
    .gte("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(f.limit ?? 80);
  if (f.city) q = q.eq("city", f.city);
  if (f.vibe) q = q.contains("vibes", [f.vibe]);
  const { data, error } = await q;
  if (error) console.error("getUpcomingEvents", error.message);
  return (data ?? []) as EventItem[];
}

export async function getPlaces(f: Filters = {}): Promise<Place[]> {
  if (!supabaseConfigured()) return [];
  const supabase = await createClient();
  let q = supabase.from("places").select("*").eq("status", "approved").order("name").limit(500);
  if (f.city) q = q.eq("city", f.city);
  if (f.vibe) q = q.contains("vibes", [f.vibe]);
  const { data, error } = await q;
  if (error) console.error("getPlaces", error.message);
  return (data ?? []) as Place[];
}

export async function getLiveStatuses(): Promise<Map<string, LiveStatus>> {
  const map = new Map<string, LiveStatus>();
  if (!supabaseConfigured()) return map;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("live_status");
  if (error) console.error("live_status", error.message);
  for (const row of (data ?? []) as LiveStatus[]) {
    map.set(`${row.target_type}:${row.target_id}`, { ...row, level: Number(row.level) });
  }
  return map;
}

export async function getEvent(id: string): Promise<EventItem | null> {
  if (!supabaseConfigured() || !isUuid(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("events").select(EVENT_SELECT).eq("id", id).maybeSingle();
  return (data as EventItem) ?? null;
}

export async function getPlace(id: string): Promise<Place | null> {
  if (!supabaseConfigured() || !isUuid(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("places").select("*").eq("id", id).maybeSingle();
  return (data as Place) ?? null;
}

export async function getEventsAtPlace(placeId: string): Promise<EventItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("status", "approved")
    .eq("place_id", placeId)
    .gte("ends_at", new Date().toISOString())
    .order("starts_at")
    .limit(20);
  return (data ?? []) as EventItem[];
}

export async function isGoing(eventId: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("event_attendees")
    .select("event_id")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();
  return Boolean(data);
}

export async function getMyEvents(userId: string): Promise<EventItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("created_by", userId)
    .order("starts_at", { ascending: false })
    .limit(50);
  return (data ?? []) as EventItem[];
}

export async function getMyGoingEvents(userId: string): Promise<EventItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("event_attendees")
    .select(`event:events(${EVENT_SELECT})`)
    .eq("user_id", userId)
    .limit(100);
  const now = Date.now();
  return ((data ?? []) as unknown as { event: EventItem | null }[])
    .map((r) => r.event)
    .filter((e): e is EventItem => Boolean(e) && new Date(e!.ends_at).getTime() >= now)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export async function getPendingQueue() {
  const supabase = await createClient();
  const [events, places] = await Promise.all([
    supabase.from("events").select(EVENT_SELECT).eq("status", "pending").order("created_at"),
    supabase.from("places").select("*").eq("status", "pending").order("created_at"),
  ]);
  return { events: (events.data ?? []) as EventItem[], places: (places.data ?? []) as Place[] };
}

export async function getPlaceOptions() {
  if (!supabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("places")
    .select("id, name, city, lat, lng, category")
    .eq("status", "approved")
    .order("name")
    .limit(1000);
  return (data ?? []) as Pick<Place, "id" | "name" | "city" | "lat" | "lng" | "category">[];
}

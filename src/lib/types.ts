import type { CitySlug, EventCategory, PlaceCategory, VibeSlug } from "./constants";

export type Status = "pending" | "approved" | "rejected";

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  city: CitySlug;
  vibes: VibeSlug[];
  description: string | null;
  address: string | null;
  lat: number;
  lng: number;
  image_url: string | null;
  instagram: string | null;
  status: Status;
  created_by: string | null;
  created_at: string;
};

export type EventItem = {
  id: string;
  title: string;
  description: string | null;
  category: EventCategory;
  city: CitySlug;
  vibes: VibeSlug[];
  place_id: string | null;
  venue_name: string | null;
  address: string | null;
  lat: number;
  lng: number;
  starts_at: string;
  ends_at: string;
  price: string | null;
  link: string | null;
  image_url: string | null;
  going_count: number;
  status: Status;
  created_by: string | null;
  created_at: string;
  place?: { id: string; name: string } | null;
};

export type LiveStatus = {
  target_type: "place" | "event";
  target_id: string;
  level: number;
  votes: number;
  last_vote: string;
};

export type CurrentUser = {
  id: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
  isAdmin: boolean;
};

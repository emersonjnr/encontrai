"use client";

import dynamic from "next/dynamic";

function MapSkeleton() {
  return <div className="grid h-full min-h-60 w-full animate-pulse place-items-center rounded-2xl bg-sea-light text-sm font-semibold text-sea">Carregando mapa…</div>;
}

// Leaflet só funciona no navegador
export const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: MapSkeleton });
export const LocationPicker = dynamic(() => import("./LocationPicker"), { ssr: false, loading: MapSkeleton });

export type { MapMarker } from "./MapView";

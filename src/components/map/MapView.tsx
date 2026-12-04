"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  emoji: string;
  title: string;
  subtitle?: string;
  href: string;
  level?: 1 | 2 | 3;
};

function pinIcon(emoji: string, level?: number) {
  return L.divIcon({
    className: "eai-marker",
    html: `<div class="eai-pin" data-level="${level ?? ""}">${emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

function FitBounds({ markers, enabled }: { markers: MapMarker[]; enabled: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!enabled || markers.length < 2) return;
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }, [map, markers, enabled]);
  return null;
}

function LocateMe() {
  const map = useMap();
  return (
    <button
      type="button"
      onClick={() =>
        navigator.geolocation?.getCurrentPosition(
          (pos) => map.flyTo([pos.coords.latitude, pos.coords.longitude], 15),
          () => alert("Não conseguimos sua localização. Verifique a permissão do navegador."),
        )
      }
      className="absolute right-3 bottom-3 z-[1000] rounded-full bg-white px-3 py-2 text-sm font-bold shadow-md"
    >
      📍 Perto de mim
    </button>
  );
}

export default function MapView({
  markers,
  center,
  zoom = 12,
  className = "h-80",
  fit = true,
}: {
  markers: MapMarker[];
  center: [number, number];
  zoom?: number;
  className?: string;
  fit?: boolean;
}) {
  const icons = useMemo(() => markers.map((m) => pinIcon(m.emoji, m.level)), [markers]);
  return (
    <div className={`relative overflow-hidden rounded-2xl ring-1 ring-sand-200 ${className}`}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m, i) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={icons[i]}>
            <Popup>
              <div className="min-w-40">
                <p className="font-bold text-ink">{m.title}</p>
                {m.subtitle && <p className="text-xs text-ink-soft">{m.subtitle}</p>}
                <Link href={m.href} className="mt-1 inline-block text-sm font-bold text-sea">
                  Ver detalhes →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
        <FitBounds markers={markers} enabled={fit} />
        <LocateMe />
      </MapContainer>
    </div>
  );
}

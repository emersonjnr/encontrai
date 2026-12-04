"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

const icon = L.divIcon({
  className: "eai-marker",
  html: `<div class="eai-pin" style="border-color:#ff5f45">📍</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 30],
});

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function FlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, Math.max(map.getZoom(), 14));
  }, [map, target]);
  return null;
}

export default function LocationPicker({
  initial,
  focus,
}: {
  initial?: { lat: number; lng: number } | null;
  /** Centro pra onde o mapa voa (ex: quando muda a cidade) */
  focus: [number, number];
}) {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(initial ?? null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- acompanha a cidade escolhida no formulário
    if (!pos) setFlyTarget(focus);
    // só quando a cidade muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus[0], focus[1]]);

  function useMyLocation() {
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setFlyTarget([p.coords.latitude, p.coords.longitude]);
      },
      () => alert("Não conseguimos sua localização. Toque no mapa pra marcar."),
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative h-64 overflow-hidden rounded-xl ring-1 ring-sand-200">
        <MapContainer center={initial ? [initial.lat, initial.lng] : focus} zoom={initial ? 16 : 13} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={(lat, lng) => setPos({ lat, lng })} />
          <FlyTo target={flyTarget} />
          {pos && (
            <Marker
              position={[pos.lat, pos.lng]}
              icon={icon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const ll = (e.target as L.Marker).getLatLng();
                  setPos({ lat: ll.lat, lng: ll.lng });
                },
              }}
            />
          )}
        </MapContainer>
        {!pos && (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-[1000] mx-auto w-fit rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-white">
            Toque no mapa pra marcar o local
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={useMyLocation} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-sand-200">
          📍 Estou aqui agora
        </button>
        <span className="text-xs text-ink-soft">{pos ? "✅ Local marcado (arraste pra ajustar)" : "Nenhum local marcado"}</span>
      </div>
      <input type="hidden" name="lat" value={pos?.lat ?? ""} />
      <input type="hidden" name="lng" value={pos?.lng ?? ""} />
    </div>
  );
}

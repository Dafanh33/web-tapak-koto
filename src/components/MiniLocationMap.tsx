"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";

export interface MiniPin {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color?: string;
}

export default function MiniLocationMap({
  pins,
  zoom = 14,
  heightClass = "h-64",
}: {
  pins: MiniPin[];
  zoom?: number;
  heightClass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current || pins.length === 0) return;

    const first = pins[0];
    const map = L.map(ref.current, {
      center: [first.lat, first.lng],
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap · Tapak Koto",
      maxZoom: 18,
    }).addTo(map);

    const bounds: [number, number][] = [];
    pins.forEach((p) => {
      bounds.push([p.lat, p.lng]);
      const icon = L.divIcon({
        className: "mini-pin",
        html: `<div style="width:24px;height:24px;border-radius:9999px;background:${
          p.color || "#7F1D1D"
        };border:3px solid #FAF9F6;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker([p.lat, p.lng], { icon })
        .bindPopup(
          `<div style="font-size:12px;"><strong>${p.title}</strong>${
            p.subtitle ? `<br/><span>${p.subtitle}</span>` : ""
          }</div>`
        )
        .addTo(map);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [pins, zoom]);

  return (
    <div
      ref={ref}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-[#1C1917]/15`}
    />
  );
}

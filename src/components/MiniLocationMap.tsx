"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";

export interface MiniPin {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color?: string;
  badge?: string;
  googleMapsUrl?: string;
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
  const layerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!ref.current || mapRef.current) return;

    const initialCenter: [number, number] =
      pins.length > 0 ? [pins[0].lat, pins[0].lng] : [-0.3245, 100.3515];

    const map = L.map(ref.current, {
      center: initialCenter,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap · Tapak Koto GIS",
      maxZoom: 18,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers dynamically when pins change (e.g. hazard filter toggled)
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (pins.length === 0) return;

    const bounds: [number, number][] = [];
    pins.forEach((p) => {
      bounds.push([p.lat, p.lng]);
      const pinColor = p.color || "#14532D";
      const icon = L.divIcon({
        className: "mini-pin",
        html: `<div style="
          width:28px;height:28px;border-radius:9999px;background:${pinColor};
          border:3px solid #FAF9F6;box-shadow:0 4px 12px rgba(0,0,0,0.35);
          display:flex;align-items:center;justify-content:center;
          color:#FAF9F6;font-size:12px;font-weight:800;
        ">▲</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const popupHtml = `
        <div style="min-width:200px;font-family:var(--font-sans),sans-serif;font-size:12px;">
          ${
            p.badge
              ? `<div style="display:inline-block;padding:2px 7px;border-radius:999px;background:${pinColor};color:#fff;font-size:10px;font-weight:700;margin-bottom:5px;">${p.badge}</div>`
              : ""
          }
          <div style="font-weight:800;color:#1C1917;line-height:1.3;">${p.title}</div>
          ${
            p.subtitle
              ? `<div style="color:#57534E;margin-top:3px;line-height:1.35;">${p.subtitle}</div>`
              : ""
          }
          ${
            p.googleMapsUrl
              ? `<a href="${p.googleMapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:7px;padding:4px 9px;border-radius:7px;background:#14532D;color:#fff;font-size:11px;font-weight:700;text-decoration:none;">Arahkan via Google Maps &rarr;</a>`
              : ""
          }
        </div>
      `;

      L.marker([p.lat, p.lng], { icon }).bindPopup(popupHtml).addTo(layer);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], Math.max(zoom, 13));
    }
  }, [pins, zoom]);

  return (
    <div
      ref={ref}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-[#1C1917]/15`}
    />
  );
}

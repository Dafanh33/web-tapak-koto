"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";

export interface MapMarkerPoint {
  id: string;
  name: string;
  layer: "wisata" | "umkm" | "homestay" | "evakuasi" | "faskes";
  nagariName: string;
  subtitle: string;
  lat: number;
  lng: number;
  badge?: string;
  href?: string;
}

export interface RoutePoint {
  lat: number;
  lng: number;
  label: string;
}

interface SmartMapCanvasProps {
  markers: MapMarkerPoint[];
  visibleLayers: Record<MapMarkerPoint["layer"], boolean>;
  routeWaypoints: RoutePoint[];
  animatedPath: [number, number][];
  vehiclePos: [number, number] | null;
  vehicleType: "motor" | "mobil";
  isSimulating: boolean;
  onSelectDestinationPin?: (point: MapMarkerPoint) => void;
}

const LAYER_COLORS: Record<MapMarkerPoint["layer"], { bg: string; label: string; symbol: string }> = {
  wisata: { bg: "#7F1D1D", label: "Destinasi Wisata", symbol: "★" },
  umkm: { bg: "#D97706", label: "Sentra UMKM", symbol: "◈" },
  homestay: { bg: "#6D28D9", label: "Homestay", symbol: "⌂" },
  evakuasi: { bg: "#14532D", label: "Titik Evakuasi", symbol: "▲" },
  faskes: { bg: "#DC2626", label: "Faskes / Puskesmas", symbol: "+" },
};

function makeCustomIcon(layer: MapMarkerPoint["layer"]) {
  const cfg = LAYER_COLORS[layer];
  return L.divIcon({
    className: "tapak-koto-pin",
    html: `<div style="
      width:30px;height:30px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${cfg.bg};
      border:2.5px solid #FAF9F6;box-shadow:0 4px 12px rgba(0,0,0,0.35);
      display:flex;align-items:center;justify-content:center;
    "><span style="transform:rotate(45deg);color:#FAF9F6;font-size:13px;font-weight:800;line-height:1;">${cfg.symbol}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });
}

function makeVehicleIcon(vehicleType: "motor" | "mobil") {
  const emoji = vehicleType === "motor" ? "🏍️" : "🚗";
  return L.divIcon({
    className: "tapak-koto-vehicle",
    html: `<div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
      <div class="animate-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;background:rgba(217,119,6,0.45);border:2px solid #D97706;"></div>
      <div style="position:relative;width:36px;height:36px;border-radius:9999px;background:#14532D;border:2.5px solid #FAF9F6;box-shadow:0 6px 16px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:18px;">
        ${emoji}
      </div>
    </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

export default function SmartMapCanvas({
  markers,
  visibleLayers,
  routeWaypoints,
  animatedPath,
  vehiclePos,
  vehicleType,
  isSimulating,
  onSelectDestinationPin,
}: SmartMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const vehicleMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-0.3245, 100.3515],
      zoom: 13,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors · Tapak Koto GIS",
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when layers or data change
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    markers.forEach((pt) => {
      if (!visibleLayers[pt.layer]) return;
      const m = L.marker([pt.lat, pt.lng], { icon: makeCustomIcon(pt.layer) });
      const cfg = LAYER_COLORS[pt.layer];
      const popupHtml = `
        <div style="min-width:210px;font-family:var(--font-sans),sans-serif;">
          <div style="display:inline-block;padding:2px 8px;border-radius:999px;background:${cfg.bg};color:#fff;font-size:10px;font-weight:700;margin-bottom:6px;">
            ${cfg.label}
          </div>
          <div style="font-weight:800;font-size:14px;color:#1C1917;line-height:1.25;">${pt.name}</div>
          <div style="font-size:11px;color:#7F1D1D;font-weight:600;margin-top:2px;">${pt.nagariName}</div>
          <div style="font-size:12px;color:#57534E;margin-top:4px;">${pt.subtitle}</div>
          ${
            pt.href
              ? `<a href="${pt.href}" style="display:inline-block;margin-top:8px;padding:5px 10px;border-radius:8px;background:#7F1D1D;color:#fff;font-size:11px;font-weight:700;text-decoration:none;">Lihat Detail &rarr;</a>`
              : ""
          }
        </div>
      `;
      m.bindPopup(popupHtml);
      m.on("click", () => {
        if (onSelectDestinationPin) onSelectDestinationPin(pt);
      });
      m.addTo(group);
    });
  }, [markers, visibleLayers, onSelectDestinationPin]);

  // Update Route Polyline & Waypoint Numbers
  useEffect(() => {
    const routeGroup = routeLayerRef.current;
    const map = mapRef.current;
    if (!routeGroup || !map) return;
    routeGroup.clearLayers();

    if (animatedPath.length >= 2) {
      // Shadow glow line
      L.polyline(animatedPath, {
        color: "#1C1917",
        weight: 9,
        opacity: 0.2,
        lineJoin: "round",
      }).addTo(routeGroup);

      // Main colored route line
      const line = L.polyline(animatedPath, {
        color: "#D97706",
        weight: 5,
        opacity: 0.95,
        dashArray: isSimulating ? undefined : "10 6",
        lineJoin: "round",
      }).addTo(routeGroup);

      // Stop badges
      routeWaypoints.forEach((wp, idx) => {
        const isStart = idx === 0;
        const badgeIcon = L.divIcon({
          className: "route-wp-badge",
          html: `<div style="
            width:26px;height:26px;border-radius:9999px;
            background:${isStart ? "#14532D" : "#7F1D1D"};
            color:#FAF9F6;border:2px solid #FAF9F6;
            font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;
            box-shadow:0 3px 8px rgba(0,0,0,0.35);
          ">${isStart ? "A" : idx}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker([wp.lat, wp.lng], { icon: badgeIcon })
          .bindTooltip(wp.label, { direction: "top", offset: [0, -14] })
          .addTo(routeGroup);
      });

      if (!isSimulating) {
        map.fitBounds(line.getBounds(), { padding: [60, 60], maxZoom: 14 });
      }
    }
  }, [animatedPath, routeWaypoints, isSimulating]);

  // Live animated vehicle marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!vehiclePos) {
      if (vehicleMarkerRef.current) {
        vehicleMarkerRef.current.remove();
        vehicleMarkerRef.current = null;
      }
      return;
    }

    if (!vehicleMarkerRef.current) {
      vehicleMarkerRef.current = L.marker(vehiclePos, {
        icon: makeVehicleIcon(vehicleType),
        zIndexOffset: 1000,
      }).addTo(map);
    } else {
      vehicleMarkerRef.current.setLatLng(vehiclePos);
      vehicleMarkerRef.current.setIcon(makeVehicleIcon(vehicleType));
    }

    if (isSimulating) {
      map.panTo(vehiclePos, { animate: true, duration: 0.4 });
    }
  }, [vehiclePos, vehicleType, isSimulating]);

  return <div ref={containerRef} className="w-full h-full min-h-[520px] rounded-2xl" />;
}

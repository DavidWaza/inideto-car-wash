"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker, Polyline } from "leaflet";
import { CONTACT, DEFAULT_COORDS, ZONE_COORDS } from "@/lib/constants";
import { getJob, updateCustomerLocation } from "@/lib/db";
import { useBooking } from "@/context/BookingContext";

type StatusKind = "enroute" | "arrived" | "completed";

const steps: { key: StatusKind | "confirmed"; icon: string; title: string; desc: string }[] = [
  { key: "confirmed", icon: "✓", title: "Booking confirmed", desc: "Payment received. Washer assigned." },
  { key: "enroute", icon: "🚗", title: "En route to you", desc: "Your washer is heading to your location." },
  { key: "arrived", icon: "📍", title: "Arrived — washing in progress", desc: "Show your booking code when they arrive." },
  { key: "completed", icon: "⭐", title: "Job complete — rate your wash", desc: "Share your feedback after the wash." },
];

export function TrackingScreen() {
  const { bookingData, assignedWasher, setScreen } = useBooking();
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const washerMarker = useRef<Marker | null>(null);
  const customerMarker = useRef<Marker | null>(null);
  const route = useRef<Polyline | null>(null);
  const pollId = useRef<number | null>(null);
  const simId = useRef<number | null>(null);
  const watchId = useRef<number | null>(null);
  const hasRealGps = useRef(false);
  const pos = useRef({ cust: { ...DEFAULT_COORDS }, washer: { ...DEFAULT_COORDS } });

  const [status, setStatus] = useState<StatusKind>("enroute");
  const [eta, setEta] = useState("Estimated arrival: calculating…");
  const [sharing, setSharing] = useState<"idle" | "on" | "error">("idle");

  // Resolve booking code + location from in-memory data or the lookup session.
  const track = (() => {
    if (bookingData) return { code: bookingData.code, location: bookingData.location };
    try {
      const raw = sessionStorage.getItem("iw_track");
      return raw ? (JSON.parse(raw) as { code: string; location: string }) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (!track || !mapEl.current) return;
    let cancelled = false;

    const cust = ZONE_COORDS[track.location] || DEFAULT_COORDS;
    pos.current.cust = { ...cust };
    // Washer starts a short, deterministic-ish distance away.
    pos.current.washer = { lat: cust.lat + 0.045, lng: cust.lng - 0.04 };

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapEl.current) return;

      const icon = (emoji: string, color: string) =>
        L.divIcon({
          className: "leaflet-pin",
          html: `<div style="width:40px;height:40px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 12px rgba(0,0,0,.35)">${emoji}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

      const m = L.map(mapEl.current, { center: [cust.lat, cust.lng], zoom: 14, attributionControl: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(m);
      customerMarker.current = L.marker([cust.lat, cust.lng], { icon: icon("🏠", "#1a472a") }).addTo(m);
      washerMarker.current = L.marker([pos.current.washer.lat, pos.current.washer.lng], { icon: icon("🚗", "#c9a84c") }).addTo(m);
      route.current = L.polyline(
        [[pos.current.washer.lat, pos.current.washer.lng], [cust.lat, cust.lng]],
        { color: "#1a472a", weight: 3, opacity: 0.6, dashArray: "6 8" }
      ).addTo(m);
      m.fitBounds(route.current.getBounds(), { padding: [40, 40] });
      window.setTimeout(() => m.invalidateSize(true), 400);
      map.current = m;

      startPolling();
      // Fallback simulation if no real GPS arrives within 6s.
      window.setTimeout(() => { if (!hasRealGps.current) startSimulation(); }, 6000);
    })();

    function updatePins() {
      const { washer, cust } = pos.current;
      washerMarker.current?.setLatLng([washer.lat, washer.lng]);
      route.current?.setLatLngs([[washer.lat, washer.lng], [cust.lat, cust.lng]]);
    }

    function startPolling() {
      pollId.current = window.setInterval(async () => {
        const job = await getJob(track!.code);
        if (!job) return;
        if (job.washer_lat != null && job.washer_lng != null) {
          hasRealGps.current = true;
          stopSimulation();
          pos.current.washer = { lat: job.washer_lat, lng: job.washer_lng };
          updatePins();
        }
        if (job.eta_minutes != null) setEta(`Estimated arrival: ${job.eta_minutes} min`);
        if (job.status === "arrived") setStatus("arrived");
        if (job.status === "completed") {
          setStatus("completed");
          cleanup();
          window.setTimeout(() => setScreen("rating"), 2500);
        }
      }, 8000);
    }

    function startSimulation() {
      let step = 20;
      const start = { ...pos.current.washer };
      simId.current = window.setInterval(() => {
        if (hasRealGps.current || step <= 0) { stopSimulation(); return; }
        const t = (20 - step) / 20;
        pos.current.washer = {
          lat: start.lat + (pos.current.cust.lat - start.lat) * t,
          lng: start.lng + (pos.current.cust.lng - start.lng) * t,
        };
        updatePins();
        setEta(`Estimated arrival: ${Math.max(1, Math.ceil(step / 2))} min`);
        step--;
      }, 9000);
    }

    function stopSimulation() {
      if (simId.current) { window.clearInterval(simId.current); simId.current = null; }
    }

    function cleanup() {
      if (pollId.current) { window.clearInterval(pollId.current); pollId.current = null; }
      stopSimulation();
      if (watchId.current != null) { navigator.geolocation.clearWatch(watchId.current); watchId.current = null; }
    }

    return () => {
      cancelled = true;
      cleanup();
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleLocation() {
    if (watchId.current != null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
      setSharing("idle");
      return;
    }
    if (!("geolocation" in navigator)) { setSharing("error"); return; }
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        hasRealGps.current = true;
        pos.current.cust = { lat: p.coords.latitude, lng: p.coords.longitude };
        customerMarker.current?.setLatLng([p.coords.latitude, p.coords.longitude]);
        route.current?.setLatLngs([[pos.current.washer.lat, pos.current.washer.lng], [p.coords.latitude, p.coords.longitude]]);
        setSharing("on");
        if (track) updateCustomerLocation(track.code, p.coords.latitude, p.coords.longitude);
      },
      () => setSharing("error"),
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
    );
  }

  function callWasher() {
    const phone = assignedWasher?.phone?.replace(/\D/g, "").replace(/^0/, "234") || CONTACT.whatsappPrimary;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(`Hi, I'm the customer for booking ${track?.code || ""}`)}`, "_blank");
  }

  if (!track) {
    return (
      <section className="px-6 py-16 text-center">
        <p className="type-body text-soft">No active booking to track. Enter your code under “My Booking”.</p>
        <button onClick={() => setScreen("lookup")} className="mt-4 rounded-xl bg-accent px-5 py-3 font-display font-bold text-white">Find my booking</button>
      </section>
    );
  }

  const stepIndex = status === "completed" ? 3 : status === "arrived" ? 2 : 1;

  return (
    <section aria-label="Live washer tracking">
      <div className="bg-accent px-6 pb-5 pt-6 text-paper">
        <div className="type-overline text-gold">Live tracking</div>
        <h1 className="type-h2 mt-1 text-paper">🗺️ Your washer is on the way</h1>
        <p className="type-body-sm mt-1 opacity-80">Follow your washer in real time.</p>
      </div>

      <div className="relative z-[2] mx-4 -mt-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.1)]">
        <span className="h-3 w-3 flex-shrink-0 rounded-full bg-[var(--color-ok)]" style={{ animation: "pulseDot 1.5s ease infinite" }} />
        <div>
          <div className="font-display text-[13px] font-bold text-ink">
            {status === "completed" ? "Wash complete!" : status === "arrived" ? "Washer has arrived" : "Washer assigned — heading your way"}
          </div>
          <div className="type-caption">{eta}</div>
        </div>
      </div>

      <div className="m-4 overflow-hidden rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.12)]">
        <div ref={mapEl} className="h-[320px] w-full" role="img" aria-label="Map showing washer location" />
      </div>

      <div className="mx-4 mb-4 flex items-center gap-3.5 rounded-2xl border border-black/8 bg-white p-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-light text-[24px]" aria-hidden>🧑‍🔧</span>
        <div className="flex-1">
          <div className="font-display text-[15px] font-extrabold text-ink">{assignedWasher?.fullname || "Your washer"}</div>
          <div className="type-caption">Verified INIDETO partner</div>
          <div className="text-[12px] font-semibold text-accent">⭐ {assignedWasher?.rating_avg?.toFixed(1) || "—"}</div>
        </div>
        <button onClick={callWasher} aria-label="Message washer on WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-[20px]">💬</button>
      </div>

      <div className="mx-4 mb-4">
        <button onClick={toggleLocation}
          className={`flex w-full items-center gap-2.5 rounded-xl border-[1.5px] px-4 py-3 text-left font-display text-[13px] font-bold transition-colors ${
            sharing === "on" ? "border-[var(--color-ok)]/35 bg-[var(--color-ok)]/8 text-[#1a6b3c]"
            : sharing === "error" ? "border-gold/35 bg-gold/8 text-[#7a5e00]"
            : "border-black/12 bg-black/[0.04] text-ink"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${sharing === "on" ? "bg-[var(--color-ok)]" : sharing === "error" ? "bg-gold" : "bg-black/20"}`} />
          {sharing === "on" ? "📍 Sharing your live location" : sharing === "error" ? "Location unavailable — tap to retry" : "📍 Share my live location with washer"}
        </button>
      </div>

      <ol className="mx-4 mb-4">
        {steps.map((s, i) => {
          const state = i < stepIndex ? "done" : i === stepIndex ? "active" : "pending";
          return (
            <li key={s.key} className="flex items-start gap-3 border-b border-black/6 py-2.5 last:border-b-0">
              <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[12px] ${
                state === "done" ? "bg-accent text-white" : state === "active" ? "border-2 border-water bg-[#e3f2fd] text-water" : "bg-black/6 text-soft"}`} aria-hidden>{s.icon}</span>
              <span className={`text-[13px] leading-[1.5] ${state === "done" ? "text-soft line-through opacity-60" : ""}`}>
                <strong className="block font-bold">{s.title}</strong>{s.desc}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mx-4 mb-12 flex gap-2.5">
        {bookingData && (
          <button onClick={() => setScreen("receipt")} className="flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 font-display text-[14px] font-bold text-accent">🧾 View receipt</button>
        )}
        <button onClick={() => setScreen("rating")} className="flex-1 rounded-xl bg-accent px-4 py-3 font-display text-[14px] font-bold text-white">⭐ Rate wash</button>
      </div>
    </section>
  );
}

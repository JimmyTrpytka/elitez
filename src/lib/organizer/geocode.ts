"use server";

import { getCurrentUser } from "@/lib/auth/user";

export type GeocodeResult = { ok: true; lat: number; lng: number; label: string } | { ok: false };

/**
 * Najde bod na mapě podle adresy (OpenStreetMap Nominatim, zdarma).
 * Jen pro přihlášené (formulář eventu) – služba má limit 1 dotaz za sekundu.
 */
export async function geocodeAddress(query: string, country: string | null): Promise<GeocodeResult> {
  const q = query.trim().slice(0, 250);
  if (q.length < 3) return { ok: false };
  const user = await getCurrentUser();
  if (!user) return { ok: false };

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  if (country && /^[A-Z]{2}$/.test(country)) url.searchParams.set("countrycodes", country.toLowerCase());
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "ELITEZ-Club/1.0 (+https://www.elitezclub.eu)", "Accept-Language": "cs,en" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { ok: false };
    const rows = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
    const first = rows[0];
    if (!first) return { ok: false };
    const lat = Number(first.lat);
    const lng = Number(first.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { ok: false };
    return { ok: true, lat, lng, label: first.display_name.slice(0, 200) };
  } catch {
    return { ok: false };
  }
}

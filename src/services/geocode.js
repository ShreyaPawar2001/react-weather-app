// src/services/geocode.js
import { safeFetch } from "../lib/fetcher";

const GEO_BASE = "https://geocoding-api.open-meteo.com/v1";

/**
 * Search for cities by name (Open-Meteo forward geocoding).
 * Returns: { results: [{ id, name, latitude, longitude, country, country_code, admin1, ... }] }
 */
export async function searchCity(q, count = 10) {
  if (!q || !q.trim()) return { results: [] };
  const params = new URLSearchParams({
    name: q.trim(),
    count: String(count),
    language: "en",
    format: "json",
  });
  return safeFetch(`${GEO_BASE}/search?${params.toString()}`);
}

/**
 * Reverse geocode: coords -> nearest city-like place (Nominatim).
 * Returns a normalized shape: { results: [ { name, country, country_code, latitude, longitude, admin1 } ] }
 */
export async function reverseGeocode(lat, lon) {
  if (lat == null || lon == null) return { results: [] };

  // Nominatim reverse endpoint (no key). Keep usage light.
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: "jsonv2",
    zoom: "10",             // ~city level
    addressdetails: "1",
  });

  const raw = await safeFetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`);
  const addr = raw?.address || {};

  // Pick a sensible city-like name
  const cityLike =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.hamlet ||
    addr.suburb ||
    addr.county ||
    raw?.name ||
    "Unknown";

  const result = {
    id: raw?.osm_id,
    name: cityLike,
    country: addr.country || null,
    country_code: (addr.country_code || "").toUpperCase() || null,
    latitude: raw?.lat ? Number(raw.lat) : lat,
    longitude: raw?.lon ? Number(raw.lon) : lon,
    admin1: addr.state || addr.region || undefined,
  };

  return { results: [result] };
}

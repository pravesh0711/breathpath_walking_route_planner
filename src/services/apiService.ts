import { AutocompletePlace, LocationPoint } from '../types/route';

/**
 * Searches worldwide locations via /api/places/autocomplete
 */
export async function fetchPlaceSuggestions(
  query: string,
  signal?: AbortSignal
): Promise<AutocompletePlace[]> {
  const cleanQuery = query.trim();
  if (cleanQuery.length < 2) return [];

  const url = `/api/places/autocomplete?q=${encodeURIComponent(cleanQuery)}`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`Autocomplete server returned status ${res.status}`);
    }
    const data = await res.json();
    return Array.isArray(data.results) ? data.results : [];
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw error; // Re-throw aborts so caller can ignore them cleanly
    }
    console.error('Failed to fetch place suggestions:', error);
    // If backend endpoint is unreachable, fallback to client-side Photon request
    return fetchDirectPhoton(cleanQuery, signal);
  }
}

/**
 * Client-side direct fallback if backend proxy fails
 */
async function fetchDirectPhoton(
  query: string,
  signal?: AbortSignal
): Promise<AutocompletePlace[]> {
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8`;
    const res = await fetch(photonUrl, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data || !Array.isArray(data.features)) return [];

    return data.features.map((f: any, idx: number) => {
      const p = f.properties || {};
      const coords = f.geometry?.coordinates || [0, 0];
      const name = p.name || p.city || p.street || query;
      const addressParts = [p.street, p.city, p.state || p.county, p.country].filter(Boolean);
      const formatted_address = addressParts.length > 0 ? `${name}, ${addressParts.join(', ')}` : name;

      let placeType = 'poi';
      const osmVal = p.osm_value || '';
      if (['city', 'town', 'village'].includes(osmVal)) placeType = 'city';
      else if (['aerodrome', 'airport'].includes(osmVal)) placeType = 'airport';
      else if (['station', 'subway'].includes(osmVal)) placeType = 'station';
      else if (['park', 'garden'].includes(osmVal)) placeType = 'park';

      return {
        place_id: p.osm_id ? `osm-${p.osm_id}` : `photon-${idx}-${Date.now()}`,
        name,
        formatted_address,
        latitude: coords[1],
        longitude: coords[0],
        city: p.city || p.county,
        region: p.state,
        country: p.country,
        place_type: placeType,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Reverse geocodes coordinates into a readable location name
 */
export async function reverseGeocode(lat: number, lng: number): Promise<LocationPoint> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'BreathPath-Route-Planner/2.0',
        },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const name =
        addr.road ||
        addr.suburb ||
        addr.neighbourhood ||
        addr.city ||
        addr.town ||
        'Current Location';
      const formatted = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

      return {
        name,
        address: formatted,
        lat,
        lng,
        city: addr.city || addr.town,
        region: addr.state,
        country: addr.country,
        place_type: 'poi',
      };
    }
  } catch {
    // Ignore and return fallback
  }

  return {
    name: 'Current Location',
    address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    lat,
    lng,
  };
}

/**
 * Fetches real Open-Meteo Air Quality for given coordinates
 */
export async function fetchLiveAirQuality(lat: number, lng: number): Promise<{
  aqi: number;
  pm25: number;
  label: string;
} | null> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm2_5`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      const current = data.current;
      if (current && typeof current.us_aqi === 'number') {
        const aqi = Math.round(current.us_aqi);
        const pm25 = typeof current.pm2_5 === 'number' ? Math.round(current.pm2_5) : 15;
        let label = 'Good';
        if (aqi > 150) label = 'Unhealthy';
        else if (aqi > 100) label = 'Unhealthy for Sensitive Groups';
        else if (aqi > 50) label = 'Moderate';

        return { aqi, pm25, label };
      }
    }
  } catch {
    // Air Quality API failure handled gracefully per PRD US-003
  }
  return null;
}


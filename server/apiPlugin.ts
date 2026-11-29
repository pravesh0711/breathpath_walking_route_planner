import type { Plugin, ViteDevServer, PreviewServer } from 'vite';

export interface AutocompletePlace {
  place_id: string;
  name: string;
  formatted_address: string;
  latitude: number;
  longitude: number;
  country?: string;
  region?: string;
  city?: string;
  place_type?: string;
}

// In-memory cache for geocoding and routing queries (TTL: 15 minutes)
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const cache = new Map<string, CacheEntry<any>>();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache<T>(key: string, data: T): void {
  // Simple LRU size limit
  if (cache.size > 500) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

// Popular fallback locations if offline or API rate limited
const FALLBACK_POPULAR_PLACES: AutocompletePlace[] = [
  // Delhi
  {
    place_id: 'delhi-in',
    name: 'Delhi',
    formatted_address: 'Delhi, National Capital Territory of Delhi, India',
    latitude: 28.6139,
    longitude: 77.2090,
    city: 'Delhi',
    region: 'NCT Delhi',
    country: 'India',
    place_type: 'city',
  },
  {
    place_id: 'new-delhi-in',
    name: 'New Delhi',
    formatted_address: 'New Delhi, Delhi, India',
    latitude: 28.6143,
    longitude: 77.1994,
    city: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    place_type: 'city',
  },
  {
    place_id: 'delhi-airport-in',
    name: 'Indira Gandhi International Airport (DEL)',
    formatted_address: 'Palam, New Delhi, Delhi, India',
    latitude: 28.5562,
    longitude: 77.1000,
    city: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    place_type: 'airport',
  },
  {
    place_id: 'delhi-railway-in',
    name: 'New Delhi Railway Station',
    formatted_address: 'Bhavbhuti Marg, Ratan Lal Market, Kamla Market, New Delhi, India',
    latitude: 28.6429,
    longitude: 77.2195,
    city: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    place_type: 'station',
  },
  {
    place_id: 'connaught-place-in',
    name: 'Connaught Place',
    formatted_address: 'Connaught Place, New Delhi, Delhi, India',
    latitude: 28.6315,
    longitude: 77.2167,
    city: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    place_type: 'commercial',
  },
  {
    place_id: 'india-gate-in',
    name: 'India Gate',
    formatted_address: 'Kartavya Path, India Gate, New Delhi, Delhi, India',
    latitude: 28.6129,
    longitude: 77.2295,
    city: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    place_type: 'monument',
  },
  // London
  {
    place_id: 'london-uk',
    name: 'London',
    formatted_address: 'London, Greater London, England, United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    city: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    place_type: 'city',
  },
  {
    place_id: 'london-city-centre-uk',
    name: 'London City Centre',
    formatted_address: 'Trafalgar Square, London, WC2N 5DN, United Kingdom',
    latitude: 51.5080,
    longitude: -0.1281,
    city: 'London',
    region: 'England',
    country: 'United Kingdom',
    place_type: 'city',
  },
  {
    place_id: 'london-heathrow-uk',
    name: 'London Heathrow Airport (LHR)',
    formatted_address: 'Hounslow, Greater London, TW6 1AP, United Kingdom',
    latitude: 51.4700,
    longitude: -0.4543,
    city: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    place_type: 'airport',
  },
  // New York
  {
    place_id: 'new-york-ny-usa',
    name: 'New York',
    formatted_address: 'New York, NY, United States',
    latitude: 40.7128,
    longitude: -74.0060,
    city: 'New York',
    region: 'New York',
    country: 'United States',
    place_type: 'city',
  },
  {
    place_id: 'manhattan-ny-usa',
    name: 'Manhattan',
    formatted_address: 'Manhattan, New York, NY, United States',
    latitude: 40.7831,
    longitude: -73.9712,
    city: 'New York',
    region: 'New York',
    country: 'United States',
    place_type: 'city',
  },
  {
    place_id: 'brooklyn-ny-usa',
    name: 'Brooklyn',
    formatted_address: 'Brooklyn, New York, NY, United States',
    latitude: 40.6782,
    longitude: -73.9442,
    city: 'New York',
    region: 'New York',
    country: 'United States',
    place_type: 'city',
  },
  {
    place_id: 'jfk-airport-ny-usa',
    name: 'John F. Kennedy International Airport (JFK)',
    formatted_address: 'Queens, NY 11430, United States',
    latitude: 40.6413,
    longitude: -73.7781,
    city: 'New York',
    region: 'New York',
    country: 'United States',
    place_type: 'airport',
  },
  // San Francisco
  {
    place_id: 'sf-civic-center',
    name: 'Civic Center',
    formatted_address: 'Civic Center, San Francisco, CA, United States',
    latitude: 37.7795,
    longitude: -122.4170,
    city: 'San Francisco',
    region: 'California',
    country: 'United States',
    place_type: 'park',
  },
  {
    place_id: 'sf-salesforce-park',
    name: 'Salesforce Park',
    formatted_address: '425 Mission St, San Francisco, CA 94105, United States',
    latitude: 37.7897,
    longitude: -122.3972,
    city: 'San Francisco',
    region: 'California',
    country: 'United States',
    place_type: 'park',
  },
];

/**
 * Searches worldwide locations using Photon (Komoot / OpenStreetMap) + Nominatim fallback
 */
async function searchPlaces(query: string): Promise<AutocompletePlace[]> {
  const cleanQuery = query.trim();
  if (cleanQuery.length < 2) return [];

  const cacheKey = `places:${cleanQuery.toLowerCase()}`;
  const cached = getCached<AutocompletePlace[]>(cacheKey);
  if (cached) return cached;

  // 1. Try Photon API (very fast, global fuzzy search, no API key required)
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleanQuery)}&limit=8`;
    const res = await fetch(photonUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'BreathPath-Route-Planner/2.0',
      },
      signal: AbortSignal.timeout(3500),
    });

    if (res.ok) {
      const data = (await res.json()) as any;
      if (data && Array.isArray(data.features) && data.features.length > 0) {
        const results: AutocompletePlace[] = data.features.map((f: any, idx: number) => {
          const p = f.properties || {};
          const coords = f.geometry?.coordinates || [0, 0];
          const name = p.name || p.city || p.street || cleanQuery;

          // Build clean formatted address
          const addressParts = [
            p.street,
            p.city,
            p.state || p.county,
            p.country,
          ].filter(Boolean);

          const formatted_address =
            addressParts.length > 0
              ? `${name}, ${addressParts.join(', ')}`
              : name;

          // Map place_type to friendly categories
          let placeType = 'poi';
          const osmVal = p.osm_value || '';
          if (['city', 'town', 'village', 'municipality'].includes(osmVal)) placeType = 'city';
          else if (['aerodrome', 'airport'].includes(osmVal)) placeType = 'airport';
          else if (['station', 'subway', 'halt', 'tram_stop'].includes(osmVal)) placeType = 'station';
          else if (['park', 'garden', 'nature_reserve'].includes(osmVal)) placeType = 'park';
          else if (['commercial', 'retail'].includes(osmVal)) placeType = 'commercial';
          else if (['historic', 'monument', 'memorial'].includes(osmVal)) placeType = 'monument';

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

        // Deduplicate by close coordinates (within 500m)
        const unique = results.filter((item, index, self) =>
          index === self.findIndex((t) => (
            Math.abs(t.latitude - item.latitude) < 0.005 &&
            Math.abs(t.longitude - item.longitude) < 0.005
          ))
        );

        setCache(cacheKey, unique);
        return unique;
      }
    }
  } catch (err) {
    // Photon failed or timed out, attempt Nominatim
  }

  // 2. Try Nominatim OpenStreetMap fallback
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanQuery)}&limit=8&addressdetails=1`;
    const res = await fetch(nomUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'BreathPath-Route-Planner/2.0 (contact@breathpath.local)',
      },
      signal: AbortSignal.timeout(3500),
    });

    if (res.ok) {
      const data = (await res.json()) as any[];
      if (Array.isArray(data) && data.length > 0) {
        const results: AutocompletePlace[] = data.map((item: any) => {
          const addr = item.address || {};
          const name = item.name || item.display_name.split(',')[0];
          return {
            place_id: `nom-${item.place_id}`,
            name,
            formatted_address: item.display_name,
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
            city: addr.city || addr.town || addr.village || addr.county,
            region: addr.state,
            country: addr.country,
            place_type: item.type === 'aeroway' ? 'airport' : item.type === 'railway' ? 'station' : 'poi',
          };
        });

        setCache(cacheKey, results);
        return results;
      }
    }
  } catch (err) {
    // Fall through to fallback
  }

  // 3. Match against fallback popular places
  const lowerQ = cleanQuery.toLowerCase();
  const matchedFallbacks = FALLBACK_POPULAR_PLACES.filter(
    (p) =>
      p.name.toLowerCase().includes(lowerQ) ||
      p.formatted_address.toLowerCase().includes(lowerQ) ||
      (p.city && p.city.toLowerCase().includes(lowerQ)) ||
      (p.country && p.country.toLowerCase().includes(lowerQ))
  );

  return matchedFallbacks;
}

/**
 * Vite plugin that serves /api/places/autocomplete and /api/routes/compare
 */
export function breathPathApiPlugin(): Plugin {
  return {
    name: 'breathpath-api-plugin',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        const parsedUrl = new URL(req.url, 'http://localhost');

        // GET /api/places/autocomplete?q=...
        if (parsedUrl.pathname === '/api/places/autocomplete') {
          const q = parsedUrl.searchParams.get('q') || '';

          if (!q.trim() || q.trim().length < 2) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ query: q, results: [] }));
            return;
          }

          try {
            const places = await searchPlaces(q);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'public, max-age=300');
            res.end(JSON.stringify({ query: q, results: places }));
          } catch (error: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Failed to search places', details: error?.message }));
          }
          return;
        }

        // Pass to next middleware
        next();
      });
    },

    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        const parsedUrl = new URL(req.url, 'http://localhost');

        if (parsedUrl.pathname === '/api/places/autocomplete') {
          const q = parsedUrl.searchParams.get('q') || '';
          if (!q.trim() || q.trim().length < 2) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ query: q, results: [] }));
            return;
          }

          try {
            const places = await searchPlaces(q);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'public, max-age=300');
            res.end(JSON.stringify({ query: q, results: places }));
          } catch (error: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Failed to search places', details: error?.message }));
          }
          return;
        }

        next();
      });
    },
  };
}

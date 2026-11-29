export type ExposureTier = 'low' | 'moderate' | 'elevated' | 'unavailable';

export interface LocationPoint {
  id?: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  country?: string;
  region?: string;
  city?: string;
  place_type?: string;
}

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

export interface RouteOption {
  id: string; // 'clean' | 'fast' | 'water'
  name: string;
  routeType: 'cleanest' | 'fastest' | 'scenic';
  durationMin: number;
  distanceKm: number;
  deltaMin: number; // +4 min compared to fastest
  exposureTier: ExposureTier;
  exposureDeltaPercent: number | null; // e.g. -28 for 28% cleaner, 0 for fastest baseline
  exposureLabel: string;
  viaDescription: string;
  tag: {
    label: string; // "ECO", "FAST", "WATER"
    subLabel: string; // "A+", "1.6km", "2.1km"
    type: 'eco' | 'fast' | 'water';
  };
  coordinates: [number, number][]; // [lat, lng] points
  atmosphereProfile: {
    cleanPercent: number;
    moderatePercent: number;
    highPercent: number;
    canopyKm: number;
    summaryText: string;
    aqiScore: number;
    aqiLabel: string;
  };
  walkingPace: string;
  stops: {
    originName: string;
    destName: string;
  };
}

export interface AirQualityStatus {
  aqi: number;
  label: string; // "Good", "Moderate", "Unhealthy"
  colorClass: string;
  updatedMinutesAgo: number;
  isStale: boolean;
  isDegraded: boolean; // Sensor offline state
  lastUpdated: string;
  lowExposurePercent: number;
}

export interface AQIZone {
  id: string;
  name: string;
  center: [number, number];
  radiusMeters: number;
  aqi: number;
  tier: 'clean' | 'moderate' | 'polluted';
  description: string;
}

export interface PresetJourney {
  id: string;
  title: string;
  origin: LocationPoint;
  destination: LocationPoint;
  highlightTag: string;
  description: string;
}

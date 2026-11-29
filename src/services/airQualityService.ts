import { AirQualityStatus, AQIZone, ExposureTier } from '../types/route';

// Simulated municipal & microclimate sensor grids
export const CITY_AQI_ZONES: AQIZone[] = [
  {
    id: 'zone-park-elm',
    name: 'Elm Park Canopy Zone',
    center: [37.7795, -122.4170],
    radiusMeters: 450,
    aqi: 22,
    tier: 'clean',
    description: 'High tree canopy density and traffic exclusion corridor',
  },
  {
    id: 'zone-civic-gardens',
    name: 'Civic Plaza Greenery',
    center: [37.7810, -122.4135],
    radiusMeters: 380,
    aqi: 28,
    tier: 'clean',
    description: 'Protected pedestrian plaza with fountain microclimate',
  },
  {
    id: 'zone-market-arterial',
    name: 'Market Street Arterial Corridor',
    center: [37.7830, -122.4100],
    radiusMeters: 550,
    aqi: 68,
    tier: 'moderate',
    description: 'Bustling transit and mixed vehicular corridor',
  },
  {
    id: 'zone-canal-waterfront',
    name: 'Canal Promenade Waterfront',
    center: [37.7750, -122.4080],
    radiusMeters: 500,
    aqi: 32,
    tier: 'clean',
    description: 'Coastal breeze ventilation with low localized exhaust',
  },
  {
    id: 'zone-mission-crossing',
    name: 'Mission & 5th Busy Intersection',
    center: [37.7820, -122.4060],
    radiusMeters: 300,
    aqi: 92,
    tier: 'polluted',
    description: 'Congested intersection canyon with idling vehicle emissions',
  },
];

export function getAirQualityStatus(isDegraded: boolean): AirQualityStatus {
  if (isDegraded) {
    return {
      aqi: 0,
      label: 'Unavailable',
      colorClass: 'text-gray-400 bg-gray-100',
      updatedMinutesAgo: 65,
      isStale: true,
      isDegraded: true,
      lastUpdated: 'Sensors Offline',
      lowExposurePercent: 0,
    };
  }

  return {
    aqi: 42,
    label: 'Good',
    colorClass: 'text-emerald-700 bg-emerald-50 border border-emerald-200',
    updatedMinutesAgo: 14,
    isStale: false,
    isDegraded: false,
    lastUpdated: '14m ago',
    lowExposurePercent: 68,
  };
}

/**
 * Calculates exposure along a set of coordinates using nearest sensor zones
 * PRD formula: Exposure = sum(Segment Pollutant Concentration * Segment Duration)
 */
export function calculatePolylineExposure(
  coordinates: [number, number][],
  durationMinutes: number,
  isDegraded: boolean
): {
  exposureScore: number;
  tier: ExposureTier;
  cleanPercent: number;
  moderatePercent: number;
  highPercent: number;
} {
  if (isDegraded || coordinates.length === 0) {
    return {
      exposureScore: 0,
      tier: 'unavailable',
      cleanPercent: 0,
      moderatePercent: 0,
      highPercent: 0,
    };
  }

  let totalWeightedAqi = 0;
  let cleanPoints = 0;
  let moderatePoints = 0;
  let highPoints = 0;

  // Sample points along the polyline
  coordinates.forEach(([lat, lng]) => {
    // Determine closest microclimate zone
    let pointAqi = 45; // baseline urban background
    let minDistance = Infinity;

    for (const zone of CITY_AQI_ZONES) {
      const dLat = (lat - zone.center[0]) * 111320;
      const dLng = (lng - zone.center[1]) * 88000;
      const dist = Math.sqrt(dLat * dLat + dLng * dLng);

      if (dist < minDistance && dist < zone.radiusMeters * 1.5) {
        minDistance = dist;
        // Inverse distance weighting
        const factor = Math.max(0, 1 - dist / (zone.radiusMeters * 1.5));
        pointAqi = Math.round(zone.aqi * factor + 45 * (1 - factor));
      }
    }

    totalWeightedAqi += pointAqi;
    if (pointAqi <= 35) cleanPoints++;
    else if (pointAqi <= 70) moderatePoints++;
    else highPoints++;
  });

  const avgAqi = totalWeightedAqi / coordinates.length;
  // Cumulative exposure proxy
  const exposureScore = avgAqi * durationMinutes;

  let tier: ExposureTier = 'moderate';
  if (avgAqi < 38) tier = 'low';
  else if (avgAqi > 75) tier = 'elevated';

  const total = coordinates.length;
  const cleanPercent = Math.round((cleanPoints / total) * 100);
  const moderatePercent = Math.round((moderatePoints / total) * 100);
  const highPercent = Math.max(0, 100 - cleanPercent - moderatePercent);

  return {
    exposureScore,
    tier,
    cleanPercent,
    moderatePercent,
    highPercent,
  };
}

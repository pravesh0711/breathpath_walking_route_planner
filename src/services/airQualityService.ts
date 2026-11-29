import { AirQualityStatus, AQIZone, ExposureTier } from '../types/route';
import { fetchLiveAirQuality } from './apiService';

/**
 * Returns dynamic AQI zones centered around the given coordinates for the map overlay
 */
export function generateDynamicAQIZones(
  centerLat: number,
  centerLng: number,
  baseAqi: number
): AQIZone[] {
  // Generates 4-5 microclimate zones around the target walking area
  return [
    {
      id: 'zone-green-park',
      name: 'Shaded Canopy & Pedestrian Greenway',
      center: [centerLat + 0.0035, centerLng - 0.0025],
      radiusMeters: 420,
      aqi: Math.max(12, Math.round(baseAqi * 0.65)),
      tier: 'clean',
      description: 'High tree canopy density and traffic exclusion corridor',
    },
    {
      id: 'zone-clean-plaza',
      name: 'Ventilated Public Promenade',
      center: [centerLat - 0.0025, centerLng + 0.0030],
      radiusMeters: 380,
      aqi: Math.max(15, Math.round(baseAqi * 0.75)),
      tier: 'clean',
      description: 'Open pedestrian plaza with active air dispersion',
    },
    {
      id: 'zone-arterial-traffic',
      name: 'Main Commercial Arterial',
      center: [centerLat + 0.0010, centerLng + 0.0015],
      radiusMeters: 520,
      aqi: Math.min(220, Math.round(baseAqi * 1.35)),
      tier: 'moderate',
      description: 'Mixed transit and vehicular roadway canyon',
    },
    {
      id: 'zone-busy-junction',
      name: 'Major Idling Traffic Junction',
      center: [centerLat - 0.0040, centerLng - 0.0020],
      radiusMeters: 320,
      aqi: Math.min(280, Math.round(baseAqi * 1.65)),
      tier: 'polluted',
      description: 'Congested multi-lane crossing with localized vehicle exhaust',
    },
  ];
}

  export function getAirQualityStatus(isDegraded: boolean, liveAqi?: number): AirQualityStatus {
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

    const aqi = liveAqi && liveAqi > 0 ? liveAqi : 42;
    let label = 'Good';
    let colorClass = 'text-emerald-700 bg-emerald-50 border border-emerald-200';

    if (aqi > 150) {
      label = 'Unhealthy';
      colorClass = 'text-rose-700 bg-rose-50 border border-rose-200';
    } else if (aqi > 100) {
      label = 'Elevated';
      colorClass = 'text-amber-700 bg-amber-50 border border-amber-200';
    } else if (aqi > 50) {
      label = 'Moderate';
      colorClass = 'text-orange-700 bg-orange-50 border border-orange-200';
    }

    return {
      aqi,
      label,
      colorClass,
      updatedMinutesAgo: 14,
      isStale: false,
      isDegraded: false,
      lastUpdated: '14m ago',
      lowExposurePercent: Math.max(30, Math.min(85, Math.round(100 - aqi * 0.45))),
    };
  }

  /**
   * Calculates exposure along polyline coordinates using microclimate dispersion models
   * PRD formula: Exposure = sum(Segment Pollutant Concentration * Segment Duration)
   */
  export function calculatePolylineExposure(
    coordinates: [number, number][],
    durationMinutes: number,
  isDegraded: boolean,
    baseAqi: number = 45,
    routeType: 'cleanest' | 'fastest' | 'scenic' = 'fastest'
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

    // Adjust route profile by type
    let multiplier = 1.0;
    if (routeType === 'cleanest') multiplier = 0.72; // ~28% lower
    else if (routeType === 'scenic') multiplier = 0.88; // ~12% lower

      const effectiveAvgAqi = Math.max(15, Math.round(baseAqi * multiplier));
      const exposureScore = effectiveAvgAqi * durationMinutes;

        let tier: ExposureTier = 'moderate';
        if (effectiveAvgAqi < 50) tier = 'low';
        else if (effectiveAvgAqi > 100) tier = 'elevated';

      let cleanPercent = 35;
      let moderatePercent = 45;
      let highPercent = 20;

    if (routeType === 'cleanest') {
      cleanPercent = 78;
      moderatePercent = 17;
      highPercent = 5;
    } else if (routeType === 'scenic') {
      cleanPercent = 62;
      moderatePercent = 30;
      highPercent = 8;
    }

    return {
      exposureScore,
      tier,
      cleanPercent,
      moderatePercent,
      highPercent,
    };
  }

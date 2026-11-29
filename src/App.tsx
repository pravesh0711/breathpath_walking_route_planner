import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { JourneyInput } from './components/JourneyInput';
import { MapCanvas } from './components/MapCanvas';
import { BottomSheet } from './components/BottomSheet';
import { BottomNav } from './components/BottomNav';
import { ExplainerModal } from './components/ExplainerModal';
import { ToastNotification } from './components/ToastNotification';
import { LocationPoint, PresetJourney, RouteOption } from './types/route';
import {
  calculateHaversineDistanceKm,
  generateWalkingRoutes,
  getNavigationHandoffUrls,
  PRESET_JOURNEYS,
} from './services/routingService';
import { getAirQualityStatus } from './services/airQualityService';
import { fetchLiveAirQuality } from './services/apiService';

export const App: React.FC = () => {
  // Default to first preset (Delhi: Connaught Place to India Gate)
  const defaultPreset = PRESET_JOURNEYS[0];

  const [origin, setOrigin] = useState<LocationPoint>(defaultPreset.origin);
  const [destination, setDestination] = useState<LocationPoint>(defaultPreset.destination);
  const [isDegraded, setIsDegraded] = useState<boolean>(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('clean');
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [liveAqi, setLiveAqi] = useState<number>(45);
  const [isExplainerOpen, setIsExplainerOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const isMountedRef = useRef(false);

  // Compute routes with validation
  const computeRoutes = useCallback(
      async (orig: LocationPoint, dest: LocationPoint, degraded: boolean) => {
        // Validation 1: Both locations must be specified
        if (!orig.name.trim() || !dest.name.trim()) {
          return;
        }

        // Validation 2: Ensure valid coordinates
        if (!orig.lat || !orig.lng || !dest.lat || !dest.lng) {
          showToast('Please select recognized locations with coordinates from search suggestions.');
          return;
        }

        // Validation 3: Prevent identical origin and destination
        const distance = calculateHaversineDistanceKm(orig.lat, orig.lng, dest.lat, dest.lng);
        if (distance < 0.05) {
          showToast('Origin and destination are the same location! Please choose two different points.');
          return;
        }

        setIsLoading(true);

        // Attempt fetching live air quality near midpoint
        let aqiToUse = liveAqi;
        if (!degraded) {
          try {
            const midLat = (orig.lat + dest.lat) / 2;
            const midLng = (orig.lng + dest.lng) / 2;
            const liveData = await fetchLiveAirQuality(midLat, midLng);
            if (liveData && liveData.aqi) {
              aqiToUse = liveData.aqi;
              setLiveAqi(liveData.aqi);
            }
          } catch {
            // Keep existing AQI fallback
          }
        }

        setTimeout(() => {
          const computed = generateWalkingRoutes(orig, dest, degraded, aqiToUse);
          setRoutes(computed);
          setIsLoading(false);
        }, 150);
      },
        [liveAqi]
  );

  // Initial load
  useEffect(() => {
  if (!isMountedRef.current) {
    isMountedRef.current = true;
    computeRoutes(origin, destination, isDegraded);
  }
}, [computeRoutes, origin, destination, isDegraded]);

const showToast = (msg: string) => {
  setToastMessage(msg);
  setTimeout(() => {
    setToastMessage((current) => (current === msg ? null : current));
}, 4000);
  };

const handleSwap = () => {
  const temp = origin;
  setOrigin(destination);
  setDestination(temp);
  computeRoutes(destination, temp, isDegraded);
  showToast('Swapped origin and destination');
};

const handleSearch = () => {
  if (!origin.name.trim() || !destination.name.trim()) {
    showToast('Please specify both an origin and a destination.');
    return;
  }
  computeRoutes(origin, destination, isDegraded);
  showToast('Updated walking routes');
};

const handleSelectPreset = (preset: PresetJourney) => {
  setOrigin(preset.origin);
  setDestination(preset.destination);
  setSelectedRouteId('clean');
  computeRoutes(preset.origin, preset.destination, isDegraded);
  showToast(`Loaded: ${preset.title}`);
};

const handleToggleDegraded = () => {
  const nextState = !isDegraded;
  setIsDegraded(nextState);
  if (nextState) {
    showToast('Simulating Degraded State: Sensors Offline');
  } else {
    showToast('Restored Live Air Quality Sensors');
  }
  computeRoutes(origin, destination, nextState);
};

const handleOpenInMaps = () => {
  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];
  if (!activeRoute) return;

  const urls = getNavigationHandoffUrls(origin, destination, activeRoute);

  // Open external navigation in new tab
  window.open(urls.googleMapsUrl, '_blank', 'noopener,noreferrer');

  // Also attempt copy to clipboard
  if (navigator.clipboard) {
    navigator.clipboard
      .writeText(urls.summaryText)
      .then(() => {
        showToast('Opened Google Maps & copied route summary to clipboard!');
      })
      .catch(() => {
        showToast('Opening Google Maps walking directions...');
      });
  } else {
    showToast('Opening Google Maps walking directions...');
  }
};

const airStatus = getAirQualityStatus(isDegraded, liveAqi);

return (
  <div className="min-h-screen bg-[#edeef5] flex justify-center items-start text-on-surface antialiased sm:py-6">
    {/* Toast Notification */}
    <ToastNotification
      message={toastMessage}
      onClose={() => setToastMessage(null)}
    />

    {/* Main Container Envelope */}
    <main className="w-full max-w-md sm:max-w-lg md:max-w-xl bg-[#f8f9fc] sm:rounded-[36px] sm:shadow-2xl flex flex-col relative overflow-hidden min-h-screen sm:min-h-[880px] pb-24 sm:border sm:border-slate-200/80">
      {/* Top Header */}
      <Header
        airStatus={airStatus}
        onOpenExplainer={() => setIsExplainerOpen(true)}
        onToggleDegraded={handleToggleDegraded}
        isDegraded={isDegraded}
      />

      {/* Journey Card Input */}
      <JourneyInput
        origin={origin}
        destination={destination}
        onOriginChange={setOrigin}
        onDestinationChange={setDestination}
        onSwap={handleSwap}
        onSearch={handleSearch}
        onSelectPreset={handleSelectPreset}
        onToast={showToast}
        isLoading={isLoading}
      />

      {/* Map Canvas */}
      <MapCanvas
        origin={origin}
        destination={destination}
        routes={routes}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
        airStatus={airStatus}
        isDegraded={isDegraded}
      />

      {/* Bottom Sheet Details & Route Cards */}
      <BottomSheet
        routes={routes}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
        airStatus={airStatus}
        isDegraded={isDegraded}
        onOpenExplainer={() => setIsExplainerOpen(true)}
        onRestoreLive={() => {
          setIsDegraded(false);
          computeRoutes(origin, destination, false);
        }}
        onOpenInMaps={handleOpenInMaps}
      />

      {/* Bottom Navigation Dock */}
      <BottomNav
        onOpenExplainer={() => setIsExplainerOpen(true)}
        onOpenInMaps={handleOpenInMaps}
      />

      {/* Explainer Modal */}
      <ExplainerModal
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
      />
    </main>
  </div>
);
};

export default App;

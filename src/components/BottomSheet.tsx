import React from 'react';
import { AirQualityStatus, RouteOption } from '../types/route';
import { RouteCard } from './RouteCard';
import { AtmosphereProfile } from './AtmosphereProfile';
import { DegradedAlert } from './DegradedAlert';

interface BottomSheetProps {
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
  airStatus: AirQualityStatus;
  isDegraded: boolean;
  onOpenExplainer: () => void;
  onRestoreLive: () => void;
  onOpenInMaps: () => void;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  airStatus,
  isDegraded,
  onOpenExplainer,
  onRestoreLive,
  onOpenInMaps,
}) => {
  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  return (
    <section className="relative z-30 -mt-8 bg-white rounded-t-[34px] shadow-2xl px-4 pt-3 pb-8 flex flex-col gap-4 border-t border-slate-100">
      {/* Handle Bar Notch */}
      <div className="w-12 h-1.5 rounded-full bg-slate-300 self-center opacity-80 mb-1" />

      {/* Status Subheader Bar */}
      <div className="flex items-center justify-between px-1">
        {isDegraded ? (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
            <span className="material-symbols-outlined text-[16px] text-amber-600">
              sensors_off
            </span>
            <span className="font-mono text-[11px] font-bold">
              Air Sensors Offline • Walking Times Active
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px] font-bold">
              Sensors Live • 14m ago
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenExplainer}
          className="text-[12px] font-semibold text-slate-400 hover:text-[#ff682b] flex items-center gap-1 transition-colors"
        >
          <span>Estimates only</span>
          <span className="material-symbols-outlined text-[15px]">info</span>
        </button>
      </div>

      {/* Degraded Alert Banner if sensors are offline */}
      {isDegraded && <DegradedAlert onRestore={onRestoreLive} />}

      {/* Route Cards Stack */}
      <div className="flex flex-col gap-3.5">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            isSelected={route.id === selectedRouteId}
            isDegraded={isDegraded}
            onSelect={() => onSelectRoute(route.id)}
            onOpenInMaps={onOpenInMaps}
          />
        ))}
      </div>

      {/* Atmosphere Quality Profile Progress Breakdown */}
      {selectedRoute && (
        <AtmosphereProfile route={selectedRoute} isDegraded={isDegraded} />
      )}

      {/* High-Impact Main Action Button matching design */}
      <div className="pt-1 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenInMaps}
          className="w-full h-14 bg-gradient-to-r from-[#ff682b] to-[#ff5018] hover:from-[#f05c1e] hover:to-[#ea450d] text-white rounded-full flex items-center justify-center gap-2 text-base font-bold shadow-lg shadow-orange-500/30 active:scale-[0.98] transition-transform"
        >
          <span className="material-symbols-outlined text-[22px]">directions_walk</span>
          <span className="tracking-wide">Open Chosen Route in Maps</span>
          <span className="material-symbols-outlined text-[20px] ml-0.5">arrow_outward</span>
        </button>
        <p className="text-[11px] text-center text-slate-400 font-medium">
          Calculated at standard pedestrian velocity (4.8 km/h). One-tap turn-by-turn navigation.
        </p>
      </div>
    </section>
  );
};

import React from 'react';
import { RouteOption } from '../types/route';

interface RouteCardProps {
  route: RouteOption;
  isSelected: boolean;
  isDegraded: boolean;
  onSelect: () => void;
  onOpenInMaps: () => void;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  isDegraded,
  onSelect,
  onOpenInMaps,
}) => {
  const getRibbonBadge = () => {
    if (route.tag.type === 'eco') {
      return (
        <div className="absolute top-0 right-5 bg-gradient-to-b from-[#ff682b] to-[#ff8c42] text-white px-2.5 pt-1.5 pb-2 rounded-b-lg shadow-sm text-center">
          <span className="block text-[9px] font-extrabold tracking-wider leading-none">
            {route.tag.label}
          </span>
          <span className="text-[8px] font-semibold opacity-90 leading-none">
            {route.tag.subLabel}
          </span>
        </div>
      );
    }
    if (route.tag.type === 'fast') {
      return (
        <div className="absolute top-0 right-5 bg-slate-100 text-slate-600 px-2.5 pt-1.5 pb-2 rounded-b-lg text-center border-t-0 border border-slate-200">
          <span className="block text-[9px] font-extrabold tracking-wider leading-none">
            {route.tag.label}
          </span>
          <span className="text-[8px] font-semibold opacity-75 leading-none">
            {route.tag.subLabel}
          </span>
        </div>
      );
    }
    return (
      <div className="absolute top-0 right-5 bg-sky-50 text-sky-700 border-x border-b border-sky-100 px-2.5 pt-1.5 pb-2 rounded-b-lg text-center">
        <span className="block text-[9px] font-extrabold tracking-wider leading-none">
          {route.tag.label}
        </span>
        <span className="text-[8px] font-semibold opacity-75 leading-none">
          {route.tag.subLabel}
        </span>
      </div>
    );
  };

  const getBorderAndBgClass = () => {
    if (isSelected) {
      if (route.tag.type === 'water') {
        return 'bg-white rounded-2xl p-4 shadow-card border-2 border-[#0ea5e9]';
      }
      return 'bg-white rounded-2xl p-4 shadow-card border-2 border-[#ff682b]';
    }
    return 'bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-slate-200 hover:shadow-md';
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`relative cursor-pointer flex flex-col gap-3 overflow-hidden transition-all duration-200 active:scale-[0.99] group ${getBorderAndBgClass()}`}
    >
      {/* Top-Right Ribbon Tag */}
      {getRibbonBadge()}

      {/* Card Header: Departure & Big Duration */}
      <div className="flex items-start justify-between pr-10">
        <div>
          <span className="text-[11px] text-slate-400 font-semibold tracking-wide uppercase">
            Departure on:
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-[28px] font-extrabold text-slate-900 leading-none">
              {route.durationMin}
              <span className="text-sm font-semibold text-slate-500 ml-0.5">min</span>
            </span>
            <span className="text-xs text-slate-400 font-medium">
              {route.distanceKm} km
              {route.deltaMin > 0 ? ` (+${route.deltaMin}m)` : ' (Fastest)'}
            </span>
          </div>
        </div>
      </div>

      {/* Stops & Exposure Details */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex flex-col gap-1.5 min-w-0 flex-1 pr-3">
          {/* Stops summary */}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" />
            <span className="text-xs font-bold text-slate-800 truncate">
              {route.viaDescription}
            </span>
          </div>

          {/* Exposure Indicator / Degraded handling */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                isDegraded
                  ? 'bg-slate-300'
                  : route.tag.type === 'eco'
                  ? 'bg-emerald-500'
                  : route.tag.type === 'water'
                  ? 'bg-[#0ea5e9]'
                  : 'bg-amber-400'
              }`}
            />
            {isDegraded ? (
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">cloud_off</span>
                <span>AQI Unavailable</span>
              </span>
            ) : route.exposureDeltaPercent !== null && route.exposureDeltaPercent < 0 ? (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">trending_down</span>
                <span>{route.exposureLabel}</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-500 truncate">
                {route.exposureLabel}
              </span>
            )}
          </div>
        </div>

        {/* Action Button: "Open in Maps" if active, "Select" if inactive */}
        <div className="flex-shrink-0">
          {isSelected ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenInMaps();
              }}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#ff682b] to-[#ff8c42] hover:from-[#f05c1e] hover:to-[#ff7b2b] shadow-orange-btn text-white text-xs font-extrabold flex items-center gap-1.5 uppercase tracking-wide transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">navigation</span>
              <span>Open in Maps</span>
              <span className="material-symbols-outlined text-[15px]">arrow_outward</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 uppercase transition-all"
            >
              <span>Select</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

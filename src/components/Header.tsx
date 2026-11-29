import React from 'react';
import { AirQualityStatus } from '../types/route';

interface HeaderProps {
  airStatus: AirQualityStatus;
  onOpenExplainer: () => void;
  onToggleDegraded: () => void;
  isDegraded: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  airStatus,
  onOpenExplainer,
  onToggleDegraded,
  isDegraded,
}) => {
  return (
    <header className="relative w-full bg-gradient-to-br from-[#ff682b] via-[#ff7836] to-[#ff984e] pt-safe px-4 pb-12 shadow-lg shadow-orange-500/15 overflow-hidden rounded-b-[32px] sm:rounded-b-[40px] z-20">
      {/* Decorative Warm Ambient Glows */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute top-10 -left-10 w-36 h-36 rounded-full bg-[#ff914d]/30 blur-lg pointer-events-none" />

      {/* Top Branding & Mode Row */}
      <div className="relative z-10 flex items-center justify-between pt-2 pb-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white shadow-md flex items-center justify-center text-[#ff682b] flex-shrink-0">
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              eco
            </span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-extrabold text-[19px] tracking-tight leading-none">
                BreathPath
              </span>
              <button
                type="button"
                onClick={onOpenExplainer}
                aria-label="How estimates work"
                className="text-white/80 hover:text-white transition-colors flex items-center"
                title="Non-medical estimates explainer"
              >
                <span className="material-symbols-outlined text-[17px]">info</span>
              </button>
            </div>
            <span className="text-white/85 text-[10.5px] font-semibold tracking-wide uppercase mt-0.5">
              Clean Air Transit
            </span>
          </div>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2">
          {/* Degraded State Demo Simulator Pill */}
          <button
            type="button"
            onClick={onToggleDegraded}
            title={
              isDegraded
                ? 'Air sensors are simulated as offline. Click to restore live sensor grid.'
                : 'Click to simulate degraded/offline air quality sensors.'
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border transition-all active:scale-95 shadow-sm ${
              isDegraded
                ? 'bg-amber-500/90 text-white border-amber-300'
                : 'bg-white/20 text-white border-white/30 hover:bg-white/30'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">
              {isDegraded ? 'sensors_off' : 'sensors'}
            </span>
            <span className="hidden xs:inline sm:inline">
              {isDegraded ? 'Sensors Offline' : 'Live Sensors'}
            </span>
          </button>

          {/* Walk Mode Pill */}
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white font-medium text-[12px] border border-white/25 shadow-sm">
            <span className="material-symbols-outlined text-[16px]">directions_walk</span>
            <span className="font-semibold">Walk</span>
          </div>

          {/* Explainer trigger */}
          <button
            type="button"
            onClick={onOpenExplainer}
            aria-label="Sensor methodology & info"
            className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/25 active:scale-95 hover:bg-white/30 transition-transform"
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
          </button>
        </div>
      </div>

      {/* Brief Non-Medical Disclaimer strip */}
      <div className="relative z-10 flex items-center justify-between text-white/80 text-[11px] pt-1 px-0.5">
        <span className="truncate">
          Estimates are environmental proxies, not medical guarantees.
        </span>
        <button
          type="button"
          onClick={onOpenExplainer}
          className="text-white underline font-semibold hover:text-white flex-shrink-0 ml-2"
        >
          Methodology
        </button>
      </div>
    </header>
  );
};

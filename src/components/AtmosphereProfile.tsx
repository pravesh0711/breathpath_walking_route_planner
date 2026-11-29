import React from 'react';
import { RouteOption } from '../types/route';

interface AtmosphereProfileProps {
  route: RouteOption;
  isDegraded: boolean;
}

export const AtmosphereProfile: React.FC<AtmosphereProfileProps> = ({
  route,
  isDegraded,
}) => {
  const profile = route.atmosphereProfile;

  if (isDegraded) {
    return (
      <div className="bg-[#f6f8fb] rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-100">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-600 font-bold">Atmosphere Quality Profile</span>
          <span className="font-mono text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            Sensors Offline
          </span>
        </div>
        <div className="text-[11px] text-slate-500 leading-relaxed">
          Standard pedestrian pace (4.8 km/h). Air dispersion telemetry temporarily unavailable.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f6f8fb] rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-100">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-700 font-bold">Atmosphere Quality Profile</span>
        <span className="font-mono text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
          AQI {profile.aqiScore} • {profile.aqiLabel}
        </span>
      </div>

      {/* Segmented Exposure Progress Bar */}
      <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex gap-0.5">
        <div
          className="h-full bg-emerald-500 rounded-l-full transition-all duration-500"
          style={{ width: `${profile.cleanPercent}%` }}
          title={`${profile.cleanPercent}% Clean Air Sector`}
        />
        <div
          className="h-full bg-amber-400 transition-all duration-500"
          style={{ width: `${profile.moderatePercent}%` }}
          title={`${profile.moderatePercent}% Moderate Crossing`}
        />
        <div
          className="h-full bg-rose-500 rounded-r-full transition-all duration-500"
          style={{ width: `${profile.highPercent}%` }}
          title={`${profile.highPercent}% Intersection Spike`}
        />
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium pt-0.5">
        <span>{profile.cleanPercent}% Low Exposure / Tree Canopy</span>
        <span className="font-mono">{route.distanceKm} km total</span>
      </div>
    </div>
  );
};

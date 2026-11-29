import React, { useState, useEffect, useRef } from 'react';
import { LocationPoint, PresetJourney } from '../types/route';
import { POPULAR_PLACES, PRESET_JOURNEYS } from '../services/routingService';

interface JourneyInputProps {
  origin: LocationPoint;
  destination: LocationPoint;
  onOriginChange: (point: LocationPoint) => void;
  onDestinationChange: (point: LocationPoint) => void;
  onSwap: () => void;
  onSearch: () => void;
  onSelectPreset: (preset: PresetJourney) => void;
  onToast: (msg: string) => void;
  isLoading: boolean;
}

export const JourneyInput: React.FC<JourneyInputProps> = ({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onSwap,
  onSearch,
  onSelectPreset,
  onToast,
  isLoading,
}) => {
  const [originText, setOriginText] = useState(origin.name);
  const [destText, setDestText] = useState(destination.name);
  const [activeInput, setActiveInput] = useState<'origin' | 'dest' | null>(null);
  const [isSwapping, setIsSwapping] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOriginText(origin.name);
  }, [origin.name]);

  useEffect(() => {
    setDestText(destination.name);
  }, [destination.name]);

  // Handle outside click to close dropdown suggestions
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveInput(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      onToast('Geolocation is not supported by your browser.');
      return;
    }

    onToast('Locating your position...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLoc: LocationPoint = {
          name: 'Current Location (GPS)',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: 'Your live device coordinates',
        };
        onOriginChange(userLoc);
        setOriginText(userLoc.name);
        onToast('Acquired current GPS location!');
      },
      (err) => {
        // Fallback to Civic Center demo location
        const fallbackLoc: LocationPoint = {
          name: 'Current Location (Civic Center)',
          lat: 37.7788,
          lng: -122.4185,
          address: 'Civic Center District, San Francisco, CA',
        };
        onOriginChange(fallbackLoc);
        setOriginText(fallbackLoc.name);
        onToast('Using nearby Civic Center as location.');
      },
      { timeout: 7000 }
    );
  };

  const handleSwapClick = () => {
    setIsSwapping(true);
    onSwap();
    setTimeout(() => setIsSwapping(false), 250);
  };

  const handleSelectSuggestion = (place: LocationPoint, field: 'origin' | 'dest') => {
    if (field === 'origin') {
      onOriginChange(place);
      setOriginText(place.name);
    } else {
      onDestinationChange(place);
      setDestText(place.name);
    }
    setActiveInput(null);
  };

  const filteredPlaces = (query: string) => {
    if (!query) return POPULAR_PLACES;
    return POPULAR_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.address?.toLowerCase().includes(query.toLowerCase())
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative z-30 -mt-7 mx-3 sm:mx-4 bg-white rounded-[26px] p-4 shadow-card border border-white/80 transition-all"
    >
      <div className="relative flex items-center gap-3">
        {/* Visual Origin & Destination Timeline Visual */}
        <div className="flex flex-col items-center justify-between h-[76px] py-1 w-5 flex-shrink-0">
          {/* Start Origin Indicator (Emerald Green Ring with Dot) */}
          <span className="w-3.5 h-3.5 rounded-full border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </span>
          {/* Dotted Vertical Connector Line */}
          <div className="w-[2px] h-7 border-l-2 border-dotted border-slate-300 my-0.5" />
          {/* Destination Indicator (Cyan Blue Ring) */}
          <span className="w-3.5 h-3.5 rounded-full border-2 border-[#0ea5e9] bg-sky-50 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9]" />
          </span>
        </div>

        {/* Input Fields Column */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          {/* Origin Input Row */}
          <div className="relative h-10 bg-[#f4f6fa] hover:bg-[#ebf0f7] focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-400/40 rounded-xl px-3 flex items-center justify-between transition-all">
            <div className="flex flex-col flex-1 min-w-0 mr-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider leading-none">
                From
              </span>
              <input
                type="text"
                value={originText}
                onChange={(e) => {
                  setOriginText(e.target.value);
                  onOriginChange({ ...origin, name: e.target.value });
                }}
                onFocus={() => setActiveInput('origin')}
                placeholder="Where are you starting?"
                className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none w-full truncate placeholder:text-slate-400 pt-0.5"
              />
            </div>
            <button
              type="button"
              onClick={handleUseGps}
              title="Use Current Location (GPS)"
              className="text-slate-400 hover:text-emerald-600 transition-colors p-1 flex-shrink-0 active:scale-95"
            >
              <span
                className="material-symbols-outlined text-[19px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                my_location
              </span>
            </button>
          </div>

          {/* Destination Input Row */}
          <div className="relative h-10 bg-[#f4f6fa] hover:bg-[#ebf0f7] focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-400/40 rounded-xl px-3 flex items-center justify-between transition-all">
            <div className="flex flex-col flex-1 min-w-0 mr-1">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider leading-none">
                To
              </span>
              <input
                type="text"
                value={destText}
                onChange={(e) => {
                  setDestText(e.target.value);
                  onDestinationChange({ ...destination, name: e.target.value });
                }}
                onFocus={() => setActiveInput('dest')}
                placeholder="Where are you walking to?"
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none w-full truncate placeholder:text-slate-400 pt-0.5"
              />
            </div>
            {destText && (
              <button
                type="button"
                onClick={() => {
                  setDestText('');
                  onDestinationChange({ ...destination, name: '' });
                }}
                aria-label="Clear destination"
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 flex-shrink-0 active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Swap Origin / Destination Button */}
        <button
          type="button"
          onClick={handleSwapClick}
          aria-label="Swap Origin and Destination"
          title="Swap start and destination"
          className={`w-10 h-10 rounded-2xl bg-[#f4f6fa] hover:bg-[#eaeef6] text-slate-600 border border-slate-200/60 flex items-center justify-center flex-shrink-0 active:scale-95 transition-all shadow-sm ${
            isSwapping ? 'rotate-180 scale-105' : ''
          }`}
        >
          <span className="material-symbols-outlined text-[20px] text-slate-600">swap_vert</span>
        </button>
      </div>

      {/* Autocomplete Dropdown */}
      {activeInput && (
        <div className="absolute left-4 right-4 top-[98px] bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 max-h-56 overflow-y-auto">
          <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-100 mb-1">
            {activeInput === 'origin' ? 'Choose Origin' : 'Choose Destination'}
          </div>
          {filteredPlaces(activeInput === 'origin' ? originText : destText).map((place) => (
            <button
              key={place.name}
              type="button"
              onClick={() => handleSelectSuggestion(place, activeInput)}
              className="w-full text-left px-3 py-2 hover:bg-orange-50/60 rounded-xl flex items-center justify-between text-xs transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-slate-400 group-hover:text-[#ff6b35] text-[18px]">
                  location_on
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-slate-800 truncate">{place.name}</span>
                  <span className="text-[10px] text-slate-400 truncate">{place.address}</span>
                </div>
              </div>
              <span className="material-symbols-outlined text-slate-300 group-hover:text-[#ff6b35] text-[16px]">
                arrow_forward
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Departure Time & GO Action Row */}
      <div className="flex items-center gap-2 pt-2.5 mt-2.5 border-t border-slate-100">
        <div className="flex-1 h-10 bg-[#f4f6fa] rounded-xl px-3 flex items-center gap-2 text-slate-600">
          <span className="material-symbols-outlined text-[#ff682b] text-[18px]">schedule</span>
          <span className="text-xs font-medium text-slate-500">Depart:</span>
          <span className="text-xs font-bold text-slate-800 truncate">Now (Cleanest Time)</span>
        </div>
        <button
          type="button"
          onClick={onSearch}
          disabled={isLoading}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#ff682b] to-[#ff8539] hover:from-[#f05c1e] hover:to-[#ff7b2b] text-white font-extrabold text-xs uppercase tracking-wider shadow-orange-btn flex items-center gap-1.5 justify-center transition-all active:scale-95 disabled:opacity-70 flex-shrink-0"
        >
          {isLoading ? (
            <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
          ) : (
            <>
              <span>GO</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </>
          )}
        </button>
      </div>

      {/* Quick Suggested Corridors Chips */}
      <div className="mt-3 pt-2 border-t border-slate-100 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 px-0.5">
          <span>Suggested Clean Corridors</span>
          <span className="text-[#ff682b] font-semibold">1-Tap Set</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {PRESET_JOURNEYS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-orange-50/70 border border-slate-200/60 hover:border-orange-200 text-left transition-all active:scale-95 group"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 group-hover:text-[#ff682b]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="truncate max-w-[170px]">{preset.title}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-medium truncate max-w-[170px]">
                {preset.highlightTag}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

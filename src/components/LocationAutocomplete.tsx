import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AutocompletePlace, LocationPoint } from '../types/route';
import { fetchPlaceSuggestions } from '../services/apiService';

interface LocationAutocompleteProps {
  label: 'From' | 'To';
  value: LocationPoint;
  onChange: (point: LocationPoint) => void;
  onClear?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  rightAction?: React.ReactNode;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  label,
  value,
  onChange,
  onClear,
  placeholder,
  autoFocus,
  rightAction,
}) => {
  const [inputValue, setInputValue] = useState(value.name || '');
  const [suggestions, setSuggestions] = useState<AutocompletePlace[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Synchronize internal text with incoming value prop changes
  useEffect(() => {
    setInputValue(value.name || '');
  }, [value.name]);

  // Handle clicking outside to dismiss dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions with debounce & AbortController
  const performSearch = useCallback((query: string) => {
    const cleanQuery = query.trim();

    if (cleanQuery.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      setErrorMessage(null);
      return;
    }

    // Cancel in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);

    fetchPlaceSuggestions(cleanQuery, controller.signal)
      .then((results) => {
        setSuggestions(results);
        setIsOpen(true);
        setSelectedIndex(-1);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setIsLoading(false);
        setErrorMessage('Unable to load location suggestions. Please try again.');
        setSuggestions([]);
      });
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setInputValue(newText);

    // Debounce ~300ms
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(newText);
    }, 300);
  };

  const handleSelectPlace = (place: AutocompletePlace) => {
    const point: LocationPoint = {
      id: place.place_id,
      name: place.name,
      address: place.formatted_address,
      lat: place.latitude,
      lng: place.longitude,
      city: place.city,
      region: place.region,
      country: place.country,
      place_type: place.place_type,
    };

    setInputValue(place.name);
    onChange(point);
    setIsOpen(false);
    setSuggestions([]);
    setSelectedIndex(-1);
  };

  // Keyboard Navigation: ArrowDown, ArrowUp, Enter, Escape
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' && suggestions.length > 0) {
        setIsOpen(true);
        setSelectedIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelectPlace(suggestions[selectedIndex]);
      } else if (suggestions.length > 0) {
        // Select first result by default on Enter
        handleSelectPlace(suggestions[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  // Helper to render place icons matching type
  const getPlaceIcon = (type?: string) => {
    switch (type) {
      case 'airport':
        return 'flight';
      case 'station':
        return 'train';
      case 'park':
        return 'park';
      case 'city':
        return 'location_city';
      case 'commercial':
        return 'storefront';
      case 'monument':
        return 'account_balance';
      default:
        return 'location_on';
    }
  };

  // Helper to highlight matching text in search results
  const renderHighlightedText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.trim().toLowerCase() ? (
        <span key={i} className="font-extrabold text-[#ff682b] bg-orange-50 rounded px-0.5">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      {/* Input Row */}
      <div className="relative h-11 bg-[#f4f6fa] hover:bg-[#edf1f8] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#ff682b]/50 rounded-xl px-3 flex items-center justify-between transition-all border border-transparent focus-within:border-[#ff682b]/30">
        <div className="flex flex-col flex-1 min-w-0 mr-1">
          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider leading-none">
            {label}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) setIsOpen(true);
            }}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none w-full truncate placeholder:text-slate-400 pt-0.5"
          />
        </div>

        {/* Right side icons / action */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {isLoading && (
            <span className="material-symbols-outlined text-[16px] text-[#ff682b] animate-spin">
              progress_activity
            </span>
          )}

          {inputValue && onClear && !isLoading && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                onClear();
                setSuggestions([]);
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              title="Clear input"
              aria-label="Clear location input"
              className="text-slate-400 hover:text-slate-700 transition-colors p-0.5 rounded-full hover:bg-slate-200/50"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}

          {rightAction}
        </div>
      </div>

      {/* Autocomplete Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-label={`${label} location suggestions`}
          className="absolute left-0 right-0 top-[48px] bg-white rounded-2xl shadow-2xl border border-slate-100 p-1.5 z-50 max-h-64 overflow-y-auto animate-in fade-in duration-150"
        >
          {/* Header */}
          <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-100 flex items-center justify-between">
            <span>Global Locations</span>
            <span className="text-[9px] lowercase font-normal text-slate-400">↑↓ to navigate, enter to select</span>
          </div>

          {/* Error State */}
          {errorMessage && (
            <div className="p-3 text-xs text-rose-600 bg-rose-50 rounded-xl m-1 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Empty / No Results State */}
          {!isLoading && suggestions.length === 0 && !errorMessage && inputValue.trim().length >= 2 && (
            <div className="p-4 text-center text-xs text-slate-500">
              <span className="material-symbols-outlined text-[24px] text-slate-300 block mb-1">
                search_off
              </span>
              No places found for <span className="font-bold text-slate-700">"{inputValue}"</span>.
              <p className="text-[10px] text-slate-400 mt-0.5">Try searching city, street, or airport name.</p>
            </div>
          )}

          {/* Suggestions List */}
          {suggestions.map((place, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={place.place_id || idx}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectPlace(place)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between text-xs transition-colors group cursor-pointer ${
                  isSelected ? 'bg-orange-50 text-slate-900 ring-1 ring-orange-200' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected ? 'bg-[#ff682b] text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-orange-100 group-hover:text-[#ff682b]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {getPlaceIcon(place.place_type)}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-slate-900 truncate">
                      {renderHighlightedText(place.name, inputValue)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 truncate mt-0.5">
                      {place.formatted_address}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  {place.country && <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{place.country}</span>}
                  <span className="material-symbols-outlined text-slate-300 group-hover:text-[#ff682b] text-[16px]">
                    north_west
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

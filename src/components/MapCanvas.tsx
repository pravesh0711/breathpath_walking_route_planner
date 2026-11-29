import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AirQualityStatus, LocationPoint, RouteOption } from '../types/route';
import { generateDynamicAQIZones } from '../services/airQualityService';

interface MapCanvasProps {
  origin: LocationPoint;
  destination: LocationPoint;
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (routeId: string) => void;
  airStatus: AirQualityStatus;
  isDegraded: boolean;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  origin,
  destination,
  routes,
  selectedRouteId,
  onSelectRoute,
  airStatus,
  isDegraded,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const polylinesLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const aqiLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const canopyLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [showAqiLayer, setShowAqiLayer] = useState(true);
  const [showCanopyLayer, setShowCanopyLayer] = useState(true);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter: [number, number] =
      origin.lat && origin.lng ? [origin.lat, origin.lng] : [28.6139, 77.209];

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    // CartoDB Positron Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; CartoDB &copy; OpenStreetMap contributors',
    }).addTo(map);

    polylinesLayerGroupRef.current = L.layerGroup().addTo(map);
    markersLayerGroupRef.current = L.layerGroup().addTo(map);
    aqiLayerGroupRef.current = L.layerGroup().addTo(map);
    canopyLayerGroupRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update dynamic AQI zones centered around the current route
  useEffect(() => {
    if (!mapInstanceRef.current || !aqiLayerGroupRef.current) return;
    aqiLayerGroupRef.current.clearLayers();

    if (!showAqiLayer || isDegraded || !origin.lat || !destination.lat) return;

    const midLat = (origin.lat + destination.lat) / 2;
    const midLng = (origin.lng + destination.lng) / 2;
    const baseAqi = airStatus.aqi || 45;

    const dynamicZones = generateDynamicAQIZones(midLat, midLng, baseAqi);

    dynamicZones.forEach((zone) => {
      const color =
        zone.tier === 'clean'
          ? '#10b981'
          : zone.tier === 'moderate'
          ? '#ff8539'
          : '#ef4444';

      const circle = L.circle(zone.center, {
        radius: zone.radiusMeters,
        color: color,
        fillColor: color,
        fillOpacity: 0.15,
        weight: 1.5,
        dashArray: '3, 4',
      });

      circle.bindTooltip(
        `<strong>${zone.name}</strong><br/>Estimated AQI: ${zone.aqi} • ${zone.tier.toUpperCase()}`,
        { className: 'rounded-xl text-xs shadow-md font-sans', direction: 'top' }
      );

      circle.addTo(aqiLayerGroupRef.current!);
    });
  }, [showAqiLayer, isDegraded, origin, destination, airStatus.aqi]);

  // Update Canopy Layer overlay
  useEffect(() => {
    if (!mapInstanceRef.current || !canopyLayerGroupRef.current) return;
    canopyLayerGroupRef.current.clearLayers();

    if (!showCanopyLayer || !origin.lat || !destination.lat) return;

    const cleanRoute = routes.find((r) => r.id === 'clean');
    if (cleanRoute && cleanRoute.coordinates.length > 2) {
      const corridorPoly = L.polyline(cleanRoute.coordinates, {
        color: '#10b981',
        weight: 22,
        opacity: 0.18,
        lineCap: 'round',
        lineJoin: 'round',
      });
      corridorPoly.bindTooltip('Shaded Tree Canopy Corridor', {
        className: 'rounded-lg text-xs font-sans',
        direction: 'center',
      });
      corridorPoly.addTo(canopyLayerGroupRef.current!);
    }
  }, [showCanopyLayer, routes, origin, destination]);

  // Update Routes Polylines & Markers
  useEffect(() => {
    if (
      !mapInstanceRef.current ||
      !polylinesLayerGroupRef.current ||
      !markersLayerGroupRef.current
    )
      return;

    const polylinesGroup = polylinesLayerGroupRef.current;
    const markersGroup = markersLayerGroupRef.current;

    polylinesGroup.clearLayers();
    markersGroup.clearLayers();

    if (routes.length === 0 || !origin.lat || !destination.lat) return;

    const allPoints: L.LatLng[] = [];

    const sortedRoutes = [...routes].sort((a, b) => {
      if (a.id === selectedRouteId) return 1;
      if (b.id === selectedRouteId) return -1;
      return 0;
    });

    sortedRoutes.forEach((route) => {
      const isSelected = route.id === selectedRouteId;
      const latLngs = route.coordinates.map(([lat, lng]) => L.latLng(lat, lng));
      latLngs.forEach((pt) => allPoints.push(pt));

      let strokeColor = '#94a3b8';
      let strokeWidth = 4;
      let dashArray: string | undefined = '6, 6';
      let opacity = 0.65;

      if (route.id === 'clean') {
        strokeColor = isSelected ? '#ff682b' : '#10b981';
        strokeWidth = isSelected ? 6.5 : 4.5;
        dashArray = isSelected ? undefined : '4, 4';
        opacity = isSelected ? 0.95 : 0.7;
      } else if (route.id === 'fast') {
        strokeColor = isSelected ? '#ff682b' : '#64748b';
        strokeWidth = isSelected ? 6 : 4;
        dashArray = isSelected ? undefined : '6, 5';
        opacity = isSelected ? 0.9 : 0.6;
      } else if (route.id === 'water') {
        strokeColor = isSelected ? '#0ea5e9' : '#38bdf8';
        strokeWidth = isSelected ? 6 : 4;
        dashArray = isSelected ? undefined : '4, 5';
        opacity = isSelected ? 0.95 : 0.65;
      }

      if (isSelected) {
        const glowColor = route.id === 'water' ? '#0ea5e9' : '#ff682b';
        const glowPolyline = L.polyline(latLngs, {
          color: glowColor,
          weight: 14,
          opacity: 0.22,
          lineCap: 'round',
          lineJoin: 'round',
        });
        glowPolyline.addTo(polylinesGroup);
      }

      const polyline = L.polyline(latLngs, {
        color: strokeColor,
        weight: strokeWidth,
        dashArray: dashArray,
        opacity: opacity,
        lineCap: 'round',
        lineJoin: 'round',
      });

      polyline.on('click', () => {
        onSelectRoute(route.id);
      });

      polyline.addTo(polylinesGroup);
    });

    // Custom Origin Marker (Emerald ring)
    const originIcon = L.divIcon({
      className: 'custom-origin-icon',
      html: `
        <div style="
          width: 26px;
          height: 26px;
          border-radius: 9999px;
          background: #ffffff;
          border: 3.5px solid #10b981;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 8px; height: 8px; border-radius: 9999px; background: #10b981;"></div>
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    // Custom Destination Marker (Cyan ring)
    const destIcon = L.divIcon({
      className: 'custom-dest-icon',
      html: `
        <div style="
          width: 26px;
          height: 26px;
          border-radius: 9999px;
          background: #ffffff;
          border: 3.5px solid #0ea5e9;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 8px; height: 8px; border-radius: 9999px; background: #0ea5e9;"></div>
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    L.marker([origin.lat, origin.lng], { icon: originIcon })
      .bindTooltip(`<strong>Start:</strong> ${origin.name}`, { direction: 'top' })
      .addTo(markersGroup);

    L.marker([destination.lat, destination.lng], { icon: destIcon })
      .bindTooltip(`<strong>Destination:</strong> ${destination.name}`, { direction: 'top' })
      .addTo(markersGroup);

    if (allPoints.length > 0) {
      const bounds = L.latLngBounds(allPoints);
      mapInstanceRef.current.fitBounds(bounds, {
        paddingTopLeft: [40, 40],
        paddingBottomRight: [40, 80],
        maxZoom: 16,
      });
    }
  }, [origin, destination, routes, selectedRouteId, onSelectRoute]);

  const handleRecenter = () => {
    if (!mapInstanceRef.current || routes.length === 0) return;
    const allPoints: L.LatLng[] = [];
    routes.forEach((r) => {
      r.coordinates.forEach(([lat, lng]) => allPoints.push(L.latLng(lat, lng)));
    });
    if (allPoints.length > 0) {
      mapInstanceRef.current.fitBounds(L.latLngBounds(allPoints), {
        paddingTopLeft: [40, 40],
        paddingBottomRight: [40, 80],
      });
    }
  };

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] -mt-5 z-10 overflow-hidden bg-[#eaf0f6]">
      {/* Leaflet Map Div */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Atmospheric ambient overlay gradients */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#f8f9fc] via-transparent to-transparent z-10" />

      {/* Floating Route Duration Pills on Map (Synchronized with selection) */}
      <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-center items-center">
        <div className="flex flex-wrap gap-2 justify-center max-w-sm pointer-events-auto px-4 -translate-y-8">
          {routes.map((route) => {
            const isSelected = route.id === selectedRouteId;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectRoute(route.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all shadow-md flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#ff682b] to-[#ff8539] text-white shadow-orange-btn ring-2 ring-white scale-105'
                    : 'bg-white/95 text-slate-700 hover:bg-white border border-slate-200/80 shadow-sm'
                }`}
              >
                {route.id === 'clean' && (
                  <span
                    className={`material-symbols-outlined text-[13px] ${
                      isSelected ? 'text-emerald-200' : 'text-emerald-600'
                    }`}
                  >
                    shield
                  </span>
                )}
                {route.id === 'fast' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                )}
                {route.id === 'water' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                )}
                <span className="uppercase text-[10px] tracking-wider font-extrabold">
                  {route.tag.label}
                </span>
                <span className="font-mono text-[11px] font-bold">
                  {route.durationMin}m
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ambient AQI Floater (Top Left) */}
      <div className="absolute left-4 top-8 z-20 pointer-events-auto">
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-float border border-white flex items-center gap-2">
          {isDegraded ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[11.5px] font-bold text-slate-800">
                Sensors Offline
              </span>
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11.5px] font-bold text-slate-800">
                AQI {airStatus.aqi} • {airStatus.label}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Map Action Floating Controls (Top Right) */}
      <div className="absolute right-4 top-8 z-20 flex flex-col gap-2 pointer-events-auto">
        {/* Recenter Map Button */}
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter Map View"
          aria-label="Recenter Map"
          className="w-10 h-10 bg-white/95 backdrop-blur-md text-slate-700 hover:text-[#ff682b] rounded-2xl shadow-float border border-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[20px] text-[#ff682b]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            near_me
          </span>
        </button>

        {/* Toggle AQI Heatmap Layer */}
        <button
          type="button"
          onClick={() => setShowAqiLayer(!showAqiLayer)}
          title={showAqiLayer ? 'Hide Air Quality Heatmap' : 'Show Air Quality Heatmap'}
          aria-label="Toggle Air Quality Heatmap"
          className={`w-10 h-10 rounded-2xl shadow-float border border-white flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
            showAqiLayer
              ? 'bg-[#ff682b] text-white'
              : 'bg-white/95 text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">air</span>
        </button>

        {/* Toggle Tree Canopy Layer */}
        <button
          type="button"
          onClick={() => setShowCanopyLayer(!showCanopyLayer)}
          title={showCanopyLayer ? 'Hide Tree Canopy Layer' : 'Show Tree Canopy Layer'}
          aria-label="Toggle Tree Canopy Layer"
          className={`w-10 h-10 rounded-2xl shadow-float border border-white flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
            showCanopyLayer
              ? 'bg-emerald-600 text-white'
              : 'bg-white/95 text-slate-600 hover:text-emerald-700'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">park</span>
        </button>
      </div>
    </div>
  );
};

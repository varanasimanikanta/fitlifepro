import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Navigation,
  Layers,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Gauge,
  Compass,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

interface RealGpsMapProps {
  destinationCoords: { lat: number; lng: number };
  destinationLabel?: string;
  courierCoords: { lat: number; lng: number };
  speedMph?: number;
  originCoords?: { lat: number; lng: number };
  originLabel?: string;
  onUserGpsDetected?: (coords: { lat: number; lng: number; accuracy: number }) => void;
  className?: string;
  height?: string;
  interactive?: boolean;
}

// Distance helper (Haversine formula in miles)
function calculateDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export const RealGpsMap: React.FC<RealGpsMapProps> = ({
  destinationCoords,
  destinationLabel = 'Delivery Destination',
  courierCoords,
  speedMph = 28,
  originCoords,
  originLabel = 'FITLIFE Cold-Chain Fulfillment Hub',
  onUserGpsDetected,
  className = '',
  height = '360px',
  interactive = true,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Markers & Layers refs
  const courierMarkerRef = useRef<L.Marker | null>(null);
  const destinationMarkerRef = useRef<L.Marker | null>(null);
  const originMarkerRef = useRef<L.Marker | null>(null);
  const userGpsMarkerRef = useRef<L.Marker | null>(null);
  const userGpsCircleRef = useRef<L.Circle | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);

  const [mapStyle, setMapStyle] = useState<'dark' | 'streets' | 'satellite'>('dark');
  const [deviceGpsActive, setDeviceGpsActive] = useState(false);
  const [deviceGpsData, setDeviceGpsData] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
    speed: number | null;
    heading: number | null;
  } | null>(null);
  const [gpsWatchId, setGpsWatchId] = useState<number | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // Distance calculations
  const remainingMiles = calculateDistanceMiles(
    courierCoords.lat,
    courierCoords.lng,
    destinationCoords.lat,
    destinationCoords.lng
  );
  const remainingMinutes = Math.max(2, Math.round((remainingMiles / Math.max(speedMph, 15)) * 60));

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      // Create Leaflet map centered between courier and destination
      const centerLat = (destinationCoords.lat + courierCoords.lat) / 2;
      const centerLng = (destinationCoords.lng + courierCoords.lng) / 2;

      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: 14,
        zoomControl: false,
        attributionControl: true,
      });

      // CartoDB Dark Matter tiles (optimal for high-contrast dark theme)
      const tileLayer = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: 'abcd',
          maxZoom: 20,
        }
      ).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;

      // Fit bounds to show courier, destination, and origin
      const bounds = L.latLngBounds([
        [courierCoords.lat, courierCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
      ]);
      if (originCoords) {
        bounds.extend([originCoords.lat, originCoords.lng]);
      }
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });

      // Force size update once mounted
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    } catch (err: any) {
      console.error('Failed to initialize Leaflet GPS map:', err);
      setMapError('Interactive map initializing with sensor fallback.');
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Handle Map Style (Dark / Street / Satellite)
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;

    tileLayerRef.current.remove();

    let newUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    let attribution = '&copy; OpenStreetMap contributors &copy; CARTO';

    if (mapStyle === 'streets') {
      newUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap contributors';
    } else if (mapStyle === 'satellite') {
      newUrl =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
    }

    const newLayer = L.tileLayer(newUrl, {
      attribution,
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    tileLayerRef.current = newLayer;
  }, [mapStyle]);

  // 3. Update Destination Marker
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const destIcon = L.divIcon({
      className: 'dest-marker',
      html: `
        <div class="relative flex flex-col items-center">
          <div class="absolute w-8 h-8 rounded-full bg-rose-500/30 animate-ping pointer-events-none"></div>
          <div class="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xl border-2 border-rose-300 font-bold text-xs">
            📍
          </div>
          <div class="mt-1 px-1.5 py-0.5 bg-neutral-900/95 border border-rose-500/40 rounded text-[9px] font-mono text-rose-300 whitespace-nowrap shadow-md">
            Destination
          </div>
        </div>
      `,
      iconSize: [36, 44],
      iconAnchor: [18, 40],
    });

    if (destinationMarkerRef.current) {
      destinationMarkerRef.current.setLatLng([destinationCoords.lat, destinationCoords.lng]);
    } else {
      destinationMarkerRef.current = L.marker([destinationCoords.lat, destinationCoords.lng], {
        icon: destIcon,
      })
        .addTo(map)
        .bindPopup(
          `<div class="p-1 font-sans text-xs"><strong>${destinationLabel}</strong><br/><span class="text-[10px] font-mono text-gray-500">GPS: ${destinationCoords.lat.toFixed(5)}, ${destinationCoords.lng.toFixed(5)}</span></div>`
        );
    }
  }, [destinationCoords, destinationLabel]);

  // 4. Update Origin Marker (Fulfillment Hub)
  useEffect(() => {
    if (!mapInstanceRef.current || !originCoords) return;
    const map = mapInstanceRef.current;

    const originIcon = L.divIcon({
      className: 'origin-marker',
      html: `
        <div class="relative flex flex-col items-center">
          <div class="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-700 text-cyan-400 flex items-center justify-center shadow-lg text-xs font-bold">
            🏢
          </div>
          <div class="mt-0.5 px-1.5 py-0.5 bg-neutral-900/95 border border-neutral-750 rounded text-[8px] font-mono text-cyan-300 whitespace-nowrap">
            Hub
          </div>
        </div>
      `,
      iconSize: [30, 36],
      iconAnchor: [15, 34],
    });

    if (originMarkerRef.current) {
      originMarkerRef.current.setLatLng([originCoords.lat, originCoords.lng]);
    } else {
      originMarkerRef.current = L.marker([originCoords.lat, originCoords.lng], {
        icon: originIcon,
      })
        .addTo(map)
        .bindPopup(
          `<div class="p-1 font-sans text-xs"><strong>${originLabel}</strong></div>`
        );
    }
  }, [originCoords, originLabel]);

  // 5. Update Courier Live Marker & Road Polyline
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const courierIcon = L.divIcon({
      className: 'courier-live-marker',
      html: `
        <div class="relative flex flex-col items-center">
          <div class="absolute w-12 h-12 rounded-full bg-emerald-500/25 animate-ping pointer-events-none"></div>
          <div class="absolute w-8 h-8 rounded-full bg-emerald-500/35 animate-pulse pointer-events-none"></div>
          <div class="w-9 h-9 rounded-xl bg-emerald-500 text-black flex items-center justify-center shadow-2xl border-2 border-emerald-300 font-bold text-sm">
            🚚
          </div>
          <div class="mt-1 px-2 py-0.5 bg-neutral-950/95 border border-emerald-500/70 rounded-md text-[9px] font-bold text-emerald-300 shadow-xl whitespace-nowrap flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Courier • ${speedMph} mph</span>
          </div>
        </div>
      `,
      iconSize: [40, 48],
      iconAnchor: [20, 36],
    });

    if (courierMarkerRef.current) {
      courierMarkerRef.current.setLatLng([courierCoords.lat, courierCoords.lng]);
      courierMarkerRef.current.setIcon(courierIcon);
    } else {
      courierMarkerRef.current = L.marker([courierCoords.lat, courierCoords.lng], {
        icon: courierIcon,
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup(
          `<div class="p-1 font-sans text-xs"><strong>Marcus (FITLIFE Courier)</strong><br/><span class="text-[10px] font-mono">Speed: ${speedMph} mph • Cold-Chain Active</span></div>`
        );
    }

    // Connect courier to destination with neon polyline
    const pathCoords: [number, number][] = [
      [courierCoords.lat, courierCoords.lng],
      [destinationCoords.lat, destinationCoords.lng],
    ];

    if (routePolylineRef.current) {
      routePolylineRef.current.setLatLngs(pathCoords);
    } else {
      routePolylineRef.current = L.polyline(pathCoords, {
        color: '#10b981',
        weight: 4,
        dashArray: '8, 6',
        opacity: 0.85,
      }).addTo(map);
    }
  }, [courierCoords, destinationCoords, speedMph]);

  // 6. Device Hardware GPS Locator Toggle
  const handleToggleDeviceGps = () => {
    if (deviceGpsActive) {
      // Turn off
      if (gpsWatchId !== null) {
        navigator.geolocation.clearWatch(gpsWatchId);
        setGpsWatchId(null);
      }
      if (userGpsMarkerRef.current) {
        userGpsMarkerRef.current.remove();
        userGpsMarkerRef.current = null;
      }
      if (userGpsCircleRef.current) {
        userGpsCircleRef.current.remove();
        userGpsCircleRef.current = null;
      }
      setDeviceGpsActive(false);
      return;
    }

    if (!navigator.geolocation) {
      alert('Geolocation hardware is not available on this browser.');
      return;
    }

    setDeviceGpsActive(true);

    const watchId = navigator.geolocation.watchPosition(
      position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy || 10);
        const speed = position.coords.speed;
        const heading = position.coords.heading;

        setDeviceGpsData({ lat, lng, accuracy, speed, heading });
        onUserGpsDetected?.({ lat, lng, accuracy });

        if (!mapInstanceRef.current) return;
        const map = mapInstanceRef.current;

        const userIcon = L.divIcon({
          className: 'user-hardware-gps-marker',
          html: `
            <div class="relative flex items-center justify-center">
              <div class="absolute w-10 h-10 rounded-full bg-cyan-500/25 animate-ping"></div>
              <div class="w-5 h-5 rounded-full bg-cyan-500 border-2 border-white shadow-xl flex items-center justify-center">
                <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
              </div>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        if (userGpsMarkerRef.current) {
          userGpsMarkerRef.current.setLatLng([lat, lng]);
        } else {
          userGpsMarkerRef.current = L.marker([lat, lng], {
            icon: userIcon,
            zIndexOffset: 1500,
          })
            .addTo(map)
            .bindPopup(
              `<div class="p-1 font-sans text-xs"><strong>Your Real Device GPS Location</strong><br/><span class="text-[10px] font-mono text-cyan-600">Accuracy: ±${accuracy}m</span></div>`
            );
        }

        // GPS Accuracy circle
        if (userGpsCircleRef.current) {
          userGpsCircleRef.current.setLatLng([lat, lng]);
          userGpsCircleRef.current.setRadius(accuracy);
        } else {
          userGpsCircleRef.current = L.circle([lat, lng], {
            radius: accuracy,
            color: '#06b6d4',
            fillColor: '#06b6d4',
            fillOpacity: 0.15,
            weight: 1.5,
          }).addTo(map);
        }

        // Center map on user
        map.panTo([lat, lng], { animate: true });
      },
      error => {
        console.warn('Live device GPS error:', error.message);
        setDeviceGpsActive(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    setGpsWatchId(watchId);
  };

  // Zoom helpers
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenter = () => {
    if (!mapInstanceRef.current) return;
    const bounds = L.latLngBounds([
      [courierCoords.lat, courierCoords.lng],
      [destinationCoords.lat, destinationCoords.lng],
    ]);
    mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
  };

  return (
    <div className={`relative w-full rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950 ${className}`}>
      {/* Map DOM Container */}
      <div
        ref={mapContainerRef}
        style={{ height, width: '100%' }}
        className="relative z-0 bg-neutral-950"
      />

      {/* Floating Top Left: Map Style Switcher */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1 p-1 bg-neutral-900/90 backdrop-blur-md rounded-xl border border-neutral-800 shadow-xl">
        <button
          type="button"
          onClick={() => setMapStyle('dark')}
          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
            mapStyle === 'dark'
              ? 'bg-emerald-500 text-black shadow-sm'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          Dark
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('streets')}
          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
            mapStyle === 'streets'
              ? 'bg-emerald-500 text-black shadow-sm'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          Streets
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('satellite')}
          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
            mapStyle === 'satellite'
              ? 'bg-emerald-500 text-black shadow-sm'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          Satellite
        </button>
      </div>

      {/* Floating Top Right: Map Navigation Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom In"
          className="w-8 h-8 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-lg border border-neutral-800 flex items-center justify-center shadow-lg transition-all"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom Out"
          className="w-8 h-8 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-lg border border-neutral-800 flex items-center justify-center shadow-lg transition-all"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter Route View"
          className="w-8 h-8 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 hover:text-white rounded-lg border border-neutral-800 flex items-center justify-center shadow-lg transition-all"
        >
          <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
        </button>
        <button
          type="button"
          onClick={handleToggleDeviceGps}
          title={deviceGpsActive ? 'Deactivate Device GPS' : 'Track My Live Hardware GPS'}
          className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-lg transition-all ${
            deviceGpsActive
              ? 'bg-cyan-500 text-black border-cyan-400 shadow-cyan-500/30 ring-2 ring-cyan-400/40'
              : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-400 hover:text-cyan-400 border-neutral-800'
          }`}
        >
          <Navigation className={`w-3.5 h-3.5 ${deviceGpsActive ? 'animate-pulse' : ''}`} />
        </button>
      </div>

      {/* Floating Bottom Telemetry HUD */}
      <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-neutral-950/90 backdrop-blur-md rounded-xl border border-neutral-800 shadow-2xl pointer-events-auto text-[11px] font-mono text-neutral-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold text-white">Live Courier GPS:</span>
            <span className="text-emerald-400 font-bold">
              {courierCoords.lat.toFixed(5)}°, {courierCoords.lng.toFixed(5)}°
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-neutral-400">
              Dist: <strong className="text-white">{remainingMiles} mi</strong>
            </span>
            <span className="text-neutral-400">
              Speed: <strong className="text-white">{speedMph} mph</strong>
            </span>
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-bold border border-emerald-500/30">
              ETA: ~{remainingMinutes}m
            </span>
          </div>
        </div>
      </div>

      {/* Hardware GPS Active Toast */}
      {deviceGpsActive && deviceGpsData && (
        <div className="absolute top-14 left-3 z-10 px-2.5 py-1.5 bg-cyan-950/90 backdrop-blur-md border border-cyan-500/50 rounded-lg text-[10px] font-mono text-cyan-200 shadow-xl flex items-center gap-2 animate-fadeIn">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span>
            Device GPS: {deviceGpsData.lat.toFixed(5)}°, {deviceGpsData.lng.toFixed(5)}° (±{deviceGpsData.accuracy}m)
          </span>
        </div>
      )}
    </div>
  );
};

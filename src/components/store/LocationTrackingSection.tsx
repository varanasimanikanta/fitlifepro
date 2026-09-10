import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  Building2,
  Home,
  Dumbbell,
  AlertCircle,
  Phone,
  User,
  FileText,
  Crosshair,
  Satellite,
  Compass,
} from 'lucide-react';
import { DeliveryLocation } from '../../types.ts';
import { api } from '../../api.ts';
import L from 'leaflet';

interface LocationTrackingSectionProps {
  location: DeliveryLocation;
  onChange: (updated: DeliveryLocation) => void;
}

const PRESET_ADDRESSES: { label: string; icon: any; data: Partial<DeliveryLocation> }[] = [
  {
    label: 'Home Gym',
    icon: Home,
    data: {
      street: '742 Evergreen Terrace',
      aptSuite: 'Apt 4B',
      city: 'Springfield',
      state: 'OR',
      zip: '97477',
      instructions: 'Leave at front porch inside weatherproof storage box.',
    },
  },
  {
    label: 'Athletic Club & Locker',
    icon: Dumbbell,
    data: {
      street: '1200 Olympic Boulevard',
      aptSuite: 'Locker Bay #88',
      city: 'Springfield',
      state: 'OR',
      zip: '97478',
      instructions: 'Deliver to front desk reception. Athlete membership #FL-4921.',
    },
  },
  {
    label: 'Corporate Office',
    icon: Building2,
    data: {
      street: '450 Innovation Parkway',
      aptSuite: 'Floor 6, Suite 620',
      city: 'Springfield',
      state: 'OR',
      zip: '97477',
      instructions: 'Hand over to security concierge desk before 6:00 PM.',
    },
  },
];

export const LocationTrackingSection: React.FC<LocationTrackingSectionProps> = ({
  location,
  onChange,
}) => {
  const [isLocating, setIsLocating] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [showMiniMap, setShowMiniMap] = useState<boolean>(true);

  const miniMapContainerRef = useRef<HTMLDivElement>(null);
  const miniMapRef = useRef<L.Map | null>(null);
  const miniMarkerRef = useRef<L.Marker | null>(null);

  // Initialize or update mini Leaflet map
  useEffect(() => {
    if (!miniMapContainerRef.current) return;
    const lat = location.latitude || 37.7749;
    const lng = location.longitude || -122.4194;

    if (!miniMapRef.current) {
      try {
        const map = L.map(miniMapContainerRef.current, {
          center: [lat, lng],
          zoom: 15,
          zoomControl: false,
          attributionControl: false,
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 19,
          subdomains: 'abcd',
        }).addTo(map);

        const pinIcon = L.divIcon({
          className: 'delivery-pin-marker',
          html: `
            <div class="relative flex flex-col items-center">
              <div class="absolute w-8 h-8 rounded-full bg-emerald-500/30 animate-ping"></div>
              <div class="w-8 h-8 rounded-xl bg-emerald-500 text-black flex items-center justify-center shadow-xl border-2 border-emerald-200 font-bold text-xs">
                📍
              </div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 28],
        });

        const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);
        miniMarkerRef.current = marker;
        miniMapRef.current = map;

        // Click anywhere to relocate delivery spot
        map.on('click', async (e: L.LeafletMouseEvent) => {
          const clickLat = Number(e.latlng.lat.toFixed(6));
          const clickLng = Number(e.latlng.lng.toFixed(6));
          marker.setLatLng([clickLat, clickLng]);
          map.panTo([clickLat, clickLng]);

          setIsReverseGeocoding(true);
          try {
            const geo = await api.reverseGeocode(clickLat, clickLng);
            setIsReverseGeocoding(false);
            if (geo) {
              setGpsStatus(`Pin Updated: ${geo.street || 'Selected Point'}, ${geo.city || ''}`);
              onChange({
                ...location,
                latitude: clickLat,
                longitude: clickLng,
                street: geo.street || location.street,
                city: geo.city || location.city,
                state: geo.state || location.state,
                zip: geo.zip || location.zip,
                formattedAddress: geo.formattedAddress || `${clickLat}, ${clickLng}`,
              });
            }
          } catch {
            setIsReverseGeocoding(false);
            onChange({
              ...location,
              latitude: clickLat,
              longitude: clickLng,
            });
          }
        });

        // Marker dragend
        marker.on('dragend', async () => {
          const pos = marker.getLatLng();
          const dragLat = Number(pos.lat.toFixed(6));
          const dragLng = Number(pos.lng.toFixed(6));

          setIsReverseGeocoding(true);
          try {
            const geo = await api.reverseGeocode(dragLat, dragLng);
            setIsReverseGeocoding(false);
            if (geo) {
              onChange({
                ...location,
                latitude: dragLat,
                longitude: dragLng,
                street: geo.street || location.street,
                city: geo.city || location.city,
                state: geo.state || location.state,
                zip: geo.zip || location.zip,
                formattedAddress: geo.formattedAddress || `${dragLat}, ${dragLng}`,
              });
            }
          } catch {
            setIsReverseGeocoding(false);
          }
        });

        setTimeout(() => map.invalidateSize(), 200);
      } catch (e) {
        console.error('Mini map init error:', e);
      }
    } else {
      miniMarkerRef.current?.setLatLng([lat, lng]);
      miniMapRef.current.panTo([lat, lng]);
    }
  }, [location.latitude, location.longitude]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Hardware GPS / Geolocation sensor is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setGpsError(null);
    setGpsStatus('Connecting to hardware GPS satellite constellation...');

    navigator.geolocation.getCurrentPosition(
      async position => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const accuracy = Math.round(position.coords.accuracy || 10);
        setGpsAccuracy(accuracy);

        setGpsStatus(`GPS Sensor Lock (±${accuracy}m): Resolving precise street address...`);

        try {
          const geo = await api.reverseGeocode(lat, lng);
          setIsLocating(false);
          if (geo) {
            setGpsStatus(
              `GPS Verified: ${geo.street || 'Current Position'}, ${geo.city || ''} (±${accuracy}m accuracy)`
            );
            onChange({
              ...location,
              latitude: lat,
              longitude: lng,
              street: geo.street || location.street || 'Live GPS Location',
              city: geo.city || location.city,
              state: geo.state || location.state,
              zip: geo.zip || location.zip,
              formattedAddress:
                geo.formattedAddress ||
                `${geo.street || ''}, ${geo.city || ''} ${geo.zip || ''}`.trim() ||
                `${lat}, ${lng}`,
            });
          } else {
            onChange({
              ...location,
              latitude: lat,
              longitude: lng,
            });
          }
        } catch {
          setIsLocating(false);
          setGpsStatus(`GPS Sensor Locked: ${lat}° N, ${lng}° W (±${accuracy}m)`);
          onChange({
            ...location,
            latitude: lat,
            longitude: lng,
          });
        }
      },
      error => {
        setIsLocating(false);
        const fallbackLat = 37.7749;
        const fallbackLng = -122.4194;
        setGpsStatus(`Using default coordinates (${fallbackLat}° N, ${fallbackLng}° W)`);
        onChange({
          ...location,
          latitude: fallbackLat,
          longitude: fallbackLng,
        });
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Browser location permission was denied. You can enter your address manually or click on the map.');
        } else {
          setGpsError('GPS sensor timed out. Please enter your address manually or click on the map.');
        }
      },
      { timeout: 12000, enableHighAccuracy: true, maximumAge: 0 }
    );
  };

  const handlePresetSelect = (preset: (typeof PRESET_ADDRESSES)[0]) => {
    const updated: DeliveryLocation = {
      ...location,
      street: preset.data.street || location.street,
      aptSuite: preset.data.aptSuite || location.aptSuite,
      city: preset.data.city || location.city,
      state: preset.data.state || location.state,
      zip: preset.data.zip || location.zip,
      instructions: preset.data.instructions || location.instructions,
      formattedAddress: `${preset.data.street}, ${preset.data.aptSuite ? preset.data.aptSuite + ', ' : ''}${preset.data.city}, ${preset.data.state} ${preset.data.zip}`,
    };
    onChange(updated);
  };

  const updateField = (field: keyof DeliveryLocation, value: any) => {
    const updated = { ...location, [field]: value };
    const parts = [
      updated.street,
      updated.aptSuite,
      updated.city,
      updated.state ? `${updated.state} ${updated.zip || ''}` : updated.zip,
    ].filter(Boolean);
    updated.formattedAddress = parts.join(', ');
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Geolocation Detection Header */}
      <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Real-Time Courier Geolocation</span>
                <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold rounded">
                  GPS Live
                </span>
              </h4>
              <p className="text-[11px] text-neutral-400">
                Pinpoints your delivery coordinates for real-time live vehicle tracking.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={isLocating}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-850 active:bg-neutral-800 text-neutral-200 hover:text-white border border-neutral-750 hover:border-emerald-500/50 rounded-lg text-xs font-semibold transition-all shadow-xs shrink-0"
          >
            <MapPin className={`w-3.5 h-3.5 ${isLocating ? 'animate-bounce text-emerald-400' : 'text-emerald-400'}`} />
            <span>{isLocating ? 'Detecting Satellites...' : 'Detect My Location'}</span>
          </button>
        </div>

        {/* GPS telemetry status */}
        {gpsStatus && (
          <div className="flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/30 border border-emerald-900/40 px-3 py-1.5 rounded-lg font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{gpsStatus}</span>
          </div>
        )}

        {gpsError && (
          <div className="flex items-center gap-2 text-[11px] text-amber-400 bg-amber-950/30 border border-amber-900/40 px-3 py-1.5 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}

        {/* Live Interactive GPS Map Preview & Pin Adjustment */}
        {showMiniMap && (
          <div className="relative w-full rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
            <div
              ref={miniMapContainerRef}
              style={{ height: '180px', width: '100%' }}
              className="relative z-0"
            />
            {/* Map Overlay Tips */}
            <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-neutral-900/90 backdrop-blur-md rounded border border-neutral-750 text-[10px] font-mono text-neutral-300 flex items-center gap-1.5 shadow">
              <Crosshair className="w-3 h-3 text-emerald-400" />
              <span>Click or drag pin to fine-tune exact delivery drop spot</span>
            </div>

            {/* Live GPS Telemetry Badge */}
            <div className="absolute bottom-2 right-2 z-10 px-2 py-0.5 bg-neutral-950/90 backdrop-blur-md rounded border border-neutral-800 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 shadow">
              <Satellite className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>
                {location.latitude ? `${location.latitude.toFixed(5)}° N, ${location.longitude?.toFixed(5)}° W` : '37.7749° N, -122.4194° W'}
                {gpsAccuracy ? ` (±${gpsAccuracy}m)` : ''}
              </span>
            </div>
            {isReverseGeocoding && (
              <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-xs flex items-center justify-center text-xs text-emerald-400 font-mono gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Resolving address from coordinates...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Preset Buttons */}
      <div>
        <label className="block text-[11px] font-medium text-neutral-400 mb-1.5 uppercase font-mono tracking-wider">
          Saved Athlete Delivery Spots
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PRESET_ADDRESSES.map(preset => {
            const Icon = preset.icon;
            const isSelected = location.street === preset.data.street;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePresetSelect(preset)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-white shadow-xs font-semibold'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:text-white'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <span className="block font-bold truncate leading-tight">{preset.label}</span>
                  <span className="text-[10px] text-neutral-500 font-mono truncate block">
                    {preset.data.city}, {preset.data.state}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Address Inputs */}
      <div className="space-y-3 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
              Recipient Name <span className="text-emerald-400">*</span>
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
              <input
                type="text"
                value={location.recipientName}
                onChange={e => updateField('recipientName', e.target.value)}
                placeholder="Alex Vance"
                required
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
              Phone Number (For Delivery SMS / Call) <span className="text-emerald-400">*</span>
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
              <input
                type="tel"
                value={location.phone}
                onChange={e => updateField('phone', e.target.value)}
                placeholder="+1 (555) 019-2834"
                required
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-300 mb-1">
            Street Address <span className="text-emerald-400">*</span>
          </label>
          <input
            type="text"
            value={location.street}
            onChange={e => updateField('street', e.target.value)}
            placeholder="742 Evergreen Terrace"
            required
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
              Apt / Suite / Locker
            </label>
            <input
              type="text"
              value={location.aptSuite || ''}
              onChange={e => updateField('aptSuite', e.target.value)}
              placeholder="Apt 4B or Locker #12"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
              City <span className="text-emerald-400">*</span>
            </label>
            <input
              type="text"
              value={location.city}
              onChange={e => updateField('city', e.target.value)}
              placeholder="Springfield"
              required
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-neutral-300 mb-1">
                State <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                value={location.state}
                onChange={e => updateField('state', e.target.value)}
                placeholder="OR"
                required
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-neutral-300 mb-1">
                ZIP <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                value={location.zip}
                onChange={e => updateField('zip', e.target.value)}
                placeholder="97477"
                required
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-300 mb-1 flex items-center justify-between">
            <span>Special Delivery Instructions</span>
            <span className="text-[10px] text-neutral-500">Optional</span>
          </label>
          <div className="relative">
            <FileText className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
            <input
              type="text"
              value={location.instructions || ''}
              onChange={e => updateField('instructions', e.target.value)}
              placeholder="e.g. Leave with building security, call upon gate arrival, or drop in gym locker."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

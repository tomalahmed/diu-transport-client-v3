import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { useTheme } from 'next-themes';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { TrackingBus } from '../lib/types';

const DHAKA_CENTER: [number, number] = [23.82, 90.36];

const LIGHT_TILES = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const DARK_TILES = {
  url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
};

const busIcon = L.divIcon({
  className: '',
  html: '<div style="background:#2563eb;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">🚌</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const selectedBusIcon = L.divIcon({
  className: '',
  html: '<div style="background:#059669;color:white;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:16px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35)">🚌</div>',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const delayedBusIcon = L.divIcon({
  className: '',
  html: '<div style="background:#d97706;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">🚌</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

interface TrackingMapProps {
  buses: TrackingBus[];
  selectedBusId: string;
  routePath?: [number, number][];
}

function getMarkerIcon(bus: TrackingBus, isSelected: boolean) {
  if (isSelected) {
    return selectedBusIcon;
  }

  if (bus.status === 'delayed') {
    return delayedBusIcon;
  }

  return busIcon;
}

function MapInvalidateSize({ busCount, selectedBusId, themeKey }: { busCount: number; selectedBusId: string; themeKey: string }) {
  const map = useMap();

  useEffect(() => {
    const id = window.setTimeout(() => {
      map.invalidateSize();
    }, 50);
    return () => window.clearTimeout(id);
  }, [map, busCount, selectedBusId, themeKey]);

  return null;
}

export function TrackingMap({ buses, selectedBusId, routePath = [] }: TrackingMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const tiles = isDark ? DARK_TILES : LIGHT_TILES;
  const busesWithCoords = buses.filter((bus) => bus.coordinates);
  const themeKey = isDark ? 'dark' : 'light';

  return (
    <MapContainer
      key={themeKey}
      center={DHAKA_CENTER}
      zoom={12}
      className="h-full w-full min-h-[440px] bg-[#0f131d] [&_.leaflet-pane]:!z-[1] [&_.leaflet-control-attribution]:bg-black/50 [&_.leaflet-control-attribution]:text-white/80"
      scrollWheelZoom
    >
      <MapInvalidateSize
        busCount={busesWithCoords.length}
        selectedBusId={selectedBusId}
        themeKey={themeKey}
      />
      <TileLayer attribution={tiles.attribution} url={tiles.url} />

      {routePath.length > 1 && (
        <Polyline
          positions={routePath}
          pathOptions={{ color: isDark ? '#38bdf8' : '#2563eb', weight: 4, opacity: isDark ? 0.9 : 0.7 }}
        />
      )}

      {busesWithCoords.map((bus) => (
        <Marker
          key={bus.id}
          position={[bus.coordinates!.lat, bus.coordinates!.lng]}
          icon={getMarkerIcon(bus, bus.id === selectedBusId)}
        >
          <Popup>
            <div className="text-sm text-slate-900">
              <div className="font-semibold">{bus.id}</div>
              <div>{bus.route}</div>
              <div>{bus.currentLocation}</div>
              <div className="capitalize">{bus.status}</div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

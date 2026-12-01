import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { useTheme } from 'next-themes';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { TrackingBus } from '../lib/types';

const DHAKA_CENTER: [number, number] = [23.82, 90.36];

const MAP_TILES = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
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
  /** Increment to zoom in without remounting the map. */
  zoomInToken?: number;
  /** Increment to zoom out without remounting the map. */
  zoomOutToken?: number;
  /** Increment to fly to the selected bus once (does not follow every GPS tick). */
  focusToken?: number;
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

function MapInvalidateSize({
  busCount,
  selectedBusId,
  themeKey,
}: {
  busCount: number;
  selectedBusId: string;
  themeKey: string;
}) {
  const map = useMap();

  useEffect(() => {
    const id = window.setTimeout(() => {
      map.invalidateSize();
    }, 50);
    return () => window.clearTimeout(id);
  }, [map, busCount, selectedBusId, themeKey]);

  return null;
}

function MapControls({
  buses,
  selectedBusId,
  zoomInToken = 0,
  zoomOutToken = 0,
  focusToken = 0,
}: {
  buses: TrackingBus[];
  selectedBusId: string;
  zoomInToken?: number;
  zoomOutToken?: number;
  focusToken?: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.scrollWheelZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
  }, [map]);

  useEffect(() => {
    if (zoomInToken > 0) {
      map.zoomIn();
    }
  }, [map, zoomInToken]);

  useEffect(() => {
    if (zoomOutToken > 0) {
      map.zoomOut();
    }
  }, [map, zoomOutToken]);

  useEffect(() => {
    if (focusToken <= 0) return;
    const bus = buses.find((item) => item.id === selectedBusId && item.coordinates);
    if (!bus?.coordinates) return;
    map.flyTo([bus.coordinates.lat, bus.coordinates.lng], Math.max(map.getZoom(), 14), {
      animate: true,
      duration: 0.6,
    });
    // Only recenter when the user requests focus — not on every GPS bus update.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- buses intentionally omitted
  }, [map, focusToken, selectedBusId]);

  return null;
}

export function TrackingMap({
  buses,
  selectedBusId,
  routePath = [],
  zoomInToken = 0,
  zoomOutToken = 0,
  focusToken = 0,
}: TrackingMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const busesWithCoords = buses.filter((bus) => bus.coordinates);
  const themeKey = isDark ? 'dark' : 'light';

  return (
    <MapContainer
      key={themeKey}
      center={DHAKA_CENTER}
      zoom={12}
      className="h-full w-full min-h-[440px] bg-[#e5e7eb] [&_.leaflet-control-container]:!z-[5] [&_.leaflet-pane]:!z-[1]"
      scrollWheelZoom
      dragging
      doubleClickZoom
      touchZoom
      boxZoom
      keyboard
    >
      <MapInvalidateSize
        busCount={busesWithCoords.length}
        selectedBusId={selectedBusId}
        themeKey={themeKey}
      />
      <MapControls
        buses={busesWithCoords}
        selectedBusId={selectedBusId}
        zoomInToken={zoomInToken}
        zoomOutToken={zoomOutToken}
        focusToken={focusToken}
      />
      <TileLayer attribution={MAP_TILES.attribution} url={MAP_TILES.url} />

      {routePath.length > 1 && (
        <Polyline
          positions={routePath}
          pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.7 }}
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

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useStore } from '@/store/ui';
import { activities } from '@/data/activities';
import { hotelAnchors, regionColors, regionMap, typeIcon, typeLabel } from '@/constants';

const getPinIconHtml = (type: string, color: string, num?: number, done = false, bouncing = false) => {
  const anim = bouncing ? 'transform: translateY(-6px) scale(1.12); transition: transform 0.2s ease;' : 'transition: transform 0.2s ease;';
  if (done) {
    return `<div style="width:28px;height:36px;${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="#b0a898" stroke="#fff" stroke-width="1.2"/><text x="14" y="12.5" font-size="11" font-family="Georgia,serif" fill="#fff" text-anchor="middle" dominant-baseline="middle">✓</text></svg></div>`;
  }
  const isHotel = type === 'hotel';
  const pinColor = isHotel ? '#7a3018' : color;
  const label = isHotel
    ? '<text x="14" y="12.5" font-size="9.5" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">H</text>'
    : (num !== undefined ? `<text x="14" y="12.5" font-size="9" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">${num}</text>` : '');
  return `<div style="width:28px;height:36px;filter:drop-shadow(0 2px 3px rgba(30,18,8,0.35));${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="${pinColor}" stroke="#fff" stroke-width="1.2"/>${label}</svg></div>`;
};

const SKETCH_TILE_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const SAT_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const SAT_LABELS_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png';

export const LeafletMapPane: React.FC = () => {
  const { activeDay, selectedActivity, hoveredActivityKey, doneActivities, storyDay, storyStep } = useStore();
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [fading, setFading] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Array<{
    marker: L.Marker;
    actKey: string;
    type: string;
    color: string;
    seq?: number;
  }>>([]);
  const prevDayRef = useRef(activeDay);

  // Subtle parchment transition on day change
  useEffect(() => {
    if (prevDayRef.current !== activeDay) {
      setFading(true);
      prevDayRef.current = activeDay;
      const t = setTimeout(() => setFading(false), 650);
      return () => clearTimeout(t);
    }
  }, [activeDay]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [34.6648, 135.5059],
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const tileGroup = L.layerGroup().addTo(map);
    const overlayGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileGroupRef.current = tileGroup;
    overlayGroupRef.current = overlayGroup;

    // Handle container resize cleanly (e.g. switching mobile tabs or window resize)
    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileGroupRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Switch tile layers between Sketch Map and Satellite
  useEffect(() => {
    const tileGroup = tileGroupRef.current;
    if (!tileGroup) return;
    tileGroup.clearLayers();
    if (mapType === 'roadmap') {
      L.tileLayer(SKETCH_TILE_URL, {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; OpenStreetMap &copy; CARTO',
      }).addTo(tileGroup);
    } else {
      L.tileLayer(SAT_TILE_URL, {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri',
      }).addTo(tileGroup);
      L.tileLayer(SAT_LABELS_URL, {
        maxZoom: 19,
        subdomains: 'abcd',
        opacity: 0.9,
      }).addTo(tileGroup);
    }
  }, [mapType]);

  // Plot pins and route polylines whenever activeDay changes
  useEffect(() => {
    const map = mapRef.current;
    const overlayGroup = overlayGroupRef.current;
    if (!map || !overlayGroup) return;

    overlayGroup.clearLayers();
    markersRef.current = [];

    const dayActs = activities[activeDay] || [];
    const hotel = hotelAnchors[activeDay];
    const segColor = regionColors[regionMap[activeDay]] || '#c87e18';
    const points: L.LatLngExpression[] = [];

    let pinSeq = 0;

    const addPin = (
      lat: number,
      lng: number,
      title: string,
      type: string,
      color: string,
      isHotelPin: boolean,
      actKey: string,
      extra: { time?: string; duration?: string; desc?: string } = {}
    ) => {
      points.push([lat, lng]);
      const seq = isHotelPin ? undefined : ++pinSeq;
      const isDone = Boolean(actKey && actKey !== 'hotel' && doneActivities[actKey]);
      const icon = L.divIcon({
        className: 'sketch-pin-icon',
        html: getPinIconHtml(type, color, seq, isDone, false),
        iconSize: [28, 36],
        iconAnchor: [14, 34],
        popupAnchor: [0, -32],
      });

      const escapedTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const rawDesc = extra.desc || '';
      const shortDesc = rawDesc.length > 140 ? rawDesc.slice(0, 140) + '…' : rawDesc;
      const escapedDesc = shortDesc.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title + ' Japan')}`;

      const popupHtml = `
        <div style="font-family:Georgia,serif;max-width:235px;line-height:1.45;color:#2a1a0a">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
            <span style="font-size:14px">${typeIcon[type] || '📍'}</span>
            <span style="font-size:9px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#9a8870;font-family:sans-serif">${typeLabel[type] || type}</span>
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:3px">${escapedTitle}</div>
          ${extra.time ? `<div style="font-size:10.5px;color:#8a7a68;font-family:sans-serif;margin-bottom:5px">${extra.time}${extra.duration ? ' · ' + extra.duration : ''}</div>` : ''}
          ${escapedDesc ? `<div style="font-size:11px;color:#5a4a38;margin-bottom:7px">${escapedDesc}</div>` : ''}
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${segColor};text-decoration:none;border-bottom:1px solid ${segColor}55">Open in Google Maps ↗</a>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon, title }).addTo(overlayGroup);
      marker.bindPopup(popupHtml, { maxWidth: 260, closeButton: true });
      markersRef.current.push({ marker, actKey, type, color, seq });
    };

    if (hotel) {
      addPin(hotel.lat, hotel.lng, hotel.name, 'hotel', '#7a3018', true, 'hotel', { desc: 'Home base hotel for this day.' });
    }
    dayActs.forEach((act, i) => {
      addPin(act.lat, act.lng, act.title, act.type, segColor, false, `${activeDay}_${i}`, {
        time: act.time,
        duration: act.duration,
        desc: act.desc,
      });
    });

    const routePts: L.LatLngExpression[] = [...points];
    if (hotel && hotel.loop && points.length > 1) {
      routePts.push([hotel.lat, hotel.lng]);
    }

    if (routePts.length > 1) {
      L.polyline(routePts, {
        color: segColor,
        weight: 3,
        opacity: 0.72,
        dashArray: '8, 7',
        lineCap: 'round',
      }).addTo(overlayGroup);
    }

    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
    } else if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15, animate: true });
    }
  }, [activeDay]);

  // Update pin visual states on hover or completion
  useEffect(() => {
    markersRef.current.forEach(({ marker, actKey, type, color, seq }) => {
      const isDone = Boolean(actKey && actKey !== 'hotel' && doneActivities[actKey]);
      const isHovered = Boolean(hoveredActivityKey && actKey === hoveredActivityKey);
      marker.setIcon(
        L.divIcon({
          className: 'sketch-pin-icon',
          html: getPinIconHtml(type, color, seq, isDone, isHovered),
          iconSize: [28, 36],
          iconAnchor: [14, 34],
          popupAnchor: [0, -32],
        })
      );
      if (isHovered) marker.setZIndexOffset(500);
      else marker.setZIndexOffset(0);
    });
  }, [hoveredActivityKey, doneActivities]);

  // Fly to selected activity when clicked in the Journal Pane
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedActivity) return;
    map.flyTo([selectedActivity.lat, selectedActivity.lng], 15, { duration: 1.0 });
    const match = markersRef.current.find((m) => m.actKey === selectedActivity.key);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 650);
    }
  }, [selectedActivity]);

  // Sync map with StoryOverlay steps
  useEffect(() => {
    const map = mapRef.current;
    if (!map || storyDay === null) return;
    const acts = activities[storyDay] || [];
    const act = acts[storyStep];
    if (act && act.lat && act.lng) {
      map.flyTo([act.lat, act.lng], 15, { duration: 1.1 });
    }
  }, [storyDay, storyStep]);

  // Open full day route in Google Maps button
  const openDayInGoogleMaps = () => {
    const dayActs = activities[activeDay] || [];
    if (!dayActs.length) return;
    const origin = hotelAnchors[activeDay]
      ? `${hotelAnchors[activeDay]!.lat},${hotelAnchors[activeDay]!.lng}`
      : `${dayActs[0].lat},${dayActs[0].lng}`;
    const dest = `${dayActs[dayActs.length - 1].lat},${dayActs[dayActs.length - 1].lng}`;
    const waypoints = dayActs
      .slice(0, -1)
      .map((a) => `${a.lat},${a.lng}`)
      .join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}${waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ''}&travelmode=transit`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <style>{`
        .sketch-map-warm .leaflet-tile-pane {
          filter: sepia(26%) saturate(85%) contrast(96%) brightness(102%);
        }
        .sketch-pin-icon {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          background: #faf6ee !important;
          border: 1px solid #d8cbb8 !important;
          border-radius: 10px !important;
          box-shadow: 0 6px 20px rgba(30,18,8,0.18) !important;
        }
        .leaflet-popup-tip {
          background: #faf6ee !important;
        }
      `}</style>
      <div
        ref={containerRef}
        className={mapType === 'roadmap' ? 'sketch-map-warm' : ''}
        style={{ width: '100%', height: '100%', zIndex: 1 }}
      />
      <div
        className="map-controls-overlay"
        style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 400, display: 'flex', gap: '6px' }}
      >
        <button onClick={() => setMapType('roadmap')} className={`map-control-btn ${mapType === 'roadmap' ? 'active' : ''}`}>
          Sketch Map
        </button>
        <button onClick={() => setMapType('hybrid')} className={`map-control-btn ${mapType === 'hybrid' ? 'active' : ''}`}>
          Satellite
        </button>
        <button onClick={openDayInGoogleMaps} className="map-control-btn" title="Open today's stops in Google Maps">
          Google Maps ↗
        </button>
      </div>
      {fading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 500,
            pointerEvents: 'none',
            background: 'var(--paper)',
            animation: 'mapDayFade 0.65s ease-out forwards',
          }}
        />
      )}
    </div>
  );
};

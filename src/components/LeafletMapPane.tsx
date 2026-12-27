import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useStore } from '@/store/ui';
import { activities } from '@/data/activities';
import { getOptionsForDay, type DayOption } from '@/data/dayOptions';
import { hotelAnchors, regionColors, regionMap, typeIcon, typeLabel } from '@/constants';

const parseTimeHours = (str: string): number => {
  const m = str.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (!m) return 12;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const p = m[3].toUpperCase();
  if (p === 'PM' && h !== 12) h += 12;
  if (p === 'AM' && h === 12) h = 0;
  return h + min / 60;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const getOptionPinHtml = (letter: string, picked: boolean, bouncing = false) => {
  const fill = picked ? '#15803d' : '#6d28d9';
  const ring = picked ? '#bbf7d0' : '#f5d0fe';
  const label = picked ? `✓${letter}` : letter;
  const fontSize = picked ? '8.5' : '11';
  const anim = bouncing
    ? 'transform: translateY(-7px) scale(1.18); filter: drop-shadow(0 5px 10px rgba(109,40,217,0.48)); transition: transform 0.18s ease, filter 0.18s ease;'
    : 'filter: drop-shadow(0 3px 5px rgba(30,18,8,0.35)); transition: transform 0.18s ease, filter 0.18s ease;';
  return `<div style="width:32px;height:38px;${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 38" width="32" height="38"><path d="M16 2 L29 14 L16 36 L3 14 Z" fill="${fill}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M16 5.5 L25.5 14.3 L16 30.5 L6.5 14.3 Z" fill="none" stroke="${ring}" stroke-width="1" stroke-linejoin="round" opacity="0.8"/><text x="16" y="15.5" font-size="${fontSize}" font-family="sans-serif" font-weight="800" fill="#fff" text-anchor="middle" dominant-baseline="middle">${label}</text></svg></div>`;
};

const getPinIconHtml = (type: string, color: string, num?: number, done = false, bouncing = false) => {
  const anim = bouncing ? 'transform: translateY(-6px) scale(1.12); transition: transform 0.2s ease;' : 'transition: transform 0.2s ease;';
  if (done) {
    return `<div style="width:28px;height:36px;${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="#b82820" stroke="#fff" stroke-width="1.3"/><text x="14" y="13" font-size="10.5" font-family="serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">済</text></svg></div>`;
  }
  const isHotel = type === 'hotel';
  const pinColor = isHotel ? '#7a3018' : color;
  const label = isHotel
    ? '<text x="14" y="12.5" font-size="9.5" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">H</text>'
    : (num !== undefined ? `<text x="14" y="12.5" font-size="9" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">${num}</text>` : '');
  return `<div style="width:28px;height:36px;filter:drop-shadow(0 2px 3px rgba(30,18,8,0.35));${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="${pinColor}" stroke="#fff" stroke-width="1.2"/>${label}</svg></div>`;
};

const SKETCH_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
const SAT_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const SAT_LABELS_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

const JAPAN_HUBS = [
  { name: '1. Osaka & Kobe', days: 'Days 1–4 · May 26–30', hotel: 'The Osaka Station Hotel', lat: 34.7003, lng: 135.4950, startDay: 1, color: '#b84428' },
  { name: '2. Kyoto & Nara', days: 'Days 5–8 · May 30–Jun 3', hotel: 'Hyatt Place Kyoto', lat: 35.0161, lng: 135.7595, startDay: 5, color: '#7a4a88' },
  { name: '3. Hakone', days: 'Days 9–10 · Jun 3–5', hotel: 'Gora Kadan (Suzukake)', lat: 35.2466, lng: 139.0671, startDay: 9, color: '#5878a0' },
  { name: '4. Tokyo', days: 'Days 11–19 · Jun 5–13', hotel: 'Ginza / Toranomon', lat: 35.6717, lng: 139.7645, startDay: 11, color: '#c87e18' },
];

export const LeafletMapPane: React.FC = () => {
  const {
    activeDay,
    setActiveDay,
    selectedActivity,
    hoveredActivityKey,
    doneActivities,
    storyDay,
    storyStep,
    optionsPreviewOpen,
    toggleOptionsPreview,
    pickedOptions,
    hoveredOptionId,
    selectedOption,
  } = useStore();
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [allJapanMode, setAllJapanMode] = useState(false);
  const [locating, setLocating] = useState(false);
  const [fading, setFading] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const previewRouteGroupRef = useRef<L.LayerGroup | null>(null);
  const gpsGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Array<{
    marker: L.Marker;
    actKey: string;
    type: string;
    color: string;
    seq?: number;
  }>>([]);
  const optionMarkersRef = useRef<Array<{ marker: L.Marker; opt: DayOption }>>([]);
  const prevDayRef = useRef(activeDay);

  useEffect(() => {
    if (prevDayRef.current !== activeDay) {
      setAllJapanMode(false);
      setFading(true);
      prevDayRef.current = activeDay;
      const t = setTimeout(() => setFading(false), 550);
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
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    const tileGroup = L.layerGroup().addTo(map);
    const overlayGroup = L.layerGroup().addTo(map);
    const previewRouteGroup = L.layerGroup().addTo(map);
    const gpsGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileGroupRef.current = tileGroup;
    overlayGroupRef.current = overlayGroup;
    previewRouteGroupRef.current = previewRouteGroup;
    gpsGroupRef.current = gpsGroup;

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
      previewRouteGroupRef.current = null;
      gpsGroupRef.current = null;
    };
  }, []);

  // Switch tile layers between Sketch Map and Satellite
  useEffect(() => {
    const tileGroup = tileGroupRef.current;
    if (!tileGroup) return;
    tileGroup.clearLayers();
    if (mapType === 'roadmap') {
      L.tileLayer(SKETCH_TILE_URL, {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri',
      }).addTo(tileGroup);
    } else {
      L.tileLayer(SAT_TILE_URL, {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri',
      }).addTo(tileGroup);
      L.tileLayer(SAT_LABELS_URL, {
        maxZoom: 18,
        opacity: 0.9,
      }).addTo(tileGroup);
    }
  }, [mapType]);

  // Render either All-Japan Journey Overview OR activeDay route pins
  useEffect(() => {
    const map = mapRef.current;
    const overlayGroup = overlayGroupRef.current;
    if (!map || !overlayGroup) return;

    overlayGroup.clearLayers();
    markersRef.current = [];
    optionMarkersRef.current = [];

    if (allJapanMode) {
      const hubPts: L.LatLngExpression[] = JAPAN_HUBS.map((h) => [h.lat, h.lng]);
      L.polyline(hubPts, {
        color: '#b84428',
        weight: 3.5,
        opacity: 0.85,
        dashArray: '10, 8',
        lineCap: 'round',
      }).addTo(overlayGroup);

      JAPAN_HUBS.forEach((hub) => {
        const icon = L.divIcon({
          className: 'sketch-pin-icon',
          html: `<div style="background:${hub.color};color:#fff;padding:5px 10px;border-radius:16px;font-family:Georgia,serif;font-size:11.5px;font-weight:700;white-space:nowrap;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.28);transform:translate(-50%,-50%);cursor:pointer">${hub.name}</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        const m = L.marker([hub.lat, hub.lng], { icon }).addTo(overlayGroup);
        m.bindPopup(
          `<div style="font-family:Georgia,serif;color:#2a1a0a;min-width:170px">
            <div style="font-weight:800;font-size:14px;color:${hub.color}">${hub.name}</div>
            <div style="font-size:11.5px;color:#6a5a48;margin:2px 0 4px">${hub.days}</div>
            <div style="font-size:12px;font-weight:700">🏨 ${hub.hotel}</div>
          </div>`
        );
        m.on('click', () => {
          setActiveDay(hub.startDay);
          setAllJapanMode(false);
        });
      });

      map.fitBounds(L.latLngBounds(hubPts), { padding: [70, 70], maxZoom: 8, animate: true });
      return;
    }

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
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=transit`;

      const popupHtml = `
        <div style="font-family:Georgia,serif;max-width:235px;line-height:1.45;color:#2a1a0a">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
            <span style="font-size:14px">${typeIcon[type] || '📍'}</span>
            <span style="font-size:9px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#9a8870;font-family:sans-serif">${typeLabel[type] || type}</span>
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:3px">${escapedTitle}</div>
          ${extra.time ? `<div style="font-size:10.5px;color:#8a7a68;font-family:sans-serif;margin-bottom:5px">${extra.time}${extra.duration ? ' · ' + extra.duration : ''}</div>` : ''}
          ${escapedDesc ? `<div style="font-size:11px;color:#5a4a38;margin-bottom:7px">${escapedDesc}</div>` : ''}
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${segColor};text-decoration:none;border-bottom:1px solid ${segColor}55">🧭 Transit Directions ↗</a>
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

    // Add option preview pins (distinct violet/emerald diamond markers)
    if (optionsPreviewOpen) {
      const dayOpts = getOptionsForDay(activeDay);
      dayOpts.forEach((opt) => {
        points.push([opt.lat, opt.lng]);
        const isPicked = Boolean(pickedOptions[opt.id]);
        const icon = L.divIcon({
          className: 'sketch-pin-icon',
          html: getOptionPinHtml(opt.letter, isPicked, false),
          iconSize: [32, 38],
          iconAnchor: [16, 36],
          popupAnchor: [0, -34],
        });
        const srcBadge = opt.source === 'maddy' ? "📍 Maddy's Map" : '⭐ Suggested Option';
        const pillBg = isPicked ? '#15803d' : '#6d28d9';
        const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${opt.lat},${opt.lng}&travelmode=transit`;
        const popupHtml = `
          <div style="font-family:Georgia,serif;max-width:255px;line-height:1.45;color:#2a1a0a">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:5px">
              <span style="background:${pillBg};color:#fff;font-family:sans-serif;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:10px;letter-spacing:0.3px">Option ${opt.letter}${isPicked ? ' · Picked ✓' : ''}</span>
              <span style="font-family:sans-serif;font-size:9.5px;font-weight:700;color:#6d28d9">${srcBadge}</span>
            </div>
            <div style="font-size:13px;font-weight:700;margin-bottom:3px">${escapeHtml(opt.title)}</div>
            <div style="font-size:10.5px;color:#6a5a48;font-family:sans-serif;margin-bottom:5px">${escapeHtml(opt.time)} · ${escapeHtml(opt.price)} · ${escapeHtml(opt.resBadge)}</div>
            <div style="font-size:11px;color:#3f2e1f;margin-bottom:5px">${escapeHtml(opt.whyItFits)}</div>
            ${opt.conflictNote ? `<div style="font-family:sans-serif;font-size:10px;font-weight:700;color:#9a3412;background:#ffedd5;border:1px solid #fdba74;border-radius:6px;padding:4px 6px;margin-bottom:6px">⚠ ${escapeHtml(opt.conflictNote)}</div>` : ''}
            <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${pillBg};text-decoration:none;border-bottom:1px solid ${pillBg}55">🧭 Transit Directions ↗</a>
          </div>
        `;
        const marker = L.marker([opt.lat, opt.lng], { icon, title: `Option ${opt.letter}: ${opt.title}`, zIndexOffset: isPicked ? 200 : 100 }).addTo(overlayGroup);
        marker.bindPopup(popupHtml, { maxWidth: 275, closeButton: true });
        optionMarkersRef.current.push({ marker, opt });
      });
    }

    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
    } else if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15, animate: true });
    }
  }, [activeDay, allJapanMode, optionsPreviewOpen]);

  useEffect(() => {
    const previewGroup = previewRouteGroupRef.current;
    if (previewGroup) previewGroup.clearLayers();
    if (allJapanMode) return;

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

    if (optionsPreviewOpen) {
      const pickedForDay: DayOption[] = [];
      optionMarkersRef.current.forEach(({ marker, opt }) => {
        const isPicked = Boolean(pickedOptions[opt.id]);
        const isHovered = hoveredOptionId === opt.id;
        if (isPicked) pickedForDay.push(opt);
        marker.setIcon(
          L.divIcon({
            className: 'sketch-pin-icon',
            html: getOptionPinHtml(opt.letter, isPicked, isHovered),
            iconSize: [32, 38],
            iconAnchor: [16, 36],
            popupAnchor: [0, -34],
          })
        );
        marker.setZIndexOffset(isHovered ? 600 : isPicked ? 220 : 100);
      });

      if (previewGroup && pickedForDay.length > 0) {
        const dayActs = activities[activeDay] || [];
        const hotel = hotelAnchors[activeDay];
        const merged = [
          ...(hotel ? [{ lat: hotel.lat, lng: hotel.lng, h: 7.5 }] : []),
          ...dayActs.map((a) => ({ lat: a.lat, lng: a.lng, h: parseTimeHours(a.time) })),
          ...pickedForDay.map((o) => ({ lat: o.lat, lng: o.lng, h: parseTimeHours(o.time) })),
        ].sort((a, b) => a.h - b.h);
        if (merged.length > 1) {
          L.polyline(
            merged.map((p) => [p.lat, p.lng] as L.LatLngExpression),
            {
              color: '#15803d',
              weight: 3,
              opacity: 0.85,
              dashArray: '4, 7',
              lineCap: 'round',
            }
          ).addTo(previewGroup);
        }
      }
    }
  }, [hoveredActivityKey, doneActivities, hoveredOptionId, pickedOptions, allJapanMode, optionsPreviewOpen, activeDay]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedActivity || allJapanMode) return;
    map.flyTo([selectedActivity.lat, selectedActivity.lng], 15, { duration: 1.0 });
    const match = markersRef.current.find((m) => m.actKey === selectedActivity.key);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 650);
    }
  }, [selectedActivity, allJapanMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedOption || allJapanMode) return;
    map.flyTo([selectedOption.lat, selectedOption.lng], 15, { duration: 0.9 });
    const match = optionMarkersRef.current.find((m) => m.opt.id === selectedOption.id);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 600);
    }
  }, [selectedOption, allJapanMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || storyDay === null) return;
    const acts = activities[storyDay] || [];
    const act = acts[storyStep];
    if (act && act.lat && act.lng) {
      setAllJapanMode(false);
      map.flyTo([act.lat, act.lng], 15, { duration: 1.1 });
    }
  }, [storyDay, storyStep]);

  const handleLocateMe = () => {
    if (!navigator.geolocation || !mapRef.current || !gpsGroupRef.current) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        gpsGroupRef.current?.clearLayers();
        const gpsIcon = L.divIcon({
          className: 'sketch-pin-icon',
          html: '<div class="gps-pulse-dot"></div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        L.marker([latitude, longitude], { icon: gpsIcon })
          .bindPopup('<strong style="font-family:sans-serif;font-size:12px">📍 You are here</strong>')
          .addTo(gpsGroupRef.current!);
        mapRef.current?.flyTo([latitude, longitude], 15, { duration: 1.0 });
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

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
    <div style={{ width: '100%', height: '100%', position: 'relative', isolation: 'isolate', zIndex: 1 }}>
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
        .gps-pulse-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #2563eb;
          border: 3px solid #fff;
          box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.28);
        }
      `}</style>
      <div
        ref={containerRef}
        className={mapType === 'roadmap' ? 'sketch-map-warm' : ''}
        style={{ width: '100%', height: '100%', zIndex: 1 }}
      />
      {optionsPreviewOpen && !allJapanMode && getOptionsForDay(activeDay).length > 0 && (() => {
        const dayOpts = getOptionsForDay(activeDay);
        const lastLetter = dayOpts[dayOpts.length - 1]?.letter || 'A';
        return (
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              zIndex: 400,
              pointerEvents: 'none',
              background: 'rgba(250, 246, 238, 0.94)',
              border: '1.5px solid #c4b5fd',
              borderRadius: '999px',
              padding: '5px 11px',
              fontSize: '11px',
              fontFamily: 'sans-serif',
              fontWeight: 700,
              color: '#3b0764',
              boxShadow: '0 3px 10px rgba(30,18,8,0.14)',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: regionColors[regionMap[activeDay]] || '#c87e18', display: 'inline-block' }} />
              Stops
            </span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#6d28d9' }}>
              ◆ A–{lastLetter} Options
            </span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span style={{ color: '#15803d' }}>✓ Picked</span>
          </div>
        );
      })()}
      <div
        className="map-controls-overlay"
        style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 400, display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'flex-end' }}
      >
        <button
          onClick={toggleOptionsPreview}
          className={`map-control-btn ${optionsPreviewOpen ? 'active' : ''}`}
          style={optionsPreviewOpen ? { background: '#6d28d9', color: '#fff', borderColor: '#6d28d9' } : undefined}
          title="Toggle candidate option pins (A, B, C…) on the map"
        >
          ✨ Options
        </button>
        <button onClick={() => setAllJapanMode((v) => !v)} className={`map-control-btn ${allJapanMode ? 'active' : ''}`} title="Zoom out to full 19-day Japan route">
          🇯🇵 {allJapanMode ? 'Day View' : 'All Japan'}
        </button>
        <button onClick={() => setMapType('roadmap')} className={`map-control-btn ${mapType === 'roadmap' ? 'active' : ''}`}>
          Sketch
        </button>
        <button onClick={() => setMapType('hybrid')} className={`map-control-btn ${mapType === 'hybrid' ? 'active' : ''}`}>
          Satellite
        </button>
        <button onClick={handleLocateMe} className="map-control-btn" title="Show my current GPS location on map">
          {locating ? '…' : '📍 GPS'}
        </button>
        <button onClick={openDayInGoogleMaps} className="map-control-btn" title="Open today's stops in Google Maps transit">
          GMaps ↗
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
            animation: 'mapDayFade 0.55s ease-out forwards',
          }}
        />
      )}
    </div>
  );
};

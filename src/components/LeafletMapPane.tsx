import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useStore } from '@/store/ui';
import { activities } from '@/data/activities';
import { GUIDE_CATEGORY_MAP, getDayGuide, type GuideItem } from '@/data/dayGuide';
import {
  FIELD_GUIDE_CATEGORY_MAP,
  getSpotsForDay,
  type FieldGuideSpot,
} from '@/data/fieldGuide';
import { hotelAnchors, regionColors, regionMap, typeIcon, typeLabel } from '@/constants';
import { parseTimeLabelToMins } from '@/utils/dayPlanner';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
  return `<div style="width:30px;height:38px;filter:drop-shadow(0 2px 4px rgba(30,18,8,0.4));${anim}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="30" height="38"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="${pinColor}" stroke="#fff" stroke-width="1.4"/>${label}</svg></div>`;
};

const getCirclePinHtml = (icon: string, color: string, highlighted = false, done = false, plannedStep?: number) => {
  if (done) {
    return `<div style="width:28px;height:28px;border-radius:50%;background:#b82820;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-family:serif;font-weight:900;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,0.28);">済</div>`;
  }
  const isPlanned = plannedStep !== undefined;
  const scale = highlighted
    ? 'transform: translateY(-4px) scale(1.26); box-shadow: 0 5px 14px rgba(0,0,0,0.38);'
    : isPlanned
    ? 'box-shadow: 0 0 0 3px rgba(245,158,11,0.45), 0 3px 8px rgba(0,0,0,0.3);'
    : 'box-shadow: 0 2px 6px rgba(0,0,0,0.26);';
  const borderStyle = isPlanned ? '3px solid #f59e0b' : '2.5px solid #fff';
  const badge = isPlanned
    ? `<span style="position:absolute;top:-6px;right:-6px;min-width:15px;height:15px;border-radius:999px;background:#6d28d9;color:#fff;border:1.5px solid #fff;font-size:9px;font-weight:800;font-family:sans-serif;display:flex;align-items:center;justify-content:center;padding:0 2px;">${plannedStep}</span>`
    : '';
  return `<div style="position:relative;width:28px;height:28px;border-radius:50%;background:${color};border:${borderStyle};display:flex;align-items:center;justify-content:center;font-size:13px;line-height:1;transition:transform 0.16s ease, box-shadow 0.16s ease;${scale}">${icon}${badge}</div>`;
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
    dayGuideCategory,
    showAreaPinsOnMap,
    toggleAreaPinsOnMap,
    hoveredGuideId,
    selectedGuideSpot,
    showSavedPinsOnMap,
    toggleSavedPinsOnMap,
    focusedFieldSpot,
    plannedStops,
  } = useStore();
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [allJapanMode, setAllJapanMode] = useState(false);
  const [locating, setLocating] = useState(false);
  const [fading, setFading] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const areaGuideGroupRef = useRef<L.LayerGroup | null>(null);
  const savedPinsGroupRef = useRef<L.LayerGroup | null>(null);
  const gpsGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Array<{
    marker: L.Marker;
    actKey: string;
    type: string;
    color: string;
    seq?: number;
  }>>([]);
  const areaGuideMarkersRef = useRef<Array<{ marker: L.Marker; item: GuideItem }>>([]);
  const savedMarkersRef = useRef<Array<{ marker: L.Marker; spot: FieldGuideSpot }>>([]);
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
    const areaGuideGroup = L.layerGroup().addTo(map);
    const savedPinsGroup = L.layerGroup().addTo(map);
    const gpsGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileGroupRef.current = tileGroup;
    overlayGroupRef.current = overlayGroup;
    areaGuideGroupRef.current = areaGuideGroup;
    savedPinsGroupRef.current = savedPinsGroup;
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
      areaGuideGroupRef.current = null;
      savedPinsGroupRef.current = null;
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
        crossOrigin: 'anonymous',
        attribution: 'Tiles &copy; Esri',
      }).addTo(tileGroup);
    } else {
      L.tileLayer(SAT_TILE_URL, {
        maxZoom: 18,
        crossOrigin: 'anonymous',
        attribution: 'Tiles &copy; Esri',
      }).addTo(tileGroup);
      L.tileLayer(SAT_LABELS_URL, {
        maxZoom: 18,
        crossOrigin: 'anonymous',
        opacity: 0.9,
      }).addTo(tileGroup);
    }
  }, [mapType]);

  // Effect 1: Render Hotel + Locked-In Anchor pins & fit bounds using anchors + non-excluded Area Guide spots
  useEffect(() => {
    const map = mapRef.current;
    const overlayGroup = overlayGroupRef.current;
    if (!map || !overlayGroup) return;

    overlayGroup.clearLayers();
    markersRef.current = [];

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
    const dayPlanned = plannedStops[activeDay] || [];
    const hotel = hotelAnchors[activeDay];
    const segColor = regionColors[regionMap[activeDay]] || '#c87e18';
    const boundsPoints: L.LatLngExpression[] = [];

    let pinSeq = 0;

    const addPin = (
      lat: number,
      lng: number,
      title: string,
      type: string,
      color: string,
      isHotelPin: boolean,
      actKey: string,
      extra: { time?: string; duration?: string; desc?: string; cuisineStyle?: string; etiquette?: string } = {}
    ) => {
      boundsPoints.push([lat, lng]);
      const seq = isHotelPin ? undefined : ++pinSeq;
      const isDone = Boolean(actKey && actKey !== 'hotel' && doneActivities[actKey]);
      const icon = L.divIcon({
        className: 'sketch-pin-icon',
        html: getPinIconHtml(type, color, seq, isDone, false),
        iconSize: [30, 38],
        iconAnchor: [15, 36],
        popupAnchor: [0, -34],
      });

      const rawDesc = extra.desc || '';
      const shortDesc = rawDesc.length > 145 ? rawDesc.slice(0, 145) + '…' : rawDesc;
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=transit`;

      const popupHtml = `
        <div style="font-family:Georgia,serif;max-width:240px;line-height:1.45;color:#2a1a0a">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
            <span style="font-size:13px">${isHotelPin ? '🏨' : '🔒'}</span>
            <span style="font-size:9px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:${isHotelPin ? '#7a3018' : segColor};font-family:sans-serif">${isHotelPin ? 'Home Base Hotel' : 'Locked-In Anchor · ' + (typeLabel[type] || type)}</span>
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:3px">${escapeHtml(title)}</div>
          ${extra.cuisineStyle ? `<div style="display:inline-block;font-family:sans-serif;font-size:10px;font-weight:800;color:#8a2018;background:#fdf0ee;border:1px solid #e8b8b0;border-radius:10px;padding:1.5px 7px;margin-bottom:4px">🍽️ ${escapeHtml(extra.cuisineStyle)}</div>` : ''}
          ${extra.time ? `<div style="font-size:10.5px;color:#8a7a68;font-family:sans-serif;margin-bottom:5px">${escapeHtml(extra.time)}${extra.duration ? ' · ' + escapeHtml(extra.duration) : ''}</div>` : ''}
          ${shortDesc ? `<div style="font-size:11px;color:#5a4a38;margin-bottom:6px">${escapeHtml(shortDesc)}</div>` : ''}
          ${extra.etiquette ? `<div style="font-family:sans-serif;font-size:10px;line-height:1.38;color:#2b3e5c;background:rgba(56,88,168,0.08);border-left:2.5px solid #4a628a;border-radius:0 5px 5px 0;padding:4px 7px;margin-bottom:7px"><strong>🙇</strong> ${escapeHtml(extra.etiquette)}</div>` : ''}
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${segColor};text-decoration:none;border-bottom:1px solid ${segColor}55">🧭 Transit Directions ↗</a>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon, title, zIndexOffset: isHotelPin ? 300 : 350 }).addTo(overlayGroup);
      marker.bindPopup(popupHtml, { maxWidth: 265, closeButton: true });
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
        cuisineStyle: act.cuisineStyle,
        etiquette: act.etiquette,
      });
    });

    const mergedRouteStops: Array<{ lat: number; lng: number; startMins: number }> = [
      ...dayActs.map((a) => ({ lat: a.lat, lng: a.lng, startMins: parseTimeLabelToMins(a.time) })),
      ...dayPlanned.map((p) => ({ lat: p.lat, lng: p.lng, startMins: p.startMins })),
    ].sort((a, b) => a.startMins - b.startMins);

    const routePoints: L.LatLngExpression[] = [];
    if (hotel) routePoints.push([hotel.lat, hotel.lng]);
    mergedRouteStops.forEach((s) => routePoints.push([s.lat, s.lng]));

    if (routePoints.length > 1) {
      L.polyline(routePoints, {
        color: segColor,
        weight: 3,
        opacity: 0.82,
        dashArray: '8, 7',
        lineCap: 'round',
      }).addTo(overlayGroup);
    }

    // Include non-excluded Area Guide spots in fitBounds so open days frame their exact neighborhood cleanly
    const guideItems = getDayGuide(activeDay).items;
    guideItems.forEach((item) => {
      if (!item.excludeFromBounds) {
        boundsPoints.push([item.lat, item.lng]);
      }
    });

    if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 14, { animate: true });
    } else if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [55, 55], maxZoom: 15, animate: true });
    }
  }, [activeDay, allJapanMode, plannedStops]);

  // Effect 2: Today's Area Guide category pins (live-synced with dayGuideCategory; NO fitBounds so filter never jumps!)
  useEffect(() => {
    const group = areaGuideGroupRef.current;
    if (!group) return;
    group.clearLayers();
    areaGuideMarkersRef.current = [];
    if (!showAreaPinsOnMap || allJapanMode) return;

    const items = getDayGuide(activeDay).items.filter(
      (i) => dayGuideCategory === 'all' || i.category === dayGuideCategory
    );

    const dayPlanned = plannedStops[activeDay] || [];
    items.forEach((item) => {
      const cat = GUIDE_CATEGORY_MAP[item.category];
      const pinIcon = item.pinIcon || cat.icon;
      const isDone = doneActivities[`guide_${item.id}`] === true;
      const isHi = hoveredGuideId === item.id || selectedGuideSpot?.id === item.id;
      const planIdx = dayPlanned.findIndex((p) => p.guideId === item.id);
      const plannedStep = planIdx >= 0 ? planIdx + 1 : undefined;
      const icon = L.divIcon({
        className: 'sketch-pin-icon',
        html: getCirclePinHtml(pinIcon, cat.color, isHi, isDone, plannedStep),
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -16],
      });
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}&travelmode=transit`;
      const srcPill =
        item.source === 'maddy'
          ? `<span style="font-family:sans-serif;font-size:9.5px;font-weight:700;color:#9f1239">📍 Maddy's Map</span>`
          : item.source === 'dinner_idea'
          ? `<span style="font-family:sans-serif;font-size:9.5px;font-weight:700;color:#5b21b6">⭐ Dinner Idea</span>`
          : '';
      const popupHtml = `
        <div style="font-family:Georgia,serif;max-width:255px;line-height:1.45;color:#2a1a0a">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:5px">
            <span style="background:${cat.color};color:#fff;font-family:sans-serif;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:10px">${pinIcon} ${escapeHtml(cat.shortLabel)}</span>
            ${item.cuisineStyle ? `<span style="font-family:sans-serif;font-size:9.5px;font-weight:800;color:${item.category === 'restaurants' ? '#8a2018' : '#5b21b6'};background:${item.category === 'restaurants' ? '#fdf0ee' : '#f3eeff'};border:1px solid ${item.category === 'restaurants' ? '#e8b8b0' : '#d5c6f8'};padding:1.5px 6px;border-radius:10px">${escapeHtml(item.cuisineStyle)}</span>` : ''}
            ${item.rainFriendly ? `<span style="font-family:sans-serif;font-size:9.5px;font-weight:800;color:#0369a1;background:#e0f2fe;border:1px solid #7dd3fc;padding:1.5px 6px;border-radius:10px">${item.rainFriendly === 'covered' ? '☔ Covered' : '☔ Rain-Friendly'}</span>` : ''}
            ${srcPill}
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:2px">${escapeHtml(item.title)}</div>
          <div style="font-size:10.5px;color:#6a5a48;font-family:sans-serif;margin-bottom:3px">${escapeHtml(item.neighborhood)} · ${escapeHtml(item.price)} · ${escapeHtml(item.resNote)}</div>
          <div style="font-size:10px;color:#3f362c;font-family:sans-serif;margin-bottom:4px">🕒 ${escapeHtml(item.openHours)}</div>
          ${item.timingTip ? `<div style="font-family:sans-serif;font-size:10px;font-weight:700;color:#92400e;background:#fef3c7;border:1px solid #fcd34d;border-radius:5px;padding:2px 6px;margin-bottom:4px;display:inline-block">⏰ ${escapeHtml(item.timingTip)}</div>` : ''}
          ${item.maddyNote ? `<div style="font-family:sans-serif;font-size:10px;font-weight:800;color:#78350f;background:#fde68a;border:1px solid #f59e0b;border-radius:5px;padding:2px 6px;margin-bottom:4px;display:inline-block">📝 "${escapeHtml(item.maddyNote)}"</div>` : ''}
          <div style="font-size:11px;color:#3f2e1f;margin-bottom:6px">${escapeHtml(item.desc)}</div>
          ${item.etiquette ? `<div style="font-family:sans-serif;font-size:10px;line-height:1.38;color:#2b3e5c;background:rgba(56,88,168,0.08);border-left:2.5px solid #4a628a;border-radius:0 5px 5px 0;padding:4px 7px;margin-bottom:6px"><strong>🙇</strong> ${escapeHtml(item.etiquette)}</div>` : ''}
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${cat.color};text-decoration:none;border-bottom:1px solid ${cat.color}55">🧭 Transit Directions ↗</a>
        </div>
      `;
      const marker = L.marker([item.lat, item.lng], { icon, title: item.title, zIndexOffset: isHi ? 600 : 140 }).addTo(group);
      marker.bindPopup(popupHtml, { maxWidth: 270, closeButton: true });
      areaGuideMarkersRef.current.push({ marker, item });
    });
  }, [activeDay, allJapanMode, showAreaPinsOnMap, dayGuideCategory, plannedStops]);

  // Optional All-City Saved Pins overlay (from All-Japan Field Guide modal)
  useEffect(() => {
    const savedGroup = savedPinsGroupRef.current;
    if (!savedGroup) return;
    savedGroup.clearLayers();
    savedMarkersRef.current = [];
    if (!showSavedPinsOnMap || allJapanMode) return;

    const spots = getSpotsForDay(activeDay);
    spots.forEach((spot) => {
      const cat = FIELD_GUIDE_CATEGORY_MAP[spot.category];
      const icon = L.divIcon({
        className: 'sketch-pin-icon',
        html: getCirclePinHtml(cat.icon, cat.color, focusedFieldSpot?.id === spot.id, false),
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -16],
      });
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=transit`;
      const popupHtml = `
        <div style="font-family:Georgia,serif;max-width:255px;line-height:1.45;color:#2a1a0a">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:5px">
            <span style="background:${cat.color};color:#fff;font-family:sans-serif;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:10px">${cat.icon} ${escapeHtml(cat.shortLabel)}</span>
            <span style="font-family:sans-serif;font-size:9.5px;font-weight:700;color:${spot.source === 'maddy' ? '#9f1239' : '#5b21b6'}">${spot.source === 'maddy' ? "📍 Maddy's Map" : '⭐ Kyoto Dinner Idea'}</span>
          </div>
          <div style="font-size:13px;font-weight:700;margin-bottom:2px">${escapeHtml(spot.name)}</div>
          ${spot.cuisineStyle ? `<div style="display:inline-block;font-family:sans-serif;font-size:9.5px;font-weight:800;color:#8a2018;background:#fdf0ee;border:1px solid #e8b8b0;border-radius:10px;padding:1.5px 6px;margin-bottom:4px">🍽️ ${escapeHtml(spot.cuisineStyle)}</div>` : ''}
          ${spot.rainFriendly ? `<div style="display:inline-block;font-family:sans-serif;font-size:9.5px;font-weight:800;color:#0369a1;background:#e0f2fe;border:1px solid #7dd3fc;border-radius:10px;padding:1.5px 6px;margin-bottom:4px;margin-left:3px">${spot.rainFriendly === 'covered' ? '☔ Covered' : '☔ Rain-Friendly'}</div>` : ''}
          <div style="font-size:10.5px;color:#6a5a48;font-family:sans-serif;margin-bottom:5px">${escapeHtml(spot.neighborhood)} · ${escapeHtml(spot.price)} · ${escapeHtml(spot.resNote)}</div>
          ${spot.maddyNote ? `<div style="font-family:sans-serif;font-size:10px;font-weight:700;color:#92400e;background:#fef3c7;border:1px solid #fcd34d;border-radius:5px;padding:3px 6px;margin-bottom:5px">📝 "${escapeHtml(spot.maddyNote)}"</div>` : ''}
          <div style="font-size:11px;color:#3f2e1f;margin-bottom:6px">${escapeHtml(spot.nearInfo)}</div>
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-family:sans-serif;font-size:11px;font-weight:700;color:${cat.color};text-decoration:none;border-bottom:1px solid ${cat.color}55">🧭 Transit Directions ↗</a>
        </div>
      `;
      const marker = L.marker([spot.lat, spot.lng], { icon, title: spot.name, zIndexOffset: 160 }).addTo(savedGroup);
      marker.bindPopup(popupHtml, { maxWidth: 270, closeButton: true });
      savedMarkersRef.current.push({ marker, spot });
    });
  }, [activeDay, allJapanMode, showSavedPinsOnMap]);

  // Effect 3: Hover & Done icon updates (ZERO fitBounds!)
  useEffect(() => {
    if (allJapanMode) return;
    markersRef.current.forEach(({ marker, actKey, type, color, seq }) => {
      const isDone = Boolean(actKey && actKey !== 'hotel' && doneActivities[actKey]);
      const isHovered = Boolean(hoveredActivityKey && actKey === hoveredActivityKey);
      marker.setIcon(
        L.divIcon({
          className: 'sketch-pin-icon',
          html: getPinIconHtml(type, color, seq, isDone, isHovered),
          iconSize: [30, 38],
          iconAnchor: [15, 36],
          popupAnchor: [0, -34],
        })
      );
      marker.setZIndexOffset(isHovered ? 620 : type === 'hotel' ? 300 : 350);
    });

    const dayPlanned = plannedStops[activeDay] || [];
    areaGuideMarkersRef.current.forEach(({ marker, item }) => {
      const cat = GUIDE_CATEGORY_MAP[item.category];
      const pinIcon = item.pinIcon || cat.icon;
      const isDone = doneActivities[`guide_${item.id}`] === true;
      const isHi = hoveredGuideId === item.id || selectedGuideSpot?.id === item.id;
      const planIdx = dayPlanned.findIndex((p) => p.guideId === item.id);
      const plannedStep = planIdx >= 0 ? planIdx + 1 : undefined;
      marker.setIcon(
        L.divIcon({
          className: 'sketch-pin-icon',
          html: getCirclePinHtml(pinIcon, cat.color, isHi, isDone, plannedStep),
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -16],
        })
      );
      marker.setZIndexOffset(isHi ? 620 : plannedStep ? 260 : 140);
    });
  }, [hoveredActivityKey, hoveredGuideId, selectedGuideSpot, doneActivities, allJapanMode, plannedStops, activeDay]);

  // Effect 4: Fly to selected anchor
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedActivity || allJapanMode) return;
    map.flyTo([selectedActivity.lat, selectedActivity.lng], 15, { duration: 0.9 });
    const match = markersRef.current.find((m) => m.actKey === selectedActivity.key);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 550);
    }
  }, [selectedActivity, allJapanMode]);

  // Effect 5: Fly to selected Area Guide spot
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedGuideSpot || allJapanMode) return;
    map.flyTo([selectedGuideSpot.lat, selectedGuideSpot.lng], 15, { duration: 0.9 });
    const match = areaGuideMarkersRef.current.find((m) => m.item.id === selectedGuideSpot.id);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 550);
    }
  }, [selectedGuideSpot, allJapanMode, showAreaPinsOnMap, dayGuideCategory, activeDay]);

  // Fly to focused spot from All-Japan Field Guide modal
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedFieldSpot || allJapanMode) return;
    savedMarkersRef.current.forEach(({ marker, spot }) => {
      const cat = FIELD_GUIDE_CATEGORY_MAP[spot.category];
      const hi = spot.id === focusedFieldSpot.id;
      marker.setIcon(
        L.divIcon({
          className: 'sketch-pin-icon',
          html: getCirclePinHtml(cat.icon, cat.color, hi, false),
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -16],
        })
      );
      marker.setZIndexOffset(hi ? 650 : 160);
    });
    map.flyTo([focusedFieldSpot.lat, focusedFieldSpot.lng], 15, { duration: 0.9 });
    const match = savedMarkersRef.current.find((m) => m.spot.id === focusedFieldSpot.id);
    if (match) {
      setTimeout(() => match.marker.openPopup(), 600);
    }
  }, [focusedFieldSpot, allJapanMode, showSavedPinsOnMap, activeDay]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || storyDay === null) return;
    const acts = activities[storyDay] || [];
    const fallback = getDayGuide(storyDay).items;
    const item = acts.length > 0 ? acts[storyStep] : fallback[storyStep];
    if (item && item.lat && item.lng) {
      setAllJapanMode(false);
      map.flyTo([item.lat, item.lng], 15, { duration: 1.0 });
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
    const guideFallback = getDayGuide(activeDay).items.filter((i) => !i.excludeFromBounds);
    const pts = dayActs.length > 0
      ? dayActs.map((a) => ({ lat: a.lat, lng: a.lng }))
      : guideFallback.slice(0, 6).map((g) => ({ lat: g.lat, lng: g.lng }));
    if (!pts.length) return;
    const origin = hotelAnchors[activeDay]
      ? `${hotelAnchors[activeDay]!.lat},${hotelAnchors[activeDay]!.lng}`
      : `${pts[0].lat},${pts[0].lng}`;
    const dest = `${pts[pts.length - 1].lat},${pts[pts.length - 1].lng}`;
    const waypoints = pts.slice(0, -1).map((a) => `${a.lat},${a.lng}`).join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}${waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ''}&travelmode=transit`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const anchorCount = (activities[activeDay] || []).length;
  const plannedCount = (plannedStops[activeDay] || []).length;
  const visibleGuideCount = showAreaPinsOnMap
    ? getDayGuide(activeDay).items.filter((i) => dayGuideCategory === 'all' || i.category === dayGuideCategory).length
    : 0;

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
      {!allJapanMode && (
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            zIndex: 400,
            pointerEvents: 'none',
            background: 'rgba(250, 246, 238, 0.94)',
            border: '1px solid #d8cbb8',
            borderRadius: '999px',
            padding: '5px 11px',
            fontSize: '11px',
            fontFamily: 'sans-serif',
            fontWeight: 700,
            color: '#2a1a0a',
            boxShadow: '0 3px 10px rgba(30,18,8,0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span><strong style={{ color: '#7a3018' }}>H</strong> Hotel</span>
          <span style={{ opacity: 0.35 }}>·</span>
          <span>● {anchorCount} Locked</span>
          {plannedCount > 0 && (
            <>
              <span style={{ opacity: 0.35 }}>·</span>
              <span style={{ color: '#6d28d9' }}>✨ {plannedCount} Planned</span>
            </>
          )}
          <span style={{ opacity: 0.35 }}>·</span>
          <span style={{ color: '#5b21b6' }}>📍 {visibleGuideCount} Area</span>
        </div>
      )}
      <div
        className="map-controls-overlay"
        style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 400, display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'flex-end' }}
      >
        <button
          onClick={toggleAreaPinsOnMap}
          className={`map-control-btn ${showAreaPinsOnMap ? 'active' : ''}`}
          style={showAreaPinsOnMap ? { background: '#2a1810', color: '#fff', borderColor: '#2a1810' } : undefined}
          title="Toggle Today's Area Guide category pins"
        >
          📍 Area Pins
        </button>
        <button
          onClick={toggleSavedPinsOnMap}
          className={`map-control-btn ${showSavedPinsOnMap ? 'active' : ''}`}
          style={showSavedPinsOnMap ? { background: '#6d28d9', color: '#fff', borderColor: '#6d28d9' } : undefined}
          title="Toggle all saved city-wide Field Guide pins"
        >
          All City Pins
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

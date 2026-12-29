import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/ui';
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_MAP, getDayGuide, type GuideItem } from '@/data/dayGuide';
import { getPrimaryCityForDay } from '@/data/fieldGuide';
import { getTaxiCardInfo, type JpAddressInfo } from '@/data/jpAddresses';
import { haversineKm } from '@/utils/dayPlanner';

const RES_STYLE: Record<GuideItem['resNote'], { color: string; bg: string; border: string; label: string }> = {
  'Walk-in':       { color: '#2b6a38', bg: '#eaf6ec', border: '#a8d5b2', label: '🚶 Walk-in' },
  'Res. Rec.':     { color: '#965c08', bg: '#fff8e8', border: '#e8cd96', label: '📌 Res. Rec.' },
  'Res. Required': { color: '#b5281c', bg: '#fff0ed', border: '#efb6ac', label: '📋 Res. Req.' },
};

export const DayAreaGuide: React.FC<{ onOpenTaxi: (info: JpAddressInfo) => void }> = ({ onOpenTaxi }) => {
  const {
    activeDay,
    dayGuideCategory,
    setDayGuideCategory,
    hoverGuideItem,
    hoveredGuideId,
    selectedGuideSpot,
    selectGuideItem,
    doneActivities,
    toggleDone,
    openFieldGuide,
    toggleEtiquette,
    plannedStops,
    togglePlannedStop,
    rainMode,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [walkInOnly, setWalkInOnly] = useState(false);
  const [rainOnly, setRainOnly] = useState(rainMode);
  const [nearMeActive, setNearMeActive] = useState(false);
  const [userGps, setUserGps] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRainOnly(rainMode);
  }, [rainMode]);

  useEffect(() => {
    setExpandedCats({});
  }, [activeDay]);

  const guide = getDayGuide(activeDay);
  const dayPlanned = plannedStops[activeDay] || [];
  const plannedIds = new Set(dayPlanned.map((s) => s.guideId));

  const handleToggleNearMe = () => {
    if (nearMeActive) {
      setNearMeActive(false);
      return;
    }
    if (userGps) {
      setNearMeActive(true);
      return;
    }
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        setUserGps({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setNearMeActive(true);
      },
      () => setGpsLoading(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const q = searchQuery.trim().toLowerCase();
  const matchesFilters = (item: GuideItem) => {
    if (walkInOnly && item.resNote !== 'Walk-in') return false;
    if (rainOnly && !item.rainFriendly) return false;
    if (!q) return true;
    return [item.title, item.neighborhood, item.cuisineStyle || '', item.desc, item.etiquette || '']
      .some((f) => f.toLowerCase().includes(q));
  };

  const filteredItems = guide.items.filter(matchesFilters);
  const sortItems = (list: GuideItem[]) => {
    if (!nearMeActive || !userGps) return list;
    return [...list].sort(
      (a, b) =>
        haversineKm(userGps.lat, userGps.lng, a.lat, a.lng) -
        haversineKm(userGps.lat, userGps.lng, b.lat, b.lng)
    );
  };

  const availableCats = GUIDE_CATEGORIES.filter((cat) =>
    guide.items.some((item) => item.category === cat.id)
  );
  const visibleCats = availableCats.filter(
    (cat) => dayGuideCategory === 'all' || cat.id === dayGuideCategory
  );
  const isFiltering = dayGuideCategory !== 'all' || q.length > 0 || walkInOnly || rainOnly;
  const nonEmptyVisibleCats = visibleCats.filter((cat) =>
    filteredItems.some((i) => i.category === cat.id)
  );
  const allExpanded =
    nonEmptyVisibleCats.length > 0 && nonEmptyVisibleCats.every((c) => !!expandedCats[c.id]);
  const toggleCat = (catId: string) =>
    setExpandedCats((prev) => ({ ...prev, [catId]: !prev[catId] }));
  const toggleAllCats = () => {
    if (allExpanded) {
      setExpandedCats({});
    } else {
      const next: Record<string, boolean> = {};
      nonEmptyVisibleCats.forEach((c) => {
        next[c.id] = true;
      });
      setExpandedCats(next);
    }
  };

  const formatDist = (km: number) => {
    if (km < 1) {
      const m = Math.round((km * 1000) / 10) * 10;
      const wMins = Math.max(1, Math.round((km / 4.5) * 60) + 1);
      return `${m}m · ${wMins}m walk`;
    }
    return `${km.toFixed(1)} km`;
  };

  const renderCard = (item: GuideItem) => {
    const cat = GUIDE_CATEGORY_MAP[item.category];
    const icon = item.pinIcon || cat.icon;
    const res = RES_STYLE[item.resNote];
    const doneKey = `guide_${item.id}`;
    const isDone = doneActivities[doneKey] === true;
    const isHovered = hoveredGuideId === item.id;
    const isSelected = selectedGuideSpot?.id === item.id;
    const isPlanned = plannedIds.has(item.id);
    const distKm = nearMeActive && userGps ? haversineKm(userGps.lat, userGps.lng, item.lat, item.lng) : null;
    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}&travelmode=transit`;

    return (
      <div
        key={item.id}
        onMouseEnter={() => hoverGuideItem(item.id)}
        onMouseLeave={() => hoverGuideItem(null)}
        onClick={() => {
          selectGuideItem(item.id, item.lat, item.lng);
          if (window.innerWidth <= 900) {
            setTimeout(() => {
              document.querySelector('.map-pane-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 150);
          }
        }}
        style={{
          position: 'relative',
          background: isPlanned ? 'rgba(109,40,217,0.04)' : isSelected ? `${cat.color}10` : 'rgba(255,255,255,0.86)',
          borderRadius: '10px',
          borderTop: `1.5px solid ${isPlanned ? '#7c3aed' : isSelected || isHovered ? cat.color : `${cat.color}28`}`,
          borderRight: `1.5px solid ${isPlanned ? '#7c3aed' : isSelected || isHovered ? cat.color : `${cat.color}28`}`,
          borderBottom: `1.5px solid ${isPlanned ? '#7c3aed' : isSelected || isHovered ? cat.color : `${cat.color}28`}`,
          borderLeft: `4px solid ${isPlanned ? '#7c3aed' : cat.color}`,
          padding: '11px 13px',
          cursor: 'pointer',
          opacity: isDone ? 0.72 : 1,
          boxShadow: isHovered ? `0 4px 12px ${cat.color}24` : '0 1px 3px rgba(30,18,8,0.05)',
          transition: 'all 0.15s ease',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        {isDone && (
          <div
            aria-label="Visited stamp"
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              border: '2px solid #b82820',
              color: '#b82820',
              fontFamily: 'serif',
              fontWeight: 900,
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: 'rotate(-12deg)',
              background: 'rgba(184,40,32,0.06)',
              pointerEvents: 'none',
            }}
          >
            済
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', paddingRight: isDone ? '28px' : 0 }}>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e1208', lineHeight: 1.3, textDecoration: isDone ? 'line-through' : 'none' }}>
            <span style={{ marginRight: '5px' }}>{icon}</span>
            {item.title}
          </div>
          {item.source === 'maddy' && (
            <span
              style={{
                flexShrink: 0,
                fontFamily: 'sans-serif',
                fontSize: '9.5px',
                fontWeight: 800,
                color: '#9f1239',
                background: '#fff1f2',
                border: '1px solid #fecdd3',
                padding: '2px 6px',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
              }}
            >
              📍 Maddy&apos;s Map
            </span>
          )}
          {item.source === 'dinner_idea' && (
            <span
              style={{
                flexShrink: 0,
                fontFamily: 'sans-serif',
                fontSize: '9.5px',
                fontWeight: 800,
                color: '#5b21b6',
                background: '#f5f3ff',
                border: '1px solid #ddd6fe',
                padding: '2px 6px',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
              }}
            >
              ⭐ Dinner Idea
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center', fontFamily: 'sans-serif', fontSize: '10px' }}>
          {distKm !== null && (
            <span style={{ fontWeight: 800, color: '#1d4ed8', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '2px 7px', borderRadius: '999px' }}>
              📍 {formatDist(distKm)}
            </span>
          )}
          {item.cuisineStyle && (
            <span
              style={{
                fontWeight: 800,
                color: item.category === 'restaurants' ? '#8a2018' : '#5b21b6',
                background: item.category === 'restaurants' ? '#fdf0ee' : '#f3eeff',
                border: `1px solid ${item.category === 'restaurants' ? '#e8b8b0' : '#d5c6f8'}`,
                padding: '2px 7px',
                borderRadius: '999px',
              }}
            >
              {item.category === 'restaurants' ? '🍽️' : item.category === 'cafes_bars' ? '🎵' : '🏛️'} {item.cuisineStyle}
            </span>
          )}
          <span style={{ fontWeight: 700, color: '#5a4a38', background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: '999px' }}>
            {item.neighborhood}
          </span>
          <span style={{ fontWeight: 700, color: '#3f362c', background: 'rgba(58,42,26,0.06)', border: '1px solid rgba(58,42,26,0.12)', padding: '2px 7px', borderRadius: '999px' }}>
            🕒 {item.openHours}
          </span>
          <span style={{ fontWeight: 700, color: '#3a6838', background: '#f2f7f0', border: '1px solid #cce2c4', padding: '2px 7px', borderRadius: '999px' }}>
            {item.price}
          </span>
          <span style={{ fontWeight: 700, color: res.color, background: res.bg, border: `1px solid ${res.border}`, padding: '2px 7px', borderRadius: '999px' }}>
            {res.label}
          </span>
          {item.rainFriendly && (
            <span style={{ fontWeight: 800, color: '#0369a1', background: '#e0f2fe', border: '1px solid #7dd3fc', padding: '2px 7px', borderRadius: '999px' }}>
              {item.rainFriendly === 'covered' ? '☔ Covered' : '☔ Rain-Friendly'}
            </span>
          )}
          {item.timingTip && (
            <span style={{ fontWeight: 700, color: '#92400e', background: '#fef3c7', border: '1px solid #fcd34d', padding: '2px 7px', borderRadius: '999px' }}>
              ⏰ {item.timingTip}
            </span>
          )}
          {item.maddyNote && (
            <span style={{ fontWeight: 800, color: '#78350f', background: '#fde68a', border: '1px solid #f59e0b', padding: '2px 7px', borderRadius: '999px' }}>
              📝 &ldquo;{item.maddyNote}&rdquo;
            </span>
          )}
        </div>

        <p style={{ margin: 0, fontSize: '12px', color: '#4a3a2a', lineHeight: 1.45 }}>
          {item.desc}
        </p>

        {item.etiquette && (
          <div
            style={{
              fontSize: '11px',
              lineHeight: 1.4,
              color: '#2b3e5c',
              background: 'rgba(56, 88, 168, 0.065)',
              borderLeft: '3px solid #4a628a',
              borderRadius: '0 6px 6px 0',
              padding: '5px 8px',
              fontFamily: 'sans-serif',
            }}
          >
            <strong style={{ color: '#1e3252' }}>🙇 Etiquette:</strong> {item.etiquette}
          </div>
        )}

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '5px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePlannedStop(activeDay, item);
            }}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: `1.5px solid ${isPlanned ? '#15803d' : '#6d28d9'}`,
              background: isPlanned ? '#15803d' : '#6d28d9',
              color: '#fff',
              fontSize: '10.5px',
              fontWeight: 800,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
            }}
          >
            {isPlanned ? '✓ In Plan' : '+ Add to Plan'}
          </button>
          <a
            href={gmapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              padding: '3.5px 9px',
              borderRadius: '6px',
              border: '1px solid #d0c8b8',
              background: '#faf6ee',
              color: '#3a2a1a',
              fontSize: '10.5px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              textDecoration: 'none',
            }}
          >
            🧭 Directions ↗
          </a>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenTaxi(getTaxiCardInfo(item.title, item.lat, item.lng));
            }}
            style={{
              padding: '3.5px 9px',
              borderRadius: '6px',
              border: '1px solid #2a1810',
              background: '#2a1810',
              color: '#f8f4ec',
              fontSize: '10.5px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
            }}
          >
            🚕 Taxi Card
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleDone(doneKey);
            }}
            style={{
              marginLeft: 'auto',
              padding: '3.5px 9px',
              borderRadius: '6px',
              border: `1px solid ${isDone ? '#b82820' : '#d0c8b8'}`,
              background: isDone ? 'rgba(184,40,32,0.08)' : 'transparent',
              color: isDone ? '#b82820' : '#6a5a48',
              fontSize: '10.5px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
            }}
          >
            {isDone ? '印 Done (済)' : '◯ Done'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        paddingTop: '6px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
              📍 Today&apos;s Area Guide — {guide.zoneName}
            </h3>
            <span style={{ fontSize: '10.5px', fontWeight: 700, fontFamily: 'sans-serif', color: '#6a5a48', background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: '999px' }}>
              {guide.items.length} spots · tap + Add to Plan
            </span>
          </div>
          {guide.zoneVibe && (
            <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#6a5a48', fontStyle: 'italic' }}>
              {guide.zoneVibe}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={toggleEtiquette}
            style={{
              padding: '5px 11px',
              borderRadius: '999px',
              border: '1.5px solid #4a628a',
              background: 'rgba(56, 88, 168, 0.08)',
              color: '#2b3e5c',
              fontSize: '11px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            🙇 Etiquette Guide
          </button>
          <button
            onClick={() => openFieldGuide(getPrimaryCityForDay(activeDay), 'all')}
            style={{
              padding: '5px 11px',
              borderRadius: '999px',
              border: '1.5px solid #6d28d9',
              background: 'rgba(109,40,217,0.08)',
              color: '#5b21b6',
              fontSize: '11px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            🧭 All-Japan Guide
          </button>
        </div>
      </div>

      {/* Category Filter Pills (synced live with Leaflet map!) */}
      <div className="guide-pills-scroll">
        <button
          onClick={() => setDayGuideCategory('all')}
          style={{
            padding: '4.5px 11px',
            borderRadius: '999px',
            border: `1.5px solid ${dayGuideCategory === 'all' ? '#2a1810' : '#d0c8b8'}`,
            background: dayGuideCategory === 'all' ? '#2a1810' : 'rgba(255,255,255,0.8)',
            color: dayGuideCategory === 'all' ? '#f8f4ec' : '#4a3a2a',
            fontSize: '11.5px',
            fontWeight: 700,
            fontFamily: 'sans-serif',
            cursor: 'pointer',
          }}
        >
          All ({guide.items.length})
        </button>
        {availableCats.map((cat) => {
          const cnt = guide.items.filter((i) => i.category === cat.id).length;
          const active = dayGuideCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setDayGuideCategory(active ? 'all' : cat.id)}
              style={{
                padding: '4.5px 11px',
                borderRadius: '999px',
                border: `1.5px solid ${active ? cat.color : `${cat.color}40`}`,
                background: active ? cat.color : 'rgba(255,255,255,0.88)',
                color: active ? '#fff' : cat.color,
                fontSize: '11.5px',
                fontWeight: 700,
                fontFamily: 'sans-serif',
                cursor: 'pointer',
              }}
            >
              {cat.icon} {cat.shortLabel} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Quick Search, Walk-In & GPS Near Me Utility Bar */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 180px', minWidth: '160px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ramen, sushi, vinyl, WW2, manga..."
            style={{
              width: '100%',
              padding: '6px 26px 6px 10px',
              borderRadius: '999px',
              border: '1.5px solid #d0c8b8',
              background: 'rgba(255,255,255,0.9)',
              fontSize: '11.5px',
              color: '#1e1208',
              fontFamily: 'sans-serif',
              outline: 'none',
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                color: '#7a6a5a',
                fontWeight: 800,
                cursor: 'pointer',
                fontSize: '11px',
              }}
            >
              ✕
            </button>
          )}
        </div>
        <button
          onClick={() => setWalkInOnly((v) => !v)}
          style={{
            padding: '5.5px 11px',
            borderRadius: '999px',
            border: `1.5px solid ${walkInOnly ? '#2b6a38' : '#a8d5b2'}`,
            background: walkInOnly ? '#2b6a38' : '#eaf6ec',
            color: walkInOnly ? '#fff' : '#2b6a38',
            fontSize: '11px',
            fontWeight: 700,
            fontFamily: 'sans-serif',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          🚶 Walk-in Only
        </button>
        <button
          onClick={() => setRainOnly((v) => !v)}
          style={{
            padding: '5.5px 11px',
            borderRadius: '999px',
            border: `1.5px solid ${rainOnly ? '#0369a1' : '#7dd3fc'}`,
            background: rainOnly ? '#0369a1' : '#e0f2fe',
            color: rainOnly ? '#fff' : '#0369a1',
            fontSize: '11px',
            fontWeight: 700,
            fontFamily: 'sans-serif',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          ☔ Rain-Friendly
        </button>
        <button
          onClick={handleToggleNearMe}
          style={{
            padding: '5.5px 11px',
            borderRadius: '999px',
            border: `1.5px solid ${nearMeActive ? '#1d4ed8' : '#bfdbfe'}`,
            background: nearMeActive ? '#1d4ed8' : '#eff6ff',
            color: nearMeActive ? '#fff' : '#1d4ed8',
            fontSize: '11px',
            fontWeight: 700,
            fontFamily: 'sans-serif',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {gpsLoading ? 'Locating…' : nearMeActive ? '📍 Near Me ✓' : '📍 Near Me'}
        </button>
        {dayGuideCategory === 'all' && !isFiltering && nonEmptyVisibleCats.length > 1 && !(nearMeActive && userGps) && (
          <button
            onClick={toggleAllCats}
            style={{
              padding: '5.5px 11px',
              borderRadius: '999px',
              border: '1.5px solid #d0c8b8',
              background: 'rgba(255,255,255,0.85)',
              color: '#4a3a2a',
              fontSize: '11px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {allExpanded ? '▴ Collapse All' : '▾ Expand All'}
          </button>
        )}
      </div>

      {/* Grouped Category Sections */}
      {filteredItems.length === 0 ? (
        <div style={{ padding: '18px', borderRadius: '10px', background: 'rgba(255,255,255,0.7)', border: '1px dashed #d0c8b8', textAlign: 'center', fontSize: '12.5px', color: '#6a5a48', fontFamily: 'sans-serif' }}>
          No matching spots for this filter — try clearing your search or turning off Walk-in Only.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {nearMeActive && userGps && dayGuideCategory === 'all' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, fontFamily: 'sans-serif', color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                📍 Sorted Closest to Your GPS ({filteredItems.length})
              </div>
              {sortItems(filteredItems).map(renderCard)}
            </div>
          ) : (
            visibleCats.map((cat) => {
              const items = sortItems(filteredItems.filter((i) => i.category === cat.id));
              if (items.length === 0) return null;
              const isOpen = isFiltering || !!expandedCats[cat.id];
              const inPlanCount = items.filter((i) => plannedIds.has(i.id)).length;
              return (
                <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {dayGuideCategory === 'all' && (
                    <button
                      type="button"
                      onClick={() => !isFiltering && toggleCat(cat.id)}
                      aria-expanded={isOpen}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: isOpen ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.72)',
                        border: `1.5px solid ${isOpen ? `${cat.color}55` : '#dfd4be'}`,
                        borderLeft: `4px solid ${cat.color}`,
                        cursor: isFiltering ? 'default' : 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14px', lineHeight: 1 }}>{cat.icon}</span>
                        <span style={{ fontSize: '11.5px', fontWeight: 800, fontFamily: 'sans-serif', letterSpacing: '0.5px', textTransform: 'uppercase', color: cat.color }}>
                          {cat.label} ({items.length})
                        </span>
                        {inPlanCount > 0 && (
                          <span style={{ fontSize: '10px', fontWeight: 800, fontFamily: 'sans-serif', color: '#5b21b6', background: '#f5f3ff', border: '1px solid #ddd6fe', padding: '1.5px 7px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                            ✓ {inPlanCount} in plan
                          </span>
                        )}
                      </span>
                      {!isFiltering && (
                        <span style={{ fontSize: '13px', fontWeight: 800, color: cat.color, flexShrink: 0 }}>
                          {isOpen ? '▾' : '▸'}
                        </span>
                      )}
                    </button>
                  )}
                  {isOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {items.map(renderCard)}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
};

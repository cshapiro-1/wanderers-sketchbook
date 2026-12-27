import React from 'react';
import { useStore } from '@/store/ui';
import {
  FIELD_GUIDE_CATEGORIES,
  FIELD_GUIDE_CATEGORY_MAP,
  FIELD_GUIDE_CITIES,
  FIELD_GUIDE_SPOTS,
  getCitiesForDay,
  getPrimaryCityForDay,
  getSpotsForDay,
  type FieldGuideCity,
  type FieldGuideSpot,
} from '@/data/fieldGuide';
import type { GuideCategory, GuideItem } from '@/data/dayGuide';

const FG_TO_GUIDE_CAT: Record<FieldGuideSpot['category'], GuideCategory> = {
  vinyl: 'cafes_bars',
  coffee: 'cafes_bars',
  eats: 'restaurants',
  markets: 'shopping',
  detours: 'gardens',
  kyoto_dinners: 'restaurants',
};

const CITY_DEFAULT_DAY: Record<FieldGuideCity, number> = {
  osaka: 4,
  kyoto: 6,
  nara: 7,
  hakone: 10,
  tokyo: 12,
};

const CITY_LABEL: Record<FieldGuideCity, string> = {
  osaka: 'Osaka',
  kyoto: 'Kyoto',
  nara: 'Nara',
  hakone: 'Hakone',
  tokyo: 'Tokyo',
};

const RES_STYLE: Record<FieldGuideSpot['resNote'], { color: string; bg: string; border: string }> = {
  'Walk-in': { color: '#2b6a38', bg: '#eaf6ec', border: '#a8d5b2' },
  'Res. Rec.': { color: '#965c08', bg: '#fff8e8', border: '#e8cd96' },
  'Res. Required': { color: '#b5281c', bg: '#fff0ed', border: '#efb6ac' },
};

export const FieldGuideModal: React.FC = () => {
  const {
    activeDay,
    setActiveDay,
    fieldGuideCity,
    fieldGuideCategory,
    setFieldGuideCity,
    setFieldGuideCategory,
    closeFieldGuide,
    focusFieldSpot,
    plannedStops,
    togglePlannedStop,
  } = useStore();

  const [rainOnly, setRainOnly] = React.useState(false);

  const cityFiltered = FIELD_GUIDE_SPOTS.filter(
    (s) => (fieldGuideCity === 'all' || s.city === fieldGuideCity) && (!rainOnly || Boolean(s.rainFriendly))
  );

  const visibleCategories = FIELD_GUIDE_CATEGORIES.filter((cat) => {
    if (fieldGuideCategory !== 'all' && cat.id !== fieldGuideCategory) return false;
    return cityFiltered.some((s) => s.category === cat.id);
  });

  const handleViewOnMap = (spot: FieldGuideSpot) => {
    const dayCities = getCitiesForDay(activeDay);
    if (!dayCities.includes(spot.city)) {
      setActiveDay(CITY_DEFAULT_DAY[spot.city]);
    }
    focusFieldSpot({ id: spot.id, lat: spot.lat, lng: spot.lng });
    closeFieldGuide();
    if (window.innerWidth <= 900) {
      setTimeout(() => {
        document.querySelector('.map-pane-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  const pillBtn = (active: boolean, activeColor = '#3a2a1a'): React.CSSProperties => ({
    padding: '5px 12px',
    borderRadius: '20px',
    border: `1.5px solid ${active ? activeColor : '#d0c8b8'}`,
    background: active ? activeColor : 'rgba(255,255,255,0.78)',
    color: active ? '#f8f4ec' : '#5a4a38',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    whiteSpace: 'nowrap',
  });

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">🧭 On-the-Fly Field Guide</h2>
          <p className="docs-page-sub">
            Maddy&apos;s saved spots &amp; spontaneous backups — grouped by vibe so you can just pick what feels right in the moment.
          </p>
        </div>
        <button className="docs-close-btn" onClick={closeFieldGuide}>✕ Close</button>
      </div>

      {/* City filter row */}
      <div
        style={{
          display: 'flex',
          gap: '7px',
          padding: '10px 20px',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: 'rgba(248,244,236,0.85)',
        }}
      >
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#7a6a5a', textTransform: 'uppercase', letterSpacing: '0.6px', marginRight: '2px' }}>
          City:
        </span>
        <button onClick={() => setFieldGuideCity('all')} style={pillBtn(fieldGuideCity === 'all', '#2a1810')}>
          All Japan ({FIELD_GUIDE_SPOTS.length})
        </button>
        {FIELD_GUIDE_CITIES.map((c) => {
          const cnt = FIELD_GUIDE_SPOTS.filter((s) => s.city === c.id).length;
          return (
            <button
              key={c.id}
              onClick={() => setFieldGuideCity(c.id)}
              style={pillBtn(fieldGuideCity === c.id, '#6d28d9')}
            >
              {c.label} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Category filter row */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          padding: '10px 20px',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.45)',
        }}
      >
        <button
          onClick={() => setFieldGuideCategory('all')}
          style={pillBtn(fieldGuideCategory === 'all', '#3a2a1a')}
        >
          All ({cityFiltered.length})
        </button>
        {FIELD_GUIDE_CATEGORIES.map((cat) => {
          const cnt = cityFiltered.filter((s) => s.category === cat.id).length;
          if (cnt === 0) return null;
          return (
            <button
              key={cat.id}
              onClick={() => setFieldGuideCategory(cat.id)}
              style={pillBtn(fieldGuideCategory === cat.id, cat.color)}
            >
              {cat.icon} {cat.shortLabel} ({cnt})
            </button>
          );
        })}
        <button
          onClick={() => setRainOnly((v) => !v)}
          style={{ ...pillBtn(rainOnly, '#0369a1'), marginLeft: 'auto' }}
        >
          ☔ Rain-Friendly
        </button>
      </div>

      {/* Grouped Spot Cards */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {visibleCategories.map((cat) => {
          const spots = cityFiltered.filter((s) => s.category === cat.id);
          return (
            <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: `2px solid ${cat.color}30`, paddingBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '18px' }}>{cat.icon}</span>
                  <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: cat.color, fontFamily: 'Georgia, serif' }}>
                    {cat.label}
                  </h3>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#8a7a68', fontFamily: 'sans-serif' }}>
                    ({spots.length} option{spots.length === 1 ? '' : 's'})
                  </span>
                </div>
                <span style={{ fontSize: '12px', color: '#6a5a48', fontStyle: 'italic' }}>{cat.tagline}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '12px' }}>
                {spots.map((spot) => {
                  const resSt = RES_STYLE[spot.resNote];
                  const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=transit`;
                  return (
                    <div
                      key={spot.id}
                      style={{
                        background: 'rgba(255,255,255,0.88)',
                        borderRadius: '10px',
                        border: `1.5px solid ${cat.color}2a`,
                        borderLeft: `4px solid ${cat.color}`,
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '8px',
                        boxShadow: '0 1px 4px rgba(30,18,8,0.06)',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e1208', lineHeight: 1.3 }}>
                            {cat.icon} {spot.name}
                          </div>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 700,
                              color: spot.source === 'maddy' ? '#9f1239' : '#5b21b6',
                              background: spot.source === 'maddy' ? '#fff1f2' : '#f5f3ff',
                              border: `1px solid ${spot.source === 'maddy' ? '#fecdd3' : '#ddd6fe'}`,
                              padding: '2px 7px',
                              borderRadius: '999px',
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                              fontFamily: 'sans-serif',
                            }}
                          >
                            {spot.source === 'maddy' ? "📍 Maddy's Map" : '⭐ Kyoto Dinner Idea'}
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '6px', fontFamily: 'sans-serif', fontSize: '10.5px' }}>
                          {spot.cuisineStyle && (
                            <span style={{ fontWeight: 800, color: spot.category === 'vinyl' || spot.category === 'coffee' ? '#5b21b6' : '#8a2018', background: spot.category === 'vinyl' || spot.category === 'coffee' ? '#f3eeff' : '#fdf0ee', border: `1px solid ${spot.category === 'vinyl' || spot.category === 'coffee' ? '#d5c6f8' : '#e8b8b0'}`, padding: '2px 7px', borderRadius: '999px' }}>
                              {spot.category === 'vinyl' || spot.category === 'coffee' ? '🎵' : '🍽️'} {spot.cuisineStyle}
                            </span>
                          )}
                          <span style={{ fontWeight: 700, color: '#4a3a2a', background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: '999px' }}>
                            {CITY_LABEL[spot.city]} · {spot.neighborhood}
                          </span>
                          <span style={{ fontWeight: 700, color: '#3a6838', background: '#f2f7f0', border: '1px solid #cce2c4', padding: '2px 7px', borderRadius: '999px' }}>
                            {spot.price}
                          </span>
                          <span style={{ fontWeight: 700, color: resSt.color, background: resSt.bg, border: `1px solid ${resSt.border}`, padding: '2px 7px', borderRadius: '999px' }}>
                            {spot.resNote}
                          </span>
                          {spot.rainFriendly && (
                            <span style={{ fontWeight: 800, color: '#0369a1', background: '#e0f2fe', border: '1px solid #7dd3fc', padding: '2px 7px', borderRadius: '999px' }}>
                              {spot.rainFriendly === 'covered' ? '☔ Covered' : '☔ Rain-Friendly'}
                            </span>
                          )}
                        </div>

                        {spot.maddyNote && (
                          <div
                            style={{
                              display: 'inline-block',
                              marginBottom: '6px',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: '#fef3c7',
                              border: '1px solid #fcd34d',
                              color: '#92400e',
                              fontSize: '11px',
                              fontWeight: 700,
                              fontFamily: 'sans-serif',
                            }}
                          >
                            📝 Maddy&apos;s Note: &ldquo;{spot.maddyNote}&rdquo;
                          </div>
                        )}

                        <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#3a2a1a', lineHeight: 1.45 }}>
                          {spot.desc}
                        </p>
                        {spot.etiquette && (
                          <div
                            style={{
                              margin: '5px 0 6px',
                              fontSize: '11px',
                              lineHeight: 1.38,
                              color: '#2b3e5c',
                              background: 'rgba(56, 88, 168, 0.065)',
                              borderLeft: '3px solid #4a628a',
                              borderRadius: '0 6px 6px 0',
                              padding: '4px 8px',
                              fontFamily: 'sans-serif',
                            }}
                          >
                            <strong style={{ color: '#1e3252' }}>🙇 Etiquette:</strong> {spot.etiquette}
                          </div>
                        )}
                        <div style={{ fontSize: '11px', color: cat.color, fontWeight: 600, fontFamily: 'sans-serif' }}>
                          ↳ {spot.nearInfo}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap', paddingTop: '7px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                        {(() => {
                          const targetDay = getCitiesForDay(activeDay).includes(spot.city) ? activeDay : CITY_DEFAULT_DAY[spot.city];
                          const isPlanned = (plannedStops[targetDay] || []).some((p) => p.guideId === spot.id);
                          const asGuideItem: GuideItem = {
                            id: spot.id,
                            title: spot.name,
                            category: FG_TO_GUIDE_CAT[spot.category],
                            neighborhood: spot.neighborhood,
                            lat: spot.lat,
                            lng: spot.lng,
                            openHours: 'Check locally',
                            price: spot.price,
                            resNote: spot.resNote,
                            source: spot.source === 'maddy' ? 'maddy' : 'dinner_idea',
                            cuisineStyle: spot.cuisineStyle,
                            etiquette: spot.etiquette,
                            maddyNote: spot.maddyNote,
                            rainFriendly: spot.rainFriendly,
                            desc: spot.desc,
                          };
                          return (
                            <button
                              onClick={() => togglePlannedStop(targetDay, asGuideItem)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '7px',
                                border: `1.5px solid ${isPlanned ? '#15803d' : '#6d28d9'}`,
                                background: isPlanned ? '#15803d' : '#6d28d9',
                                color: '#fff',
                                fontSize: '11px',
                                fontWeight: 800,
                                cursor: 'pointer',
                                fontFamily: 'sans-serif',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {isPlanned ? `✓ D${targetDay}` : `+ Plan (D${targetDay})`}
                            </button>
                          );
                        })()}
                        <button
                          onClick={() => handleViewOnMap(spot)}
                          style={{
                            flex: 1,
                            padding: '5px 10px',
                            borderRadius: '7px',
                            border: `1.5px solid ${cat.color}`,
                            background: `${cat.color}12`,
                            color: cat.color,
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'sans-serif',
                          }}
                        >
                          🗺️ View on Map
                        </button>
                        <a
                          href={gmapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            padding: '5px 10px',
                            borderRadius: '7px',
                            border: '1px solid #d0c8b8',
                            background: '#faf6ee',
                            color: '#4a3a2a',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            textDecoration: 'none',
                            fontFamily: 'sans-serif',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          🧭 Directions ↗
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const NearbyFieldGuideStrip: React.FC = () => {
  const { activeDay, showSavedPinsOnMap, toggleSavedPinsOnMap, openFieldGuide } = useStore();
  const primaryCity = getPrimaryCityForDay(activeDay);
  const dayCities = getCitiesForDay(activeDay);
  const daySpots = getSpotsForDay(activeDay);
  if (daySpots.length === 0) return null;

  const cityHeading = dayCities.map((c) => CITY_LABEL[c]).join(' & ');

  const countsByCat = FIELD_GUIDE_CATEGORIES.map((cat) => ({
    cat,
    count: daySpots.filter((s) => s.category === cat.id).length,
  })).filter((x) => x.count > 0);

  const showOpenDinnerNote = activeDay === 6 || activeDay === 8;

  return (
    <div
      style={{
        padding: '13px 15px',
        borderRadius: '10px',
        background: 'rgba(109, 40, 217, 0.045)',
        border: '1.5px dashed rgba(109, 40, 217, 0.28)',
        display: 'flex',
        flexDirection: 'column',
        gap: '9px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#3b0764', fontFamily: 'Georgia, serif' }}>
            🧭 On-the-Fly Nearby ({cityHeading})
          </span>
          <span style={{ fontSize: '11px', color: '#6b5b78', fontFamily: 'sans-serif', fontWeight: 600 }}>
            {daySpots.length} saved spots
          </span>
        </div>
        <button
          onClick={toggleSavedPinsOnMap}
          style={{
            padding: '4px 11px',
            borderRadius: '999px',
            border: `1.5px solid ${showSavedPinsOnMap ? '#6d28d9' : '#c4b5fd'}`,
            background: showSavedPinsOnMap ? '#6d28d9' : 'rgba(255,255,255,0.85)',
            color: showSavedPinsOnMap ? '#fff' : '#5b21b6',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'sans-serif',
            whiteSpace: 'nowrap',
          }}
        >
          📍 {showSavedPinsOnMap ? 'Hide Map Pins' : 'Show Pins on Map'}
        </button>
      </div>

      {showOpenDinnerNote && (
        <div
          style={{
            fontSize: '11.5px',
            fontFamily: 'sans-serif',
            color: '#6b21a8',
            background: 'rgba(122,74,136,0.09)',
            borderRadius: '6px',
            padding: '5px 9px',
            fontWeight: 600,
          }}
        >
          🍽️ Dinner is intentionally open — pick ahead later or browse on the fly below.
        </div>
      )}

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {countsByCat.map(({ cat, count }) => (
          <button
            key={cat.id}
            onClick={() => openFieldGuide(primaryCity, cat.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 10px',
              borderRadius: '999px',
              border: `1.5px solid ${cat.color}40`,
              background: 'rgba(255,255,255,0.9)',
              color: cat.color,
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'sans-serif',
            }}
          >
            <span>{cat.icon}</span>
            <span>{count} {FIELD_GUIDE_CATEGORY_MAP[cat.id].shortLabel}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

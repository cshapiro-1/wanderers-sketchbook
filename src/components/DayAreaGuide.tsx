import React from 'react';
import { useStore } from '@/store/ui';
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_MAP, getDayGuide, type GuideItem } from '@/data/dayGuide';
import { getPrimaryCityForDay } from '@/data/fieldGuide';
import { getTaxiCardInfo, type JpAddressInfo } from '@/data/jpAddresses';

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
  } = useStore();

  const guide = getDayGuide(activeDay);
  const availableCats = GUIDE_CATEGORIES.filter((cat) =>
    guide.items.some((item) => item.category === cat.id)
  );
  const visibleCats = availableCats.filter(
    (cat) => dayGuideCategory === 'all' || cat.id === dayGuideCategory
  );

  const renderCard = (item: GuideItem) => {
    const cat = GUIDE_CATEGORY_MAP[item.category];
    const icon = item.pinIcon || cat.icon;
    const res = RES_STYLE[item.resNote];
    const doneKey = `guide_${item.id}`;
    const isDone = doneActivities[doneKey] === true;
    const isHovered = hoveredGuideId === item.id;
    const isSelected = selectedGuideSpot?.id === item.id;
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
          background: isSelected ? `${cat.color}10` : 'rgba(255,255,255,0.86)',
          borderRadius: '10px',
          border: `1.5px solid ${isSelected || isHovered ? cat.color : `${cat.color}28`}`,
          borderLeft: `4px solid ${cat.color}`,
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
        gap: '14px',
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
              {guide.items.length} spots · no set times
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
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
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

      {/* Grouped Category Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {visibleCats.map((cat) => {
          const items = guide.items.filter((i) => i.category === cat.id);
          return (
            <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {dayGuideCategory === 'all' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px' }}>{cat.icon}</span>
                  <span style={{ fontSize: '11.5px', fontWeight: 800, fontFamily: 'sans-serif', letterSpacing: '0.8px', textTransform: 'uppercase', color: cat.color }}>
                    {cat.label} ({items.length})
                  </span>
                  <div style={{ flex: 1, height: '1px', background: `${cat.color}30` }} />
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map(renderCard)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

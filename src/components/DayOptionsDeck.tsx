import React, { useState } from 'react';
import { useStore } from '@/store/ui';
import {
  DAY_OPTION_GROUPS,
  OPTION_DAYS,
  getOptionGroupsForDay,
  getOptionsForDay,
  type DayOption,
} from '@/data/dayOptions';

export const OptionsNavigatorBar: React.FC = () => {
  const {
    activeDay,
    setActiveDay,
    optionsPreviewOpen,
    toggleOptionsPreview,
    pickedOptions,
    clearOptionPicks,
  } = useStore();
  const [copied, setCopied] = useState(false);

  if (!optionsPreviewOpen) return null;

  const pickedList: DayOption[] = DAY_OPTION_GROUPS.flatMap((g) =>
    g.options.filter((o) => Boolean(pickedOptions[o.id]))
  );
  const pickedCount = pickedList.length;

  const unagiOverlap = Boolean(pickedOptions['d4_yamakazu'] && pickedOptions['d8_uokeya']);
  const hiroOverlap = Boolean(pickedOptions['d6_hiro'] && pickedOptions['d8_hiro']);

  const dayNeedsDecision = (day: number) => {
    const reqGroups = DAY_OPTION_GROUPS.filter((g) => g.day === day && g.decisionRequired);
    return reqGroups.some((g) => !g.options.some((o) => Boolean(pickedOptions[o.id])));
  };

  const countPickedOnDay = (day: number) =>
    getOptionsForDay(day).filter((o) => Boolean(pickedOptions[o.id])).length;

  const handleCopyPicks = () => {
    if (pickedCount === 0) return;
    const byDay = new Map<number, DayOption[]>();
    pickedList.forEach((o) => {
      const arr = byDay.get(o.day) || [];
      arr.push(o);
      byDay.set(o.day, arr);
    });
    const lines: string[] = ['Japan Honeymoon Option Picks:'];
    Array.from(byDay.keys())
      .sort((a, b) => a - b)
      .forEach((d) => {
        const items = byDay.get(d)!;
        lines.push(`Day ${d}: ${items.map((o) => `[${o.letter}] ${o.title} (${o.time})`).join('; ')}`);
      });
    if (unagiOverlap) lines.push('NOTE: Unagi selected on both Day 4 and Day 8.');
    if (hiroOverlap) lines.push('NOTE: Kyo-Yakiniku Hiro selected on both Day 6 and Day 8.');
    navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(109,40,217,0.08) 0%, rgba(167,139,250,0.09) 100%)',
        border: '1.5px solid rgba(109,40,217,0.28)',
        borderRadius: '10px',
        padding: '11px 13px',
        display: 'flex',
        flexDirection: 'column',
        gap: '9px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#4c1d95', fontFamily: 'sans-serif', letterSpacing: '0.2px' }}>
            ✨ Options Preview on Map
          </span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              color: pickedCount > 0 ? '#166534' : '#6d28d9',
              background: pickedCount > 0 ? '#dcfce7' : 'rgba(109,40,217,0.12)',
              border: `1px solid ${pickedCount > 0 ? '#86efac' : 'rgba(109,40,217,0.25)'}`,
              padding: '2px 8px',
              borderRadius: '999px',
            }}
          >
            {pickedCount} picked
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button
            onClick={handleCopyPicks}
            disabled={pickedCount === 0}
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              border: `1px solid ${copied ? '#15803d' : pickedCount > 0 ? '#15803d' : '#c4b5fd'}`,
              background: copied ? '#15803d' : pickedCount > 0 ? '#dcfce7' : 'rgba(255,255,255,0.55)',
              color: copied ? '#fff' : pickedCount > 0 ? '#166534' : '#7c3aed',
              fontSize: '11px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              cursor: pickedCount > 0 ? 'pointer' : 'default',
              opacity: pickedCount > 0 ? 1 : 0.72,
            }}
            title={pickedCount > 0 ? 'Copy your picked options to clipboard' : 'Pick options below to copy summary'}
          >
            {copied ? '✓ Copied!' : pickedCount > 0 ? '📋 Copy Picks' : 'Pick options below'}
          </button>
          {pickedCount > 0 && (
            <button
              onClick={clearOptionPicks}
              style={{
                padding: '4px 8px',
                borderRadius: '999px',
                border: '1px solid rgba(109,40,217,0.25)',
                background: 'rgba(255,255,255,0.6)',
                color: '#5b21b6',
                fontSize: '11px',
                fontWeight: 600,
                fontFamily: 'sans-serif',
                cursor: 'pointer',
              }}
            >
              Reset
            </button>
          )}
          <button
            onClick={toggleOptionsPreview}
            style={{
              padding: '4px 8px',
              borderRadius: '999px',
              border: '1px solid rgba(0,0,0,0.14)',
              background: 'rgba(255,255,255,0.7)',
              color: '#5a4a38',
              fontSize: '11px',
              fontWeight: 600,
              fontFamily: 'sans-serif',
              cursor: 'pointer',
            }}
          >
            Hide
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
        {OPTION_DAYS.map((day) => {
          const isActive = activeDay === day;
          const cnt = countPickedOnDay(day);
          const needsDec = dayNeedsDecision(day);
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3.5px 9px',
                borderRadius: '999px',
                border: `1.5px solid ${isActive ? '#6d28d9' : cnt > 0 ? '#86efac' : needsDec ? '#fcd34d' : 'rgba(109,40,217,0.26)'}`,
                background: isActive ? '#6d28d9' : cnt > 0 ? '#f0fdf4' : needsDec ? '#fffbeb' : 'rgba(255,255,255,0.78)',
                color: isActive ? '#fff' : cnt > 0 ? '#166534' : '#4c1d95',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'sans-serif',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              title={needsDec ? `Day ${day} needs a dinner choice` : `Jump to Day ${day} options`}
            >
              <span>D{day}</span>
              {cnt > 0 && (
                <span
                  style={{
                    fontSize: '9.5px',
                    fontWeight: 800,
                    color: isActive ? '#bbf7d0' : '#15803d',
                  }}
                >
                  ✓{cnt}
                </span>
              )}
              {cnt === 0 && needsDec && (
                <span
                  style={{
                    fontSize: '9.5px',
                    fontWeight: 900,
                    color: isActive ? '#fde68a' : '#b45309',
                  }}
                >
                  !
                </span>
              )}
            </button>
          );
        })}
      </div>

      {(unagiOverlap || hiroOverlap) && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            background: '#fff7ed',
            border: '1px solid #fdba74',
            borderRadius: '7px',
            padding: '6px 10px',
            fontSize: '11.5px',
            fontFamily: 'sans-serif',
            fontWeight: 700,
            color: '#9a3412',
          }}
        >
          {unagiOverlap && <div>⚠ Heads up: Unagi is picked on both Day 4 (Osaka) &amp; Day 8 (Kyoto)!</div>}
          {hiroOverlap && <div>⚠ Heads up: Kyo-Yakiniku Hiro is picked on both Day 6 &amp; Day 8!</div>}
        </div>
      )}
    </div>
  );
};

export const OptionsJumpBanner: React.FC = () => {
  const { activeDay, optionsPreviewOpen } = useStore();
  if (!optionsPreviewOpen) return null;
  const opts = getOptionsForDay(activeDay);
  if (opts.length === 0) return null;
  const lastLetter = opts[opts.length - 1].letter;

  const scrollToDeck = () => {
    const el = document.getElementById('day-options-deck');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <button
      onClick={scrollToDeck}
      style={{
        width: '100%',
        textAlign: 'left',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: '9px 13px',
        borderRadius: '8px',
        border: '1.5px dashed rgba(109,40,217,0.45)',
        background: 'rgba(109,40,217,0.06)',
        color: '#4c1d95',
        fontSize: '12px',
        fontWeight: 700,
        fontFamily: 'sans-serif',
        cursor: 'pointer',
      }}
    >
      <span>✨ {opts.length} option{opts.length === 1 ? '' : 's'} (A{lastLetter !== 'A' ? `–${lastLetter}` : ''}) shown as violet pins on the map — scroll down to compare &amp; pick ↓</span>
    </button>
  );
};

export const DayOptionsDeck: React.FC = () => {
  const {
    activeDay,
    optionsPreviewOpen,
    pickedOptions,
    hoveredOptionId,
    selectedOption,
    toggleOptionPick,
    hoverOption,
    selectOption,
  } = useStore();

  if (!optionsPreviewOpen) return null;
  const groups = getOptionGroupsForDay(activeDay);
  if (groups.length === 0) return null;

  return (
    <div
      id="day-options-deck"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        padding: '16px',
        borderRadius: '12px',
        background: 'linear-gradient(180deg, rgba(109,40,217,0.05) 0%, rgba(255,255,255,0.6) 100%)',
        border: '1.5px solid rgba(109,40,217,0.25)',
      }}
    >
      {groups.map((group) => {
        const siblingIds = group.options.map((o) => o.id);
        return (
          <div key={group.id} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, color: '#3b0764', fontFamily: 'Georgia, serif' }}>
                  {group.title}
                </h4>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#6b5b78', fontFamily: 'sans-serif' }}>
                  {group.subtitle}
                </p>
              </div>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  fontFamily: 'sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  background: group.selectionMode === 'single' ? '#fef3c7' : 'rgba(109,40,217,0.1)',
                  color: group.selectionMode === 'single' ? '#92400e' : '#5b21b6',
                  border: `1px solid ${group.selectionMode === 'single' ? '#fcd34d' : 'rgba(109,40,217,0.25)'}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {group.selectionMode === 'single' ? 'Pick 1' : 'Pick any'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {group.options.map((opt) => {
                const isPicked = Boolean(pickedOptions[opt.id]);
                const isHovered = hoveredOptionId === opt.id;
                const isSelected = selectedOption?.id === opt.id;
                const accent = isPicked ? '#15803d' : '#6d28d9';

                return (
                  <div
                    key={opt.id}
                    onMouseEnter={() => hoverOption(opt.id)}
                    onMouseLeave={() => hoverOption(null)}
                    onClick={() => {
                      selectOption(opt.id, opt.lat, opt.lng);
                      if (window.innerWidth <= 900) {
                        setTimeout(() => {
                          document.querySelector('.map-pane-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 150);
                      }
                    }}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                      padding: '12px 13px',
                      borderRadius: '10px',
                      background: isPicked ? '#f0fdf4' : isSelected ? 'rgba(109,40,217,0.08)' : 'rgba(255,255,255,0.9)',
                      border: `1.5px solid ${isPicked ? '#22c55e' : isHovered || isSelected ? '#6d28d9' : 'rgba(109,40,217,0.2)'}`,
                      boxShadow: isHovered ? '0 4px 14px rgba(109,40,217,0.16)' : '0 1px 3px rgba(30,18,8,0.06)',
                      cursor: 'pointer',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    {/* Left pin badge */}
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: accent,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'sans-serif',
                        fontSize: isPicked ? '11.5px' : '13px',
                        fontWeight: 800,
                        flexShrink: 0,
                        boxShadow: '0 2px 5px rgba(0,0,0,0.18)',
                        marginTop: '2px',
                      }}
                    >
                      {isPicked ? `✓${opt.letter}` : opt.letter}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e1208', lineHeight: 1.3 }}>
                          {opt.title}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleOptionPick(opt.id, group.id, group.selectionMode, siblingIds);
                          }}
                          style={{
                            flexShrink: 0,
                            padding: '4px 11px',
                            borderRadius: '999px',
                            border: `1.5px solid ${accent}`,
                            background: isPicked ? '#15803d' : 'transparent',
                            color: isPicked ? '#fff' : '#5b21b6',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            fontFamily: 'sans-serif',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isPicked ? '✓ Picked' : 'Pick'}
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', margin: '5px 0 6px', fontFamily: 'sans-serif', fontSize: '10.5px' }}>
                        <span style={{ fontWeight: 700, color: '#5a4a38', background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: '999px' }}>
                          {opt.time} · {opt.duration}
                        </span>
                        <span style={{ fontWeight: 700, color: '#3a6838', background: '#f2f7f0', border: '1px solid #cce2c4', padding: '2px 7px', borderRadius: '999px' }}>
                          {opt.price}
                        </span>
                        <span style={{ fontWeight: 700, color: '#5a4a38', background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.1)', padding: '2px 7px', borderRadius: '999px' }}>
                          {opt.resBadge}
                        </span>
                        <span
                          style={{
                            fontWeight: 700,
                            color: opt.source === 'maddy' ? '#9f1239' : '#3730a3',
                            background: opt.source === 'maddy' ? '#fff1f2' : '#eef2ff',
                            border: `1px solid ${opt.source === 'maddy' ? '#fecdd3' : '#c7d2fe'}`,
                            padding: '2px 7px',
                            borderRadius: '999px',
                          }}
                        >
                          {opt.source === 'maddy' ? "📍 Maddy's Map" : '⭐ Recommended Option'}
                        </span>
                        {opt.recommended && (
                          <span style={{ fontWeight: 800, color: '#92400e', background: '#fef3c7', border: '1px solid #fcd34d', padding: '2px 7px', borderRadius: '999px' }}>
                            ⭐ Top Pick
                          </span>
                        )}
                      </div>

                      <p style={{ margin: '0 0 4px', fontSize: '12.5px', color: '#3a2a1a', lineHeight: 1.45 }}>
                        {opt.desc}
                      </p>
                      <p style={{ margin: 0, fontSize: '11.5px', color: '#5b21b6', fontFamily: 'sans-serif', lineHeight: 1.4 }}>
                        <strong>Why it fits:</strong> {opt.whyItFits}
                      </p>
                      {opt.conflictNote && (
                        <div
                          style={{
                            marginTop: '6px',
                            fontFamily: 'sans-serif',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#9a3412',
                            background: '#fff7ed',
                            border: '1px solid #fdba74',
                            borderRadius: '6px',
                            padding: '4px 8px',
                          }}
                        >
                          ⚠ {opt.conflictNote}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

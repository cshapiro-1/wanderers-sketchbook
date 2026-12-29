"use client";
import React, { useState, useEffect, useRef } from 'react';
import { LeafletMapPane } from '@/components/LeafletMapPane';
import { TripVisualExplorer } from '@/components/TripVisualExplorer';
import { TaxiCardModal } from '@/components/TaxiCardModal';
import { WalletModal } from '@/components/WalletModal';
import { EtiquetteModal } from '@/components/EtiquetteModal';
import { TakkyubinModal } from '@/components/TakkyubinModal';
import { OfflineModal } from '@/components/OfflineModal';
import { JapanLiveStrip } from '@/components/JapanLiveStrip';
import { FieldGuideModal } from '@/components/FieldGuideModal';
import { DayAreaGuide } from '@/components/DayAreaGuide';
import { applyUpdate, dismissUpdate, usePwaState } from '@/utils/pwa';
import { getDayGuide } from '@/data/dayGuide';
import { getPrimaryCityForDay } from '@/data/fieldGuide';
import { getTaxiCardInfo, type JpAddressInfo } from '@/data/jpAddresses';
import { getResBadge, RES_BADGE_STYLES } from '@/data/reservationsMeta';
import {
  analyzeDaySchedule,
  estimateTransitLeg,
  formatCompactTime,
  formatDurationCompact,
  formatMinsToTime,
  getStopAdvisories,
  parseDurationToMins,
  parseTimeLabelToMins,
  type NeighborContext,
  type PlannedStop,
  type TimelineBlock,
} from '@/utils/dayPlanner';

const TaxiContext = React.createContext<(info: JpAddressInfo) => void>(() => {});
import { Plus, Trash, BookOpen, ChevronDown, ChevronUp, Edit3, Check } from 'lucide-react';

// ── Shared types, store, constants, data ──────────────────────────────────────
export type { Activity, ActivityType, Region } from '@/types';
export { useStore } from '@/store/ui';
import type { Activity, ActivityType, DayMeals, HotelAnchor, Reservation, UserEdits, DocEntry, BookItem, BookUrgency, BookCategory, HotelStop, Phrase, PhraseCategory } from '@/types';
import { useStore } from '@/store/ui';
import { regionColors, regionMap, hotelAnchors, REGION_HEROES, typeIcon, typeLabel, regionGroups, regionMap2 } from '@/constants';
import { activities, haikus, meals, dayMeta, _H5, _H7, _H5b, _genHaiku } from '@/data/activities';
import { restaurantPrices, restaurantNotes, activityPrices } from '@/data/dining';
import { hotelStops } from '@/data/hotels';
import { activityUrls } from '@/data/urls';
import { _phrases, _speak } from '@/data/phrases';
import { bookingItems } from '@/data/booking';
import { transits } from '@/data/transits';

// store, types, constants imported from ./store, ./types, ./constants

const AmbientLayer: React.FC = () => {
  const [fireflies, setFireflies] = useState<{id:number;left:string;top:string;size:string;duration:string}[]>([]);
  const [soots, setSoots] = useState<{id:number;left:string;duration:string}[]>([]);
  useEffect(() => {
    const fInterval = setInterval(() => {
      setFireflies(prev => {
        const next = [...prev, { id:Math.random(), left:`${Math.random()*95}vw`, top:`${40+Math.random()*50}vh`, size:`${3+Math.random()*4}px`, duration:`${5+Math.random()*7}s` }];
        if (next.length > 12) next.shift();
        return next;
      });
    }, 2500);
    const sInterval = setInterval(() => {
      if (Math.random() < 0.3) setSoots(prev => {
        const next = [...prev, { id:Math.random(), left:`${Math.random()*90}vw`, duration:`${8+Math.random()*6}s` }];
        if (next.length > 5) next.shift();
        return next;
      });
    }, 3500);
    return () => { clearInterval(fInterval); clearInterval(sInterval); };
  }, []);
  const fixed: React.CSSProperties = { position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 };
  return (
    <div style={fixed}>
      <div style={{ position:'absolute', top:'2.5rem', width:'11rem', height:'4rem', opacity:0.3, background:'#ede6d8', borderRadius:'9999px', filter:'blur(24px)', animation:'cloudDrift 80s linear infinite' }} />
      <div style={{ position:'absolute', top:'11rem', width:'15rem', height:'5rem', opacity:0.2, background:'#ede6d8', borderRadius:'9999px', filter:'blur(24px)', animation:'cloudDrift 110s linear infinite', animationDelay:'-30s' }} />
      {fireflies.map(f => <div key={f.id} style={{ position:'absolute', borderRadius:'50%', background:'#e8a830', opacity:0, boxShadow:'0 0 8px #e8a830', left:f.left, top:f.top, width:f.size, height:f.size, animation:`fireflyFloat ${f.duration} ease-in-out infinite` }} />)}
      {soots.map(s => (
        <div key={s.id} style={{ position:'absolute', width:'12px', height:'12px', background:'#1e1208', borderRadius:'50%', opacity:0, display:'flex', alignItems:'center', justifyContent:'center', left:s.left, top:'-20px', animation:`sootFall ${s.duration} linear forwards` }}>
          <div style={{ position:'absolute', width:'3px', height:'3px', background:'white', borderRadius:'50%', left:'2px', top:'3px' }} />
          <div style={{ position:'absolute', width:'3px', height:'3px', background:'white', borderRadius:'50%', right:'2px', top:'3px' }} />
        </div>
      ))}
    </div>
  );
};

const Header: React.FC = () => {
  const { activeDay, togglePhrasebook, toggleDocsPage, toggleHotels, toggleFlight, toggleRestaurants, toggleBooking, toggleWallet, toggleEtiquette, toggleOffline, toggleAIPlanner, rainMode, toggleRainMode, toggleCurrency, toggleTakkyubin, openFieldGuide } = useStore();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [toolsOpen, setToolsOpen] = React.useState(false);
  return (
    <header className="app-header">
      <div className="header-left">
        <h1>The Wanderer's Sketchbook</h1>
        <p>19 Days (18 Nights) · Osaka, Kyoto, Hakone &amp; Tokyo · May 26 – Jun 13, 2027</p>
      </div>
      <div className="header-actions">
        <div className="header-btns-desktop" style={{ gap: '6px' }}>
          <button className="docs-trigger-btn" onClick={() => openFieldGuide(getPrimaryCityForDay(activeDay), 'all')} title="All-Japan Field Guide (Maddy's Saved Spots)" style={{ background: '#6d28d9', color: '#fff', borderColor: '#6d28d9' }}><span aria-hidden="true">🧭</span><span className="btn-label"> All-Japan Guide</span></button>
          <button className="docs-trigger-btn" onClick={toggleWallet} title="Travel Wallet, Confirmations & Taxi Cards" style={{ background: '#2a1810', color: '#f8f4ec', borderColor: '#2a1810' }}><span aria-hidden="true">🎒</span><span className="btn-label"> Wallet</span></button>
          <button className="docs-trigger-btn" onClick={toggleBooking} title="Booking Timeline"><span aria-hidden="true">📅</span><span className="btn-label"> Book</span></button>
          <button className={`docs-trigger-btn ${rainMode ? 'active' : ''}`} onClick={toggleRainMode} title="Rain Mode: Weather Alternative Engine" style={{ background: rainMode ? '#5878a0' : undefined, color: rainMode ? '#fff' : undefined }}><span aria-hidden="true">{rainMode ? '🌧️' : '☀️'}</span><span className="btn-label">{rainMode ? ' Rain' : ' Sun'}</span></button>
          <button className="docs-trigger-btn" onClick={toggleEtiquette} title="Japan Etiquette & Dress Code Guide"><span aria-hidden="true">🙇</span><span className="btn-label"> Etiquette</span></button>
          <button className="docs-trigger-btn" onClick={toggleOffline} title="Offline Maps & Standalone App Install" style={{ background: '#2b6a38', color: '#fff', borderColor: '#2b6a38' }}><span aria-hidden="true">📡</span><span className="btn-label"> Offline</span></button>
          <button className="pb-trigger-btn" onClick={togglePhrasebook} title="Japanese Phrasebook">言葉</button>
          <div style={{ position: 'relative' }}>
            <button className="docs-trigger-btn" onClick={() => setToolsOpen(v => !v)} title="More Trip Tools">🧰 <span className="btn-label">Tools ▾</span></button>
            {toolsOpen && (
              <div className="mobile-menu-dropdown" style={{ right: 0, minWidth: '205px' }} onClick={() => setToolsOpen(false)}>
                <button onClick={toggleRestaurants}>🍜 Visual Food &amp; Sights</button>
                <button onClick={toggleHotels}>🏨 Hotels (4 Stops)</button>
                <button onClick={toggleFlight}>✈ ANA Flights (Booked)</button>
                <button onClick={toggleCurrency}>💴 Rates &amp; Points Budget</button>
                <button onClick={toggleTakkyubin}>📦 Luggage (Takkyubin)</button>
                <button onClick={toggleOffline}>📡 Offline &amp; Install App</button>
                <button onClick={downloadIcsCalendar}>📅 Export Calendar (.ics)</button>
                <button onClick={toggleDocsPage}>📎 Documents Vault</button>
                <button onClick={toggleAIPlanner}>✦ AI Live Planner</button>
              </div>
            )}
          </div>
        </div>
        <div className="header-btns-mobile">
          <button className="docs-trigger-btn" onClick={toggleRainMode} title="Rain Mode">{rainMode ? '🌧️' : '☀️'}</button>
          <button className="docs-trigger-btn" onClick={toggleCurrency} title="Currency Converter">💴</button>
          <button className="pb-trigger-btn" onClick={togglePhrasebook} title="Phrasebook">言葉</button>
          <div style={{ position: 'relative' }}>
            <button className="mobile-menu-btn" onClick={() => setMenuOpen(v => !v)}>⋯</button>
            {menuOpen && (
              <div className="mobile-menu-dropdown" onClick={() => setMenuOpen(false)}>
                <button onClick={toggleEtiquette}>🙇 Etiquette &amp; Dress Code</button>
                <button onClick={toggleBooking}>📅 Booking Timeline</button>
                <button onClick={toggleHotels}>🏨 Hotels</button>
                <button onClick={toggleFlight}>✈ ANA Flights</button>
                <button onClick={toggleTakkyubin}>📦 Luggage (Takkyubin)</button>
                <button onClick={toggleOffline}>📡 Offline &amp; Install App</button>
                <button onClick={downloadIcsCalendar}>📅 Export Calendar (.ics)</button>
                <button onClick={toggleDocsPage}>📎 Docs Vault</button>
                <button onClick={toggleAIPlanner}>✦ AI Live Planner</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const DayScrollVignette: React.FC<{ acts: Activity[]; day: number }> = ({ acts, day }) => {
  const region = regionMap2[day] || 'tokyo';
  const sH = 220;
  const n = acts.length || 1;
  const H = n * sH;
  const s = day;

  // ── Region palette: [ink, accent, faint] ──────────────────────────────────
  const palette: Record<string, [string, string, string]> = {
    'tokyo':     ['#3a2a1a', '#c87e18', '#b8906040'],
    'izu':       ['#1a3020', '#4a7848', '#4a784830'],
    'hakone':    ['#1a2030', '#5878a0', '#5878a030'],
    'lake-biwa': ['#102828', '#388888', '#38888830'],
    'osaka':     ['#2a1410', '#b84428', '#b8442828'],
    'kyoto':     ['#1e1428', '#7a4a88', '#7a4a8830'],
  };
  const [ink, accent, _glowRaw] = palette[region] ?? palette['tokyo'];
  const faint = ink + '88';

  // ── Region-specific vine path ──────────────────────────────────────────────
  const buildVine = (): string => {
    if (region === 'tokyo') {
      // Angular neon tube: sharp right-angle segments
      const pts: [number, number][] = [];
      for (let i = 0; i <= n * 5; i++) {
        const y = (i / (n * 5)) * H;
        const x = i % 2 === 0 ? 58 + (i % 4) * 8 : 72 + (i % 3) * 7;
        pts.push([x, y]);
      }
      return pts.reduce((p, [x, y], i, arr) => {
        if (i === 0) return `M${x} ${y}`;
        const [px, py] = arr[i - 1];
        // Go horizontal then vertical (neon tube bends)
        return `${p} L${x} ${py} L${x} ${y}`;
      }, '');
    }
    if (region === 'izu') {
      // River: lazy wide curves, meanders
      const vx = (t: number) => 62 + Math.sin(t * 1.4 + s * 0.7) * 24 + Math.cos(t * 2.8) * 8;
      const steps = n * 8;
      const pts = Array.from({ length: steps + 1 }, (_, i) => ({
        x: vx(i / steps * n * Math.PI * 2),
        y: (i / steps) * H,
      }));
      return pts.reduce((p, pt, i, arr) => {
        if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        const prev = arr[i - 1];
        const cy = (prev.y + pt.y) / 2;
        return `${p} C${prev.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }, '');
    }
    if (region === 'hakone') {
      // Mountain ridge: jagged rise/fall
      const pts: [number, number][] = [];
      for (let i = 0; i <= n * 6; i++) {
        const y = (i / (n * 6)) * H;
        const peak = i % 3 === 1 ? -18 : (i % 3 === 2 ? 12 : 0);
        const x = 68 + peak + Math.sin(i * 0.9 + s) * 6;
        pts.push([x, y]);
      }
      return pts.reduce((p, [x, y], i, arr) => {
        if (i === 0) return `M${x} ${y}`;
        const [px, py] = arr[i - 1];
        const mx = (x + px) / 2;
        return `${p} Q${mx} ${py} ${x} ${y}`;
      }, '');
    }
    if (region === 'lake-biwa') {
      // Calm wave: gentle sine
      const vx = (t: number) => 68 + Math.sin(t * 1.1 + s * 0.4) * 14 + Math.sin(t * 3.2) * 4;
      const steps = n * 8;
      const pts = Array.from({ length: steps + 1 }, (_, i) => ({
        x: vx(i / steps * n * Math.PI * 2),
        y: (i / steps) * H,
      }));
      return pts.reduce((p, pt, i, arr) => {
        if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        const prev = arr[i - 1];
        const cy = (prev.y + pt.y) / 2;
        return `${p} C${prev.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }, '');
    }
    if (region === 'osaka') {
      // Canal: two wavy parallels merged as single path with loops
      const vx = (t: number) => 65 + Math.sin(t * 1.6 + s * 0.8) * 16 + Math.sin(t * 0.5) * 10;
      const steps = n * 6;
      const pts = Array.from({ length: steps + 1 }, (_, i) => ({
        x: vx(i / steps * n * Math.PI * 2),
        y: (i / steps) * H,
      }));
      return pts.reduce((p, pt, i, arr) => {
        if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        const prev = arr[i - 1];
        const cy = (prev.y + pt.y) / 2;
        return `${p} C${prev.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      }, '');
    }
    // kyoto: stepping stone path — vertical with slight sway
    const vx = (t: number) => 66 + Math.sin(t * 1.2 + s * 0.6) * 10;
    const steps = n * 6;
    const pts = Array.from({ length: steps + 1 }, (_, i) => ({
      x: vx(i / steps * n * Math.PI * 2),
      y: (i / steps) * H,
    }));
    return pts.reduce((p, pt, i, arr) => {
      if (i === 0) return `M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = arr[i - 1];
      const cy = (prev.y + pt.y) / 2;
      return `${p} C${prev.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${cy.toFixed(1)},${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');
  };

  const vinePath = buildVine();

  // ── Vine decoration per region ────────────────────────────────────────────
  // ── Per-activity vine decorations (colorful, activity-specific) ──────────
  // ── Title-specific vine decorations (Full bespoke SVG vignettes for all 18+ days)
  const getTitleDecor = (title: string, c1: string, c2: string, c3: string): React.ReactNode => {
    const tl = title.toLowerCase();
    const i = ink;
    const f = faint;

    // ── 1. Airports & Aviation (Haneda, Narita, KIX) ──────────────────────────
    if (tl.includes('airport') || tl.includes('narita') || tl.includes('haneda') || tl.includes('kix') || tl.includes('kansai international')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Airplane body */}
          <path d="M-18 0 Q-10 -3 0 -2 Q10 -1 18 0 Q10 1 0 2 Q-10 3 -18 0Z" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.2"/>
          {/* Wings */}
          <path d="M-4 -2 L-8 -15 L6 -12 L3 -2" fill={c2} fillOpacity="0.45" stroke={i} strokeWidth="1"/>
          <path d="M6 0 L4 9 L12 8 L10 0" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="0.8"/>
          {/* Tail */}
          <path d="M-14 0 L-18 -9 L-10 -8 L-12 0" fill={c3} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
          {/* Windows */}
          {[-4, 0, 4, 8].map(wx => <circle key={wx} cx={wx} cy={-1} r="1.1" fill={c1} stroke="none"/>)}
          {/* Runway / Jetstream */}
          <line x1="-14" y1="13" x2="14" y2="13" stroke={f} strokeWidth="1.5" strokeDasharray="3,3"/>
          <path d="M-18 16 Q-8 14 0 16 Q8 18 18 16" stroke={c3} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 2. Tokaido & Kyoto Shinkansen (Bullet Train) ──────────────────────────
    if (tl.includes('shinkansen') || tl.includes('bullet train') || tl.includes('nozomi') || tl.includes('hikari') || tl.includes('haruka')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Aerodynamic Shinkansen nose */}
          <path d="M-18 6 Q-6 6 8 4 Q18 2 22 -2 Q18 -5 6 -6 L-18 -6 Z" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          {/* Cockpit canopy */}
          <path d="M8 2 Q14 0 16 -3 Q10 -4 6 -3 Z" fill={c1} fillOpacity="0.7" stroke={i} strokeWidth="0.7"/>
          {/* Passenger windows */}
          {[-14, -8, -2].map(wx => (
            <rect key={wx} x={wx} y="-4" width="4" height="3" rx="0.5" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.5"/>
          ))}
          {/* Speed line & Blue racing stripe */}
          <path d="M-18 1 Q0 1 18 -1" stroke={c1} strokeWidth="1.2"/>
          {/* Rails & Speed motion */}
          <line x1="-22" y1="9" x2="22" y2="9" stroke={i} strokeWidth="1.1"/>
          {[-16, -6, 4, 14].map(sx => <line key={sx} x1={sx} y1="9" x2={sx - 3} y2="13" stroke={f} strokeWidth="0.8"/>)}
          {/* Distant Mt Fuji silhouette */}
          <path d="M8 -9 L14 -19 L20 -9" fill={f} fillOpacity="0.3" stroke={i} strokeWidth="0.7"/>
          <path d="M12 -15 Q14 -16 16 -15" stroke={i} strokeWidth="0.5"/>
        </g>
      );
    }

    // ── 3. Mountain & Scenic Railways (Romancecar, Tozan, Sagano) ─────────────
    if (tl.includes('tozan') || tl.includes('odakyu') || tl.includes('romancecar') || tl.includes('sagano') || tl.includes('scenic train')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Mountain gorge & ridge */}
          <path d="M-22 14 L-12 2 L-2 8 L10 -10 L22 4" stroke={f} strokeWidth="1"/>
          {/* Switchback railway track */}
          <path d="M-20 18 L-4 8 L12 14 L22 2" stroke={c2} strokeWidth="1.6"/>
          {/* Train car */}
          <rect x="-8" y="2" width="18" height="10" rx="1.5" fill={c1} fillOpacity="0.45" stroke={i} strokeWidth="1.1" transform="rotate(-15,1,7)"/>
          {/* Windows */}
          {[-4, 2, 8].map(wx => (
            <rect key={wx} x={wx} y="4" width="4" height="4" rx="0.5" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.5" transform="rotate(-15,1,7)"/>
          ))}
          {/* Cedar pines on mountain */}
          {[-18, 16].map(px => (
            <path key={px} d={`M${px} 12 L${px + 4} 4 L${px + 8} 12 Z`} fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.6"/>
          ))}
        </g>
      );
    }

    // ── 4. Hyatt Centric Ginza Tokyo ──────────────────────────────────────────
    if (tl.includes('centric') || (tl.includes('hyatt') && tl.includes('ginza'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Ginza modern boutique glass tower */}
          <rect x="-12" y="-22" width="24" height="38" rx="1" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.2"/>
          {/* Architectural glass grid */}
          {[0, 1, 2, 3, 4].map(row => (
            [0, 1, 2].map(col => (
              <rect key={`${row}-${col}`} x={-9 + col * 6} y={-19 + row * 6} width="4.5" height="4" rx="0.3"
                fill={c2} fillOpacity={(row + col) % 2 === 0 ? 0.6 : 0.15} stroke={i} strokeWidth="0.4"/>
            ))
          ))}
          {/* Entrance canopy & Ginza street flag */}
          <rect x="-14" y="11" width="28" height="5" rx="0.5" fill={c3} fillOpacity="0.5" stroke={i} strokeWidth="0.9"/>
          <line x1="-16" y1="16" x2="16" y2="16" stroke={i} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 5. Gora Kadan Hakone (Imperial Ryokan) ────────────────────────────────
    if (tl.includes('gora kadan') || (tl.includes('ryokan') && tl.includes('hakone'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Imperial villa hip roof */}
          <path d="M-20 2 L0 -14 L20 2" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1.3"/>
          <path d="M-22 0 L0 -16 L22 0" stroke={f} strokeWidth="0.8"/>
          {/* Traditional wooden villa frame */}
          <rect x="-16" y="2" width="32" height="16" fill={c2} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          {/* Shoji lattices */}
          {[-11, -3, 5].map(sx => (
            <g key={sx}>
              <rect x={sx} y="5" width="6" height="11" rx="0.3" stroke={i} strokeWidth="0.6"/>
              <line x1={sx + 3} y1="5" x2={sx + 3} y2="16" stroke={f} strokeWidth="0.3"/>
              <line x1={sx} y1="10" x2={sx + 6} y2="10" stroke={f} strokeWidth="0.3"/>
            </g>
          ))}
          {/* Hakone pine & mist */}
          <path d="M-20 18 Q-10 15 0 18 Q10 21 20 18" stroke={c3} strokeWidth="1"/>
        </g>
      );
    }

    // ── 6. Conrad Osaka (High-Rise Skyline) ───────────────────────────────────
    if (tl.includes('conrad') || (tl.includes('osaka') && tl.includes('hotel'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Twin modern high-rise skyscraper on Nakanoshima */}
          <rect x="-14" y="-24" width="12" height="42" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          <rect x="2" y="-18" width="12" height="36" fill={c2} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          {/* 40F Sky Lobby observation band */}
          <rect x="-15" y="-14" width="14" height="4" fill={c3} fillOpacity="0.7" stroke={i} strokeWidth="0.7"/>
          {/* River confluence base */}
          <path d="M-22 18 Q-8 14 0 18 Q10 22 22 18" stroke={c2} strokeWidth="1.2"/>
          <path d="M-22 22 Q-8 18 0 22 Q10 26 22 22" stroke={c2} strokeWidth="0.6"/>
        </g>
      );
    }

    // ── 7. Hyatt Regency Kyoto (Higashiyama Zen Hotel) ─────────────────────────
    if (tl.includes('hyatt regency') || (tl.includes('hyatt') && tl.includes('kyoto'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Japanese cedar slat facade */}
          <rect x="-18" y="-4" width="36" height="20" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          <path d="M-20 -4 L0 -14 L20 -4" fill={c2} fillOpacity="0.3" stroke={i} strokeWidth="1.2"/>
          {/* Vertical cedar lattice work */}
          {[-14, -10, -6, -2, 2, 6, 10, 14].map(lx => (
            <line key={lx} x1={lx} y1="-2" x2={lx} y2="14" stroke={f} strokeWidth="0.6"/>
          ))}
          {/* Zen garden rock & bamboo base */}
          <ellipse cx="-8" cy="18" rx="4" ry="2.5" fill={f} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
          <ellipse cx="6" cy="19" rx="5" ry="2" fill={f} fillOpacity="0.4" stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 8. High-End Ginza Sushi Counter (Saito, Sawada, Harutaka) ─────────────
    if (tl.includes('sushi') || tl.includes('saito') || tl.includes('sawada') || tl.includes('harutaka') || tl.includes('nigiri')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Hinoki wooden sushi counter */}
          <rect x="-20" y="8" width="40" height="6" rx="0.5" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1.1"/>
          {/* O-toro Nigiri sushi on geta block */}
          <ellipse cx="-2" cy="0" rx="10" ry="5.5" fill={c2} fillOpacity="0.6" stroke={i} strokeWidth="1.1"/>
          {/* Rice base underneath */}
          <path d="M-10 1 Q-2 6 6 1" stroke={i} strokeWidth="0.8" strokeDasharray="2,1.5"/>
          {/* Shoyu glaze brush stroke */}
          <path d="M-6 -2 Q0 -4 6 -2" stroke={c3} strokeWidth="1.2"/>
          {/* Wasabi leaf / garnish */}
          <path d="M12 -2 Q15 -7 18 -4 Q16 0 12 -2 Z" fill={c2} fillOpacity="0.6" stroke={i} strokeWidth="0.7"/>
          {/* Chopsticks resting */}
          <line x1="-16" y1="4" x2="16" y2="4" stroke={i} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 9. Studio Ghibli Museum (Totoro & Miyazaki Art) ───────────────────────
    if (tl.includes('ghibli') || tl.includes('mitaka') || tl.includes('miyazaki') || tl.includes('totoro')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Totoro / Ghibli silhouette */}
          <ellipse cx="0" cy="4" rx="13" ry="15" fill={c2} fillOpacity="0.3" stroke={i} strokeWidth="1.3"/>
          {/* Pointed ears */}
          <path d="M-8 -9 L-11 -21 L-4 -12" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.1"/>
          <path d="M8 -9 L11 -21 L4 -12" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.1"/>
          {/* Expressive eyes */}
          <circle cx="-5" cy="-1" r="3" fill="white" stroke={i} strokeWidth="0.9"/>
          <circle cx="5" cy="-1" r="3" fill="white" stroke={i} strokeWidth="0.9"/>
          <circle cx="-4" cy="-1" r="1.3" fill={i} stroke="none"/>
          <circle cx="6" cy="-1" r="1.3" fill={i} stroke="none"/>
          {/* Whiskers */}
          <line x1="-12" y1="2" x2="-19" y2="1" stroke={i} strokeWidth="0.8"/>
          <line x1="-12" y1="5" x2="-19" y2="7" stroke={i} strokeWidth="0.8"/>
          <line x1="12" y1="2" x2="19" y2="1" stroke={i} strokeWidth="0.8"/>
          <line x1="12" y1="5" x2="19" y2="7" stroke={i} strokeWidth="0.8"/>
          {/* Belly marks */}
          <path d="M-4 10 Q0 8 4 10" stroke={i} strokeWidth="1"/>
          <path d="M-6 13 Q0 11 6 13" stroke={i} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 10. Meiji Jingu Gyoen (Iris Gardens & Giant Torii) ────────────────────
    if (tl.includes('meiji') || tl.includes('jingu') || tl.includes('gyoen')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Grand wooden Torii Gate */}
          <line x1="-16" y1="16" x2="-16" y2="-10" stroke={c1} strokeWidth="2.2"/>
          <line x1="16" y1="16" x2="16" y2="-10" stroke={c1} strokeWidth="2.2"/>
          <line x1="-20" y1="-8" x2="20" y2="-8" stroke={c1} strokeWidth="2.4"/>
          <line x1="-17" y1="-4" x2="17" y2="-4" stroke={c1} strokeWidth="1.4"/>
          {/* Blooming Iris flowers around pond */}
          {[-8, 0, 8].map((ix, idx) => (
            <g key={ix} transform={`translate(${ix},${4 + (idx % 2) * 3})`}>
              <line x1="0" y1="10" x2="0" y2="0" stroke={c2} strokeWidth="1"/>
              <ellipse cx="0" cy="-2" rx="3.5" ry="5" fill={c3} fillOpacity="0.65" stroke={i} strokeWidth="0.7"/>
            </g>
          ))}
          {/* Pond water */}
          <path d="M-22 17 Q-10 14 0 17 Q10 20 22 17" stroke={c2} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 11. Yurakucho & Omoide Yokocho (Yakitori Alley under Tracks) ───────────
    if (tl.includes('yurakucho') || tl.includes('omoide') || tl.includes('yokocho') || tl.includes('yakitori')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Elevated railway brick arch */}
          <path d="M-20 -4 Q0 -16 20 -4 L20 18 L-20 18 Z" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.2"/>
          <path d="M-14 18 L-14 4 Q0 -4 14 4 L14 18" stroke={i} strokeWidth="1.1"/>
          {/* Skewered Yakitori */}
          {[-6, 0, 6].map(sk => (
            <g key={sk}>
              <line x1={sk} y1="-14" x2={sk} y2="12" stroke={i} strokeWidth="0.9"/>
              {[-8, -3, 2].map(sy => (
                <ellipse key={sy} cx={sk} cy={sy} rx="3" ry="2.2" fill={c2} fillOpacity="0.7" stroke={i} strokeWidth="0.6"/>
              ))}
            </g>
          ))}
          {/* Binchotan charcoal smoke curls */}
          <path d="M-4 -14 Q-8 -22 -4 -28" stroke={f} strokeWidth="0.8"/>
          <path d="M4 -14 Q8 -22 4 -28" stroke={f} strokeWidth="0.8"/>
          {/* Red izakaya lantern */}
          <ellipse cx="-15" cy="-2" rx="3.5" ry="5.5" fill={c3} fillOpacity="0.7" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 12. Bar High Five Ginza (Ueno's Signature Diamond Cocktail) ───────────
    if (tl.includes('high five') || tl.includes('cocktail') || (tl.includes('bar') && tl.includes('ginza'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Elegant crystal cocktail coupe */}
          <path d="M-15 -6 Q0 8 15 -6 Z" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          <line x1="-15" y1="-6" x2="15" y2="-6" stroke={i} strokeWidth="0.8"/>
          {/* Thin stem & base */}
          <line x1="0" y1="5" x2="0" y2="18" stroke={i} strokeWidth="1.3"/>
          <ellipse cx="0" cy="18" rx="8" ry="2" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1"/>
          {/* Hand-carved ice diamond sphere */}
          <polygon points="0,-12 5,-7 0,-2 -5,-7" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.8"/>
          {/* Citrus twist peel */}
          <path d="M12 -8 Q18 -12 14 -4" stroke={c1} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 13. Arashio Stable Sumo Morning Practice (Yokozuna & Dohyo) ───────────
    if (tl.includes('sumo') || tl.includes('arashio') || tl.includes('stable')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Circular Sand Dohyo Ring */}
          <ellipse cx="0" cy="10" rx="18" ry="8" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.3"/>
          <ellipse cx="0" cy="10" rx="14" ry="5.5" stroke={f} strokeWidth="0.7" strokeDasharray="3,2"/>
          {/* Yokozuna Torso & Mawashi belt */}
          <path d="M-8 4 Q-12 -6 -8 -14 Q0 -16 8 -14 Q12 -6 8 4 Z" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Topknot (Chonmage) */}
          <ellipse cx="0" cy="-17" rx="3.5" ry="3" fill={i} stroke="none"/>
          <path d="M-2 -19 Q0 -24 2 -19" stroke={i} strokeWidth="1.2"/>
          {/* Thick Mawashi belt & shimenawa rope */}
          <rect x="-9" y="-2" width="18" height="6" rx="1" fill={c3} fillOpacity="0.7" stroke={i} strokeWidth="1"/>
          {/* Salt purification toss */}
          {[-6, -2, 3, 7].map(sx => <circle key={sx} cx={sx + 4} cy={-10 + sx} r="0.9" fill="white" stroke={i} strokeWidth="0.4"/>)}
        </g>
      );
    }

    // ── 14. Akihabara Electric Town & Retro Games ──────────────────────────────
    if (tl.includes('akihabara') || tl.includes('electric town') || tl.includes('super potato')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Retro Game Boy / Handheld */}
          <rect x="-12" y="-18" width="24" height="36" rx="3" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.2"/>
          {/* Dot matrix screen */}
          <rect x="-8" y="-14" width="16" height="13" rx="1" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.9"/>
          {/* Pixel sprite in screen */}
          <rect x="-3" y="-9" width="6" height="4" rx="0.5" fill={i} stroke="none"/>
          {/* D-pad */}
          <line x1="-7" y1="6" x2="-1" y2="6" stroke={i} strokeWidth="2.2"/>
          <line x1="-4" y1="3" x2="-4" y2="9" stroke={i} strokeWidth="2.2"/>
          {/* A & B buttons */}
          <circle cx="4" cy="7" r="1.8" fill={c3} stroke={i} strokeWidth="0.6"/>
          <circle cx="7" cy="4" r="1.8" fill={c3} stroke={i} strokeWidth="0.6"/>
        </g>
      );
    }

    // ── 15. GIGO Akihabara Arcade (UFO Catcher & Taiko) ────────────────────────
    if (tl.includes('gigo') || tl.includes('arcade') || tl.includes('crane')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Crane / UFO Catcher Claw */}
          <line x1="0" y1="-22" x2="0" y2="-12" stroke={i} strokeWidth="1.5"/>
          <circle cx="0" cy="-10" r="3" fill={c1} stroke={i} strokeWidth="1"/>
          {/* 3 Prongs */}
          <path d="M-3 -9 Q-10 -4 -8 2" stroke={i} strokeWidth="1.2"/>
          <path d="M3 -9 Q10 -4 8 2" stroke={i} strokeWidth="1.2"/>
          {/* Prize plush / sphere */}
          <circle cx="0" cy="8" rx="8" ry="8" fill={c2} fillOpacity="0.5" stroke={i} strokeWidth="1.1"/>
          {/* Arcade cabinet glow */}
          <rect x="-16" y="-18" width="32" height="36" rx="2" stroke={f} strokeWidth="0.8" strokeDasharray="3,2"/>
        </g>
      );
    }

    // ── 16. Kanda Yabu Soba (Slate Buckwheat Noodles & Tokkuri) ────────────────
    if (tl.includes('soba') || tl.includes('yabu') || tl.includes('kanda')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Square bamboo seiro steamer tray */}
          <rect x="-15" y="0" width="30" height="16" rx="1" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.1"/>
          {/* Slate buckwheat noodles mound */}
          <ellipse cx="0" cy="4" rx="12" ry="7" fill={c2} fillOpacity="0.45" stroke={i} strokeWidth="0.9"/>
          {[-8, -3, 2, 7].map(nx => <path key={nx} d={`M${nx} 1 Q${nx + 2} 7 ${nx + 4} 3`} stroke={i} strokeWidth="0.7"/>)}
          {/* Tokkuri dipping sauce flask & cup */}
          <path d="M12 -12 Q10 -16 13 -18 L17 -18 Q20 -16 18 -12 Q21 -8 19 -3 Q16 1 12 -3 Z" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.8"/>
          {/* Chopsticks */}
          <line x1="-18" y1="-8" x2="2" y2="12" stroke={i} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 17. Kappabashi Knife Street (Artisan Damascus Blades) ──────────────────
    if (tl.includes('knife') || tl.includes('kappabashi')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Santoku knife blade with Damascus ripples */}
          <path d="M-18 4 L12 -8 Q20 -10 20 -4 Q18 2 12 3 L-18 8 Z" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          <path d="M-10 1 Q-4 -2 2 0 Q8 2 14 -3" stroke={f} strokeWidth="0.5"/>
          <path d="M-12 4 Q-6 2 0 3 Q6 5 12 0" stroke={f} strokeWidth="0.5"/>
          {/* Traditional wooden handle & rivets */}
          <rect x="-20" y="2" width="10" height="8" rx="1.5" fill={c1} fillOpacity="0.7" stroke={i} strokeWidth="1"/>
          {[-17, -14, -11].map(rx => <circle key={rx} cx={rx} cy="6" r="0.8" fill={i} stroke="none"/>)}
          {/* Whetstone base */}
          <rect x="-14" y="14" width="28" height="6" rx="0.5" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 18. Nekorobi Cat Café Asakusa ─────────────────────────────────────────
    if (tl.includes('cat') || tl.includes('nekorobi') || tl.includes('café') || tl.includes('cafe')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Curled sleeping cat body */}
          <ellipse cx="0" cy="4" rx="14" ry="10" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          {/* Head & ears */}
          <circle cx="8" cy="0" r="6" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          <polygon points="6,-5 9,-11 12,-4" fill={c2} stroke={i} strokeWidth="0.8"/>
          <polygon points="11,-4 14,-10 16,-3" fill={c2} stroke={i} strokeWidth="0.8"/>
          {/* Sleeping eye arc */}
          <path d="M8 0 Q10 2 12 0" stroke={i} strokeWidth="0.9"/>
          {/* Curled tail */}
          <path d="M-12 6 Q-18 2 -14 -4 Q-10 -4 -10 0" stroke={i} strokeWidth="1.2"/>
          {/* Whiskers */}
          <line x1="12" y1="2" x2="18" y2="1" stroke={i} strokeWidth="0.6"/>
          <line x1="12" y1="4" x2="18" y2="5" stroke={i} strokeWidth="0.6"/>
        </g>
      );
    }

    // ── 19. Tempura Daikokuya Asakusa ─────────────────────────────────────────
    if (tl.includes('tempura') || tl.includes('daikokuya')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Giant Crispy Battered Tiger Prawn */}
          <path d="M-12 12 Q-4 4 6 -2 Q14 -6 18 -14 Q14 -12 10 -6 Q2 2 -8 10 Z" fill={c1} fillOpacity="0.55" stroke={i} strokeWidth="1.2"/>
          {/* Prawn tail fan */}
          <path d="M18 -14 L22 -19 L19 -13 L23 -16" stroke={c3} strokeWidth="1.1"/>
          {/* Tempura crunchy texture */}
          {[-6, 0, 6].map(tx => <line key={tx} x1={tx} y1={2 - tx * 0.5} x2={tx + 3} y2={4 - tx * 0.5} stroke={f} strokeWidth="0.5"/>)}
          {/* Dipping sauce bowl with tensuyu & daikon */}
          <path d="M-18 8 Q-12 4 -6 8 Q-4 14 -12 14 Q-20 14 -18 8 Z" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 20. Cotton Club Marunouchi (Live Jazz & Brass) ─────────────────────────
    if (tl.includes('cotton club') || (tl.includes('jazz') && tl.includes('marunouchi'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Brass Saxophone silhouette */}
          <path d="M-8 -18 L-8 6 Q-8 14 0 14 Q8 14 8 6 L8 -2 Q8 -6 14 -6 Q18 -6 18 0 Q18 8 10 10" stroke={i} strokeWidth="1.3" fill={c1} fillOpacity="0.4"/>
          {/* Sax horn bell */}
          <ellipse cx="14" cy="-4" rx="4" ry="7" fill={c2} fillOpacity="0.6" stroke={i} strokeWidth="1"/>
          {/* Musical floating notes */}
          <path d="M-12 -6 L-12 -14 L-4 -16 L-4 -8" stroke={c3} strokeWidth="1"/>
          <ellipse cx="-13" cy="-5" rx="2" ry="1.5" fill={c3} stroke="none"/>
          <ellipse cx="-5" cy="-7" rx="2" ry="1.5" fill={c3} stroke="none"/>
        </g>
      );
    }

    // ── 21. Seiko Museum & Vintage Watches (Komehyo Shinjuku) ─────────────────
    if (tl.includes('seiko') || tl.includes('watch') || tl.includes('komehyo')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Precision watch case */}
          <circle cx="0" cy="0" r="14" fill={c2} fillOpacity="0.2" stroke={i} strokeWidth="1.4"/>
          <circle cx="0" cy="0" r="11" stroke={i} strokeWidth="0.7"/>
          {/* Hour markers */}
          {[0, 90, 180, 270].map(a => {
            const rad = (a * Math.PI) / 180;
            return (
              <line key={a} x1={(Math.cos(rad) * 7).toFixed(1)} y1={(Math.sin(rad) * 7).toFixed(1)}
                x2={(Math.cos(rad) * 10.5).toFixed(1)} y2={(Math.sin(rad) * 10.5).toFixed(1)} stroke={i} strokeWidth="1.4"/>
            );
          })}
          {/* Hands & Tourbillon balance */}
          <line x1="0" y1="2" x2="0" y2="-7" stroke={i} strokeWidth="1.4"/>
          <line x1="0" y1="2" x2="5" y2="-2" stroke={i} strokeWidth="1"/>
          <circle cx="0" cy="4" r="3" fill={c1} fillOpacity="0.5" stroke={i} strokeWidth="0.6"/>
          {/* Strap brackets */}
          <rect x="-5" y="-20" width="10" height="6" rx="1" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="0.8"/>
          <rect x="-5" y="14" width="10" height="6" rx="1" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 22. Rengatei Ginza (Original Omurice & Demi-Glace) ─────────────────────
    if (tl.includes('omurice') || tl.includes('rengatei')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Oval porcelain serving dish */}
          <ellipse cx="0" cy="8" rx="18" ry="9" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          {/* Silky Golden Omelette Dome */}
          <ellipse cx="0" cy="4" rx="13" ry="7.5" fill={c2} fillOpacity="0.65" stroke={i} strokeWidth="1.2"/>
          {/* Center cut slice */}
          <path d="M-10 4 Q0 1 10 4" stroke={i} strokeWidth="0.9"/>
          {/* Rich demi-glace sauce drizzle */}
          <path d="M-6 0 Q0 -3 6 0 Q10 4 4 8 Q-2 10 -6 0 Z" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="0.8"/>
          {/* Silver fork */}
          <line x1="-16" y1="-8" x2="-8" y2="12" stroke={i} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 23. Yasukuni Shrine & Yushukan (Memorial & Zero Fighter) ──────────────
    if (tl.includes('yasukuni') || tl.includes('yushukan')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Grand Bronze Torii Gate */}
          <line x1="-16" y1="16" x2="-16" y2="-2" stroke={i} strokeWidth="1.8"/>
          <line x1="16" y1="16" x2="16" y2="-2" stroke={i} strokeWidth="1.8"/>
          <line x1="-20" y1="0" x2="20" y2="0" stroke={i} strokeWidth="2"/>
          {/* Mitsubishi Zero fighter silhouette above */}
          <path d="M-10 -14 Q0 -18 10 -14 Q5 -11 0 -11 Q-5 -11 -10 -14 Z" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          <line x1="0" y1="-20" x2="0" y2="-8" stroke={i} strokeWidth="1.1"/>
          <circle cx="-4" cy="-14" r="1.5" fill={c3} stroke="none"/>
          <circle cx="4" cy="-14" r="1.5" fill={c3} stroke="none"/>
        </g>
      );
    }

    // ── 24. Pachinko Parlour Kabukicho ────────────────────────────────────────
    if (tl.includes('pachinko')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Pachinko frame & pins */}
          <rect x="-14" y="-18" width="28" height="36" rx="2" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.2"/>
          {/* Pin grid array */}
          {[-8, -3, 2, 7].map(px => (
            [-10, -4, 2, 8].map(py => (
              <circle key={`${px}-${py}`} cx={px} cy={py} r="0.6" fill={i} stroke="none"/>
            ))
          ))}
          {/* Cascading metallic balls */}
          {[-6, 0, 5].map((bx, bi) => (
            <circle key={bx} cx={bx} cy={-12 + bi * 8} r="2" fill={c2} fillOpacity="0.8" stroke={i} strokeWidth="0.6"/>
          ))}
          {/* Winning pocket */}
          <path d="M-4 12 Q0 16 4 12" stroke={c3} strokeWidth="1.5"/>
        </g>
      );
    }

    // ── 25. Kabukicho & Golden Gai (Neon & Tiny 6-Seat Bars) ───────────────────
    if (tl.includes('kabukicho') || tl.includes('golden gai')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Iconic Kabukicho red gateway arch */}
          <rect x="-16" y="-16" width="32" height="24" rx="2" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.3"/>
          <rect x="-12" y="-12" width="24" height="16" rx="1" fill={c2} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
          {/* Golden Gai narrow bar doorway */}
          <rect x="-10" y="6" width="8" height="14" rx="0.5" stroke={i} strokeWidth="1"/>
          <rect x="2" y="6" width="8" height="14" rx="0.5" stroke={i} strokeWidth="1"/>
          {/* Glowing lantern */}
          <ellipse cx="0" cy="0" rx="3" ry="5" fill={c3} fillOpacity="0.8" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 26. Nezu Museum Gardens (Bamboo Path & Irises) ────────────────────────
    if (tl.includes('nezu')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Bamboo wall & strolling path */}
          {[-16, -10, 10, 16].map(bx => (
            <g key={bx}>
              <line x1={bx} y1="-16" x2={bx} y2="16" stroke={c2} strokeWidth="1.6"/>
              {[-8, 0, 8].map(by => <line key={by} x1={bx - 2} y1={by} x2={bx + 2} y2={by} stroke={i} strokeWidth="0.6"/>)}
            </g>
          ))}
          {/* Traditional stone garden lantern (Ishidoro) */}
          <rect x="-4" y="-8" width="8" height="6" rx="0.5" fill={c1} fillOpacity="0.6" stroke={i} strokeWidth="1"/>
          <path d="M-6 -8 L0 -14 L6 -8 Z" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          <rect x="-2" y="-2" width="4" height="16" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="0.9"/>
          {/* Stepping stone path */}
          <ellipse cx="0" cy="18" rx="6" ry="2.5" fill={f} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 27. Shibuya Scramble Crossing ─────────────────────────────────────────
    if (tl.includes('shibuya') || tl.includes('scramble')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Diagonal pedestrian zebra crossing stripes */}
          {[-12, -6, 0, 6, 12].map(lx => (
            <line key={lx} x1={lx - 6} y1="-12" x2={lx + 6} y2="16" stroke={c2} strokeWidth="2.8" strokeOpacity="0.6"/>
          ))}
          {/* Bustling crowd dots */}
          {[[-8, -2], [-2, 4], [4, -4], [8, 6], [0, 12]].map(([cx, cy], ci) => (
            <circle key={ci} cx={cx} cy={cy} r="1.8" fill={c1} stroke={i} strokeWidth="0.6"/>
          ))}
          {/* Towering neon billboards */}
          <rect x="-18" y="-20" width="8" height="16" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
          <rect x="10" y="-22" width="9" height="18" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 28. Nakamura-ya Shinjuku (Historic 1927 Curry) ────────────────────────
    if (tl.includes('curry') || tl.includes('nakamura')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Classic stainless Aladdin curry gravy boat */}
          <path d="M-12 4 Q-16 -4 -6 -6 Q6 -8 16 -2 Q20 2 12 6 Q0 8 -12 4 Z" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Spout pouring aromatic curry */}
          <path d="M16 -2 Q22 4 18 10" stroke={c3} strokeWidth="1.5"/>
          {/* Steamed rice mound */}
          <ellipse cx="-2" cy="12" rx="14" ry="7" fill="white" fillOpacity="0.7" stroke={i} strokeWidth="1"/>
          {/* Fukujinzuke red pickles */}
          <ellipse cx="6" cy="10" rx="3" ry="1.5" fill={c2} stroke="none"/>
        </g>
      );
    }

    // ── 29. Shinjuku Gyoen National Garden ────────────────────────────────────
    if (tl.includes('shinjuku gyoen') || (tl.includes('gyoen') && tl.includes('shinjuku'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Traditional teahouse pavilion & wisteria trellis */}
          <path d="M-16 -4 L0 -14 L16 -4" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.2"/>
          <rect x="-12" y="-4" width="24" height="14" fill={c2} fillOpacity="0.2" stroke={i} strokeWidth="1"/>
          {/* Scenic arched wooden bridge */}
          <path d="M-18 14 Q0 6 18 14" stroke={c3} strokeWidth="1.8"/>
          {/* Garden pond reflection & weeping branches */}
          <path d="M-20 18 Q0 15 20 18" stroke={c2} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 30. Shinjuku Jazz Kissa & Listening Bar (Vinyl & Whisky) ──────────────
    if (tl.includes('jazz') || tl.includes('kissa') || tl.includes('vinyl') || tl.includes('listening bar')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Turntable & spinning vinyl LP */}
          <circle cx="-6" cy="0" r="14" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.3"/>
          {[5, 8, 11].map(r => <circle key={r} cx="-6" cy="0" r={r} stroke={i} strokeWidth="0.4" strokeOpacity="0.6"/>)}
          <circle cx="-6" cy="0" r="3" fill={c1} stroke={i} strokeWidth="0.7"/>
          {/* Turntable tonearm */}
          <line x1="8" y1="-14" x2="3" y2="4" stroke={i} strokeWidth="1.3"/>
          <circle cx="8" cy="-14" r="2.5" fill={c2} stroke={i} strokeWidth="0.8"/>
          {/* Whisky tumbler with spherical ice */}
          <rect x="10" y="2" width="9" height="12" rx="1" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.9"/>
          <circle cx="14.5" cy="8" r="3" fill="white" fillOpacity="0.7" stroke={i} strokeWidth="0.5"/>
        </g>
      );
    }

    // ── 31. Gyoza Standing Bar (Pan-Fried with Crispy Skirt) ───────────────────
    if (tl.includes('gyoza')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Cast iron pan / plate */}
          <ellipse cx="0" cy="8" rx="18" ry="9" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.1"/>
          {/* Row of 3 crispy-bottomed pleated gyoza */}
          {[-8, 0, 8].map(gx => (
            <g key={gx}>
              <path d={`M${gx - 5} 4 Q${gx} -4 ${gx + 5} 4 Q${gx + 3} 9 ${gx - 3} 9 Z`} fill={c2} fillOpacity="0.7" stroke={i} strokeWidth="1"/>
              {/* Pleats on top */}
              <line x1={gx - 2} y1="-1" x2={gx - 1} y2="3" stroke={i} strokeWidth="0.6"/>
              <line x1={gx + 2} y1="-1" x2={gx + 1} y2="3" stroke={i} strokeWidth="0.6"/>
            </g>
          ))}
          {/* Crispy golden lace skirt */}
          <path d="M-14 8 Q0 12 14 8" stroke={c3} strokeWidth="1.4" strokeDasharray="3,1"/>
        </g>
      );
    }

    // ── 32. Hakone Open-Air Museum (Henry Moore Sculptures) ───────────────────
    if (tl.includes('open-air') || (tl.includes('museum') && tl.includes('hakone'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Monumental abstract sculpture */}
          <path d="M-12 14 Q-16 2 -10 -6 Q-4 -14 2 -10 Q8 -4 4 6 Q0 14 2 16" fill={c1} fillOpacity="0.45" stroke={i} strokeWidth="1.3"/>
          <circle cx="8" cy="-4" r="7" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1"/>
          {/* Stone pedestal */}
          <rect x="-14" y="14" width="28" height="5" rx="0.5" fill={c3} fillOpacity="0.5" stroke={i} strokeWidth="0.9"/>
          {/* Surrounding mountain ridge */}
          <path d="M-22 18 L-14 10 L-4 14 L8 6 L18 12 L22 18" stroke={f} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 33. Gora Kadan Morning Onsen (Rotenburo Mist) ─────────────────────────
    if (tl.includes('onsen') || tl.includes('bath') || tl.includes('springs')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Natural stone outdoor onsen bath */}
          <ellipse cx="0" cy="8" rx="17" ry="8" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.3"/>
          <ellipse cx="0" cy="8" rx="13" ry="5.5" stroke={f} strokeWidth="0.6" strokeDasharray="2,2"/>
          {/* Rising hot mineral steam curls */}
          {[-8, -2, 4, 10].map(sx => (
            <path key={sx} d={`M${sx} 4 Q${sx - 4} -4 ${sx} -12`} stroke={f} strokeWidth="0.9"/>
          ))}
          {/* Cedar wooden bucket & towel */}
          <rect x="10" y="0" width="7" height="6" rx="0.5" fill={c1} fillOpacity="0.6" stroke={i} strokeWidth="0.8"/>
          {/* Distant morning mountain */}
          <path d="M-16 -8 L-8 -18 L0 -8" stroke={f} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 34. Owakudani Volcanic Vents & Black Eggs (Kuro-tamago) ────────────────
    if (tl.includes('owakudani') || tl.includes('volcanic')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Volcanic crater ridge */}
          <path d="M-22 12 Q-12 4 0 8 Q12 0 22 8" stroke={i} strokeWidth="1.2"/>
          {/* Sulfur steam plumes */}
          {[-10, 0, 10].map(vx => (
            <path key={vx} d={`M${vx} 8 Q${vx - 3} 0 ${vx} -8 Q${vx + 3} -16 ${vx} -22`} stroke={c3} strokeWidth="1.1"/>
          ))}
          {/* Volcanic black eggs (Kuro-tamago) in wire basket */}
          {[-5, 0, 5].map((ex, ei) => (
            <ellipse key={ex} cx={ex} cy={14 - ei * 2} rx="3.5" ry="4.5" fill="#1a1410" stroke={i} strokeWidth="0.8"/>
          ))}
          {/* Mt Fuji on horizon */}
          <path d="M8 -8 L15 -20 L22 -8" fill={f} fillOpacity="0.25" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 35. Nakanoshima Riverside Walk Osaka ──────────────────────────────────
    if (tl.includes('nakanoshima') || (tl.includes('riverside') && tl.includes('osaka'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* River stone arch bridge */}
          <path d="M-22 6 Q0 -4 22 6" stroke={i} strokeWidth="1.4"/>
          {[-14, -6, 2, 10, 18].map(bx => <line key={bx} x1={bx} y1="6" x2={bx} y2="12" stroke={i} strokeWidth="0.8"/>)}
          {/* Flowing river reflections */}
          <path d="M-22 14 Q-8 11 0 14 Q10 17 22 14" stroke={c2} strokeWidth="1.2"/>
          <path d="M-22 18 Q-8 15 0 18 Q10 21 22 18" stroke={c2} strokeWidth="0.6"/>
          {/* Riverside willows & lanterns */}
          <path d="M-16 4 Q-20 -4 -16 -12" stroke={c1} strokeWidth="1"/>
        </g>
      );
    }

    // ── 36. Kushikatsu Daruma Shinsekai (No Double Dipping!) ──────────────────
    if (tl.includes('kushikatsu') || tl.includes('daruma') || tl.includes('shinsekai')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Communal metal sauce vat */}
          <rect x="2" y="-2" width="16" height="16" rx="1.5" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          <line x1="4" y1="2" x2="16" y2="2" stroke={f} strokeWidth="0.5"/>
          {/* Golden breaded skewers */}
          {[-12, -7, -2].map((kx, ki) => (
            <g key={kx}>
              <line x1={kx} y1="-18" x2={kx} y2="10" stroke={i} strokeWidth="1"/>
              <ellipse cx={kx} cy={-8 + ki * 4} rx="3" ry="4" fill={c2} fillOpacity="0.8" stroke={i} strokeWidth="0.7"/>
            </g>
          ))}
          {/* Raw green cabbage wedge */}
          <path d="M-18 6 Q-14 0 -8 4 Q-6 10 -12 12 Z" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 37. Rokko Kokusai Golf Club (Kobe Panoramic Course) ───────────────────
    if (tl.includes('golf') || tl.includes('rokko')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Rolling fairway on mountain ridge */}
          <path d="M-22 10 Q-8 2 4 6 Q14 10 22 4" stroke={i} strokeWidth="1.2"/>
          <path d="M-22 16 Q0 10 22 14" stroke={f} strokeWidth="0.7"/>
          {/* Flagstick & fluttering pin flag */}
          <line x1="8" y1="-16" x2="8" y2="8" stroke={i} strokeWidth="1.1"/>
          <polygon points="8,-16 18,-11 8,-6" fill={c1} stroke={i} strokeWidth="0.8"/>
          {/* Golf ball near hole */}
          <circle cx="3" cy="7" r="1.8" fill="white" stroke={i} strokeWidth="0.6"/>
          {/* Driver club */}
          <line x1="-14" y1="-16" x2="2" y2="7" stroke={i} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 38. Kobe Kitano District & Weathercock House ──────────────────────────
    if (tl.includes('kitano') || tl.includes('nankinmachi')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* European Victorian brick residence (Kazamidori-no-Yakata) */}
          <rect x="-14" y="-4" width="28" height="20" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          <polygon points="-16,-4 0,-16 16,-4" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Weathercock rooster on spire */}
          <line x1="0" y1="-16" x2="0" y2="-24" stroke={i} strokeWidth="1"/>
          <path d="M-3 -22 Q0 -26 4 -22 Q2 -20 0 -22" fill={c3} stroke={i} strokeWidth="0.7"/>
          {/* Steamed pork bun from Chinatown */}
          <ellipse cx="12" cy="14" rx="4.5" ry="3" fill="white" fillOpacity="0.8" stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 39. Kobe Beef Teppanyaki Misono (Sizzling A5 Wagyu) ───────────────────
    if (tl.includes('kobe beef') || tl.includes('teppanyaki') || tl.includes('misono') || tl.includes('wagyu')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Heavy iron teppan griddle */}
          <rect x="-20" y="8" width="40" height="5" rx="0.5" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.1"/>
          {/* Marbled A5 Wagyu beef cubes */}
          {[-10, -2, 6].map(bx => (
            <rect key={bx} x={bx} y="0" width="6" height="6" rx="0.8" fill={c2} fillOpacity="0.75" stroke={i} strokeWidth="0.8"/>
          ))}
          {/* Crispy golden garlic chips */}
          {[-8, 0, 8].map(gx => <ellipse key={gx} cx={gx} cy="-4" rx="2.2" ry="1.2" fill={c3} stroke={i} strokeWidth="0.5"/>)}
          {/* Chef's metal spatula */}
          <line x1="16" y1="-12" x2="11" y2="4" stroke={i} strokeWidth="1.2"/>
          <rect x="8" y="2" width="7" height="4" rx="0.5" fill={c1} fillOpacity="0.5" stroke={i} strokeWidth="0.7" transform="rotate(-30,11,4)"/>
        </g>
      );
    }

    // ── 40. Suntory Yamazaki Distillery (Copper Stills & Casks) ───────────────
    if (tl.includes('suntory') || tl.includes('yamazaki') || tl.includes('distillery')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Majestic Copper Swan-Neck Pot Still */}
          <path d="M-14 16 Q-18 10 -16 4 Q-12 -2 -8 0 Q-4 2 -6 8 Q-4 16 -6 16 Z" fill={c1} fillOpacity="0.5" stroke={i} strokeWidth="1.2"/>
          <path d="M-10 2 Q-6 -6 -6 -14 Q-4 -18 4 -16" stroke={i} strokeWidth="1.1"/>
          {/* Charred White Oak Whisky Barrel */}
          <ellipse cx="10" cy="6" rx="8" ry="10" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.1"/>
          {[-4, 0, 4].map(by => <line key={by} x1="2" y1={6 + by} x2="18" y2={6 + by} stroke={f} strokeWidth="0.5"/>)}
          {/* Tasting glass */}
          <path d="M-18 -4 L-16 4 L-10 4 L-8 -4 Z" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 41. Kuromon Ichiba Market Osaka ───────────────────────────────────────
    if (tl.includes('kuromon') || tl.includes('ichiba') || tl.includes('market')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Market arcade glass roof */}
          <path d="M-22 -4 Q0 -12 22 -4" stroke={i} strokeWidth="1.3"/>
          <line x1="-20" y1="-3" x2="-20" y2="18" stroke={i} strokeWidth="0.8"/>
          <line x1="20" y1="-3" x2="20" y2="18" stroke={i} strokeWidth="0.8"/>
          {/* Giant hanging market lantern */}
          <ellipse cx="0" cy="0" rx="6" ry="8" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="1"/>
          {/* Fresh Uni (Sea Urchin in shell) */}
          <circle cx="-10" cy="12" r="5" fill={c1} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
          {[0, 60, 120, 180, 240, 300].map(a => {
            const rad = (a * Math.PI) / 180;
            return <line key={a} x1={-10 + Math.cos(rad) * 4} y1={12 + Math.sin(rad) * 4} x2={-10 + Math.cos(rad) * 7} y2={12 + Math.sin(rad) * 7} stroke={i} strokeWidth="0.6"/>;
          })}
        </g>
      );
    }

    // ── 42. Fukutaro Okonomiyaki Osaka ────────────────────────────────────────
    if (tl.includes('okonomiyaki') || tl.includes('fukutaro')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Sizzling cabbage pancake */}
          <ellipse cx="0" cy="6" rx="15" ry="10" fill={c1} fillOpacity="0.45" stroke={i} strokeWidth="1.2"/>
          {/* Japanese mayo lattice */}
          <path d="M-10 4 Q-5 0 0 4 Q5 8 10 4" stroke="white" strokeWidth="1.4" fill="none"/>
          <path d="M-10 8 Q-5 4 0 8 Q5 12 10 8" stroke="white" strokeWidth="1.4" fill="none"/>
          {/* Dancing bonito flakes (Katsuobushi) */}
          {[[-6, 2], [0, -2], [6, 2]].map(([bx, by], bi) => (
            <path key={bi} d={`M${bx - 3} ${by} Q${bx} ${by - 4} ${bx + 3} ${by}`} stroke={c2} strokeWidth="0.9"/>
          ))}
          {/* Metal teko spatula */}
          <line x1="16" y1="-8" x2="10" y2="8" stroke={i} strokeWidth="1.3"/>
          <rect x="8" y="6" width="7" height="4" rx="0.5" fill={c3} stroke={i} strokeWidth="0.7" transform="rotate(-30,11,8)"/>
        </g>
      );
    }

    // ── 43. Nara: Todai-ji Daibutsu & Bowing Sika Deer ────────────────────────
    if (tl.includes('nara') || tl.includes('todai-ji') || tl.includes('deer')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Sika Deer with majestic antlers */}
          <ellipse cx="-8" cy="6" rx="7" ry="5.5" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.1"/>
          <circle cx="-8" cy="-6" r="3.5" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          {/* Antlers */}
          <path d="M-10 -9 L-14 -18 M-12 -14 L-8 -15" stroke={i} strokeWidth="0.9"/>
          <path d="M-6 -9 L-3 -17 M-5 -13 L-1 -14" stroke={i} strokeWidth="0.9"/>
          {/* Todai-ji Great Buddha Hall roofline */}
          <polygon points="2,-4 14,-14 26,-4" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          <rect x="4" y="-4" width="20" height="16" fill={c2} fillOpacity="0.2" stroke={i} strokeWidth="1"/>
          <circle cx="14" cy="2" r="3" fill={c3} fillOpacity="0.7" stroke="none"/>
        </g>
      );
    }

    // ── 44. Dotonbori Canal Walk (Glico Man & Neon) ───────────────────────────
    if (tl.includes('dotonbori')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Glico Running Man silhouette */}
          <circle cx="-10" cy="-14" r="3" fill={c1} stroke={i} strokeWidth="0.9"/>
          <line x1="-10" y1="-11" x2="-10" y2="-3" stroke={i} strokeWidth="1.2"/>
          <path d="M-10 -9 L-16 -5 M-10 -9 L-4 -5" stroke={i} strokeWidth="1.1"/>
          <path d="M-10 -3 L-15 4 M-10 -3 L-5 2" stroke={i} strokeWidth="1.1"/>
          {/* Giant mechanical crab claw */}
          <path d="M6 -10 Q14 -14 18 -8 Q16 -4 10 -6 Z" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="0.9"/>
          <path d="M12 -6 Q18 -2 16 2" stroke={i} strokeWidth="0.9"/>
          {/* Canal water with neon reflections */}
          <path d="M-22 14 Q-8 11 0 14 Q10 17 22 14" stroke={c2} strokeWidth="1.2"/>
          <line x1="-12" y1="16" x2="-6" y2="20" stroke={c1} strokeWidth="0.8"/>
          <line x1="4" y1="16" x2="10" y2="20" stroke={c3} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 45. Osaka Castle & Nishinomaru Garden ─────────────────────────────────
    if (tl.includes('osaka castle') || tl.includes('nishinomaru')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 3-Tier Main Keep */}
          <rect x="-14" y="6" width="28" height="10" fill={c2} fillOpacity="0.3" stroke={i} strokeWidth="1"/>
          <rect x="-11" y="0" width="22" height="8" fill={c2} fillOpacity="0.25" stroke={i} strokeWidth="0.9"/>
          <rect x="-8" y="-6" width="16" height="8" fill={c2} fillOpacity="0.2" stroke={i} strokeWidth="0.8"/>
          {/* Curved gabled roofs */}
          <path d="M-16 6 L0 0 L16 6" fill={c1} fillOpacity="0.45" stroke={i} strokeWidth="1.1"/>
          <path d="M-13 0 L0 -6 L13 0" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          <path d="M-10 -6 L0 -12 L10 -6" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="0.9"/>
          {/* Golden Shachihoko fish ornament */}
          <path d="M-8 -12 Q-10 -16 -6 -14" stroke={c3} strokeWidth="1"/>
          <path d="M8 -12 Q10 -16 6 -14" stroke={c3} strokeWidth="1"/>
          {/* Stone moat foundation */}
          <path d="M-20 18 L-16 12 L16 12 L20 18" fill={c3} fillOpacity="0.3" stroke={i} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 46. Amerika-mura Shinsaibashi ────────────────────────────────────────
    if (tl.includes('amerika') || tl.includes('shinsaibashi')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Vintage American Denim Jacket */}
          <path d="M-12 -12 L-4 -16 L4 -16 L12 -12 L16 -4 L10 0 L10 12 L-10 12 L-10 0 L-16 -4 Z" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Collar & brass buttons */}
          <path d="M-4 -16 L0 -10 L4 -16" stroke={i} strokeWidth="1"/>
          {[-4, 2, 8].map(by => <circle key={by} cx="0" cy={by} r="0.8" fill={c3} stroke="none"/>)}
          {/* Peace on Earth / street art motif */}
          <circle cx="0" cy="18" r="3.5" stroke={c2} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 47. Wanaka Takoyaki Shinsaibashi ──────────────────────────────────────
    if (tl.includes('takoyaki') || tl.includes('wanaka')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Traditional wooden boat tray */}
          <path d="M-18 10 Q0 16 18 10 L16 4 Q0 10 -16 4 Z" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1"/>
          {/* 3 Hot Takoyaki spheres */}
          {[-10, 0, 10].map(tx => (
            <g key={tx}>
              <circle cx={tx} cy="2" r="5.5" fill={c2} fillOpacity="0.75" stroke={i} strokeWidth="1.1"/>
              {/* Octopus piece core */}
              <circle cx={tx} cy="2" r="1.5" fill={c3} stroke="none"/>
            </g>
          ))}
          {/* Dancing bonito flakes & steam */}
          <path d="M-8 -6 Q-4 -12 0 -6" stroke={c3} strokeWidth="0.9"/>
          <path d="M2 -6 Q6 -12 10 -6" stroke={c3} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 48. Hanshin Tigers at Koshien Stadium (Baseball Frenzy) ───────────────
    if (tl.includes('hanshin') || tl.includes('koshien') || tl.includes('baseball') || tl.includes('tigers')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Crossed wooden baseball bats */}
          <line x1="-16" y1="16" x2="16" y2="-12" stroke={i} strokeWidth="1.4"/>
          <line x1="16" y1="16" x2="-16" y2="-12" stroke={i} strokeWidth="1.4"/>
          {/* Official baseball with red seams */}
          <circle cx="0" cy="0" r="8" fill="white" stroke={i} strokeWidth="1.2"/>
          <path d="M-4 -6 Q-2 0 -4 6" stroke={c3} strokeWidth="0.9"/>
          <path d="M4 -6 Q2 0 4 6" stroke={c3} strokeWidth="0.9"/>
          {/* Hanshin Tigers striped cheer horn / jet balloon */}
          <path d="M-8 -16 L-14 -22 L-10 -24 L-4 -18 Z" fill={c2} fillOpacity="0.8" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 49. Sanjusangen-do (1,001 Gilded Kannon Statues) ───────────────────────
    if (tl.includes('sanjusangen') || tl.includes('kannon')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Long wooden temple hall facade */}
          <rect x="-20" y="2" width="40" height="14" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          <path d="M-22 2 L0 -8 L22 2" stroke={i} strokeWidth="1.2"/>
          {/* Serried ranks of golden Kannon halos */}
          {[-12, -6, 0, 6, 12].map(kx => (
            <g key={kx}>
              <circle cx={kx} cy="-1" r="3.5" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="0.7"/>
              <ellipse cx={kx} cy="7" rx="2" ry="4" fill={c3} fillOpacity="0.5" stroke="none"/>
            </g>
          ))}
        </g>
      );
    }

    // ── 50. Higashiyama: Sannen-zaka, Ninenzaka & Yasaka Pagoda ───────────────
    if (tl.includes('sannen') || tl.includes('ninenzaka') || (tl.includes('higashiyama') && !tl.includes('obanzai'))) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Five-Story Yasaka Pagoda silhouette */}
          {[0, 1, 2, 3, 4].map(tier => (
            <g key={tier}>
              <rect x={-8 + tier * 1.5} y={-18 + tier * 6.5} width={16 - tier * 3} height={5.5} fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="0.8"/>
              <path d={`M${-10 + tier * 1.5} ${-18 + tier * 6.5} L0 ${-22 + tier * 6.5} L${10 - tier * 1.5} ${-18 + tier * 6.5}`} fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.9"/>
            </g>
          ))}
          <line x1="0" y1="-22" x2="0" y2="-26" stroke={i} strokeWidth="0.9"/>
          {/* Sloping stone-paved machiya street */}
          <path d="M-22 18 L22 12" stroke={i} strokeWidth="1.2"/>
          {[-14, -6, 4, 14].map(sx => <ellipse key={sx} cx={sx} cy={16 - sx * 0.15} rx="3" ry="1.5" fill={f} stroke={i} strokeWidth="0.5"/>)}
        </g>
      );
    }

    // ── 51. Fushimi Inari Taisha (Endless Torii Tunnel & Kitsune) ──────────────
    if (tl.includes('fushimi inari') || tl.includes('inari')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Receding tunnel of vermillion Torii Gates */}
          {[-8, -4, 0].map((tz, idx) => {
            const w = 18 - idx * 4;
            const h = 24 - idx * 5;
            return (
              <g key={tz}>
                <line x1={-w} y1={h - 10} x2={-w} y2={-h + 10} stroke={c3} strokeWidth={1.8 - idx * 0.3}/>
                <line x1={w} y1={h - 10} x2={w} y2={-h + 10} stroke={c3} strokeWidth={1.8 - idx * 0.3}/>
                <line x1={-w - 3} y1={-h + 12} x2={w + 3} y2={-h + 12} stroke={c3} strokeWidth={2 - idx * 0.3}/>
              </g>
            );
          })}
          {/* Stone Kitsune fox messenger holding key */}
          <path d="M-14 10 Q-16 6 -14 2 Q-10 0 -8 4 Q-6 10 -10 12 Z" fill={c1} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 52. Obanzai Kyoto Home Cooking ────────────────────────────────────────
    if (tl.includes('obanzai')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Lacquered service tray */}
          <rect x="-20" y="8" width="40" height="5" rx="1" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1"/>
          {/* Trio of handcrafted ceramic small bowls */}
          {[-12, 0, 12].map(bx => (
            <g key={bx}>
              <path d={`M${bx - 5} 8 Q${bx - 6} 2 ${bx - 4} -2 Q${bx} -4 ${bx + 4} -2 Q${bx + 6} 2 ${bx + 5} 8 Z`} fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
              {/* Seasonal simmered dish garnish */}
              <circle cx={bx} cy="2" r="1.5" fill={c3} stroke="none"/>
            </g>
          ))}
          {/* Bamboo chopsticks */}
          <line x1="-16" y1="4" x2="16" y2="4" stroke={i} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 53. Ginkaku-ji Silver Pavilion & Kogetsudai Sand Cone ─────────────────
    if (tl.includes('ginkaku') || tl.includes('silver pavilion')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Two-tiered Silver Pavilion */}
          <rect x="-12" y="2" width="24" height="12" fill={c2} fillOpacity="0.3" stroke={i} strokeWidth="1.1"/>
          <rect x="-9" y="-7" width="18" height="10" fill={c2} fillOpacity="0.25" stroke={i} strokeWidth="1"/>
          <path d="M-14 2 L0 -4 L14 2" stroke={i} strokeWidth="1.1"/>
          <path d="M-11 -7 L0 -13 L11 -7" stroke={i} strokeWidth="0.9"/>
          {/* Kogetsudai Moon-viewing sand cone */}
          <polygon points="-22,14 -18,2 -14,14" fill={c1} fillOpacity="0.55" stroke={i} strokeWidth="1"/>
          <path d="M-20 14 Q-18 6 -16 14" stroke={f} strokeWidth="0.6"/>
          {/* Moss garden pond */}
          <path d="M-12 16 Q0 19 14 16" stroke={c3} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 54. Philosopher's Path (Tetsugaku-no-Michi Canal) ──────────────────────
    if (tl.includes('philosopher')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Stone canal path */}
          {[-14, -7, 0, 7, 14].map(sx => (
            <ellipse key={sx} cx={sx} cy={12} rx="4" ry="2" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="0.7"/>
          ))}
          {/* Flowing stone canal alongside */}
          <path d="M-20 17 Q-8 14 0 17 Q10 20 20 17" stroke={c3} strokeWidth="1.2"/>
          {/* Overhanging cherry & hydrangea boughs */}
          <path d="M-16 10 L-16 -6 L-22 -14 M-16 -6 L-8 -12" stroke={i} strokeWidth="1.2"/>
          <path d="M12 8 L12 -6 L18 -16 M12 -6 L4 -12" stroke={i} strokeWidth="1.2"/>
          {/* Blossoms */}
          {[[-20, -14], [-8, -12], [18, -16], [4, -12]].map(([bx, by], bi) => (
            <circle key={bi} cx={bx} cy={by} r="2.5" fill={c2} fillOpacity="0.7" stroke={i} strokeWidth="0.5"/>
          ))}
        </g>
      );
    }

    // ── 55. Nanzen-ji Sanmon & Roman Aqueduct (Suirokaku) ─────────────────────
    if (tl.includes('nanzen') || tl.includes('aqueduct')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Massive wooden Sanmon gate roof */}
          <path d="M-18 -4 L0 -14 L18 -4" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1.3"/>
          <rect x="-14" y="-4" width="28" height="12" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1"/>
          {/* Red-brick Roman Aqueduct arches (Suirokaku) */}
          {[-12, 0, 12].map(ax => (
            <path key={ax} d={`M${ax - 5} 18 L${ax - 5} 10 Q${ax} 6 ${ax + 5} 10 L${ax + 5} 18`} fill={c3} fillOpacity="0.5" stroke={i} strokeWidth="0.9"/>
          ))}
          <line x1="-18" y1="18" x2="18" y2="18" stroke={i} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 56. Heian Shrine & Okazaki Garden ─────────────────────────────────────
    if (tl.includes('heian') || tl.includes('okazaki')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Colossal Crimson Torii Gate */}
          <line x1="-16" y1="16" x2="-16" y2="-12" stroke={c3} strokeWidth="2.4"/>
          <line x1="16" y1="16" x2="16" y2="-12" stroke={c3} strokeWidth="2.4"/>
          <line x1="-20" y1="-10" x2="20" y2="-10" stroke={c3} strokeWidth="2.6"/>
          {/* Covered bridge over garden pond */}
          <path d="M-14 10 Q0 4 14 10" stroke={c1} strokeWidth="1.5"/>
          <rect x="-6" y="2" width="12" height="6" rx="0.5" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
          {/* Weeping wisteria / cherry branch */}
          <path d="M12 -8 Q18 -4 14 4" stroke={c2} strokeWidth="1"/>
        </g>
      );
    }

    // ── 57. Yudofu at Junsei (Simmering Silken Nanzen-ji Tofu) ─────────────────
    if (tl.includes('yudofu') || tl.includes('junsei') || tl.includes('tofu')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Clay nabe pot */}
          <path d="M-14 8 Q-16 0 -14 -8 Q-8 -14 0 -14 Q8 -14 14 -8 Q16 0 14 8 Z" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.2"/>
          {/* Pure silken tofu blocks in broth */}
          <rect x="-8" y="-6" width="7" height="6" rx="0.5" fill="white" fillOpacity="0.85" stroke={i} strokeWidth="0.8"/>
          <rect x="1" y="-4" width="7" height="6" rx="0.5" fill="white" fillOpacity="0.85" stroke={i} strokeWidth="0.8"/>
          {/* Kombu kelp ribbon in clear dashi */}
          <path d="M-6 4 Q0 0 6 4" stroke={c2} strokeWidth="1.2"/>
          {/* Rising steam */}
          <path d="M-3 -14 Q-5 -22 -3 -26" stroke={f} strokeWidth="0.8"/>
          <path d="M3 -14 Q5 -22 3 -26" stroke={f} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 58. Pontocho Alley & Kamo River Terraces (Kawayuka) ────────────────────
    if (tl.includes('pontocho') || tl.includes('kamo river')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Narrow lantern-lit alleyway */}
          <rect x="-18" y="-12" width="10" height="28" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1"/>
          <rect x="8" y="-12" width="10" height="28" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1"/>
          {/* Red paper lanterns */}
          <ellipse cx="-13" cy="-4" rx="3.5" ry="5.5" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="0.8"/>
          <ellipse cx="13" cy="-4" rx="3.5" ry="5.5" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="0.8"/>
          {/* Kamo River flowing underneath wooden terrace */}
          <path d="M-22 18 Q-8 15 0 18 Q10 21 22 18" stroke={c2} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 59. Ryoan-ji Zen Garden (15 Mysterious Stones) ─────────────────────────
    if (tl.includes('ryoan') || tl.includes('zen garden')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Ancient clay oil-stained wall */}
          <rect x="-22" y="-18" width="44" height="4" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="0.9"/>
          {/* Raked white sand ripples */}
          {[-12, -6, 0, 6, 12, 17].map(ly => (
            <path key={ly} d={`M-22 ${ly} Q-10 ${ly - 2} 0 ${ly} Q10 ${ly + 2} 22 ${ly}`} stroke={f} strokeWidth="0.7"/>
          ))}
          {/* 5 Stone Clusters (The 15 Stones) */}
          {[[-14, 2], [-4, -5], [4, 1], [12, -3], [17, 7]].map(([sx, sy], si) => (
            <g key={si}>
              <ellipse cx={sx} cy={sy} rx={3 + (si % 2)} ry={2.2} fill={c2} fillOpacity="0.65" stroke={i} strokeWidth="1"/>
              <path d={`M${(sx as number) - 5} ${(sy as number) + 3} Q${sx} ${(sy as number) + 5} ${(sx as number) + 5} ${(sy as number) + 3}`} stroke={f} strokeWidth="0.5"/>
            </g>
          ))}
        </g>
      );
    }

    // ── 60. Kinkaku-ji Golden Pavilion (Reflected in Pond) ────────────────────
    if (tl.includes('kinkaku') || tl.includes('golden pavilion')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 3-Tier Gilded Pavilion */}
          <rect x="-14" y="2" width="28" height="10" fill={c1} fillOpacity="0.75" stroke={i} strokeWidth="1.1"/>
          <rect x="-11" y="-6" width="22" height="9" fill={c1} fillOpacity="0.7" stroke={i} strokeWidth="1"/>
          <rect x="-8" y="-14" width="16" height="9" fill={c1} fillOpacity="0.65" stroke={i} strokeWidth="0.9"/>
          {/* Sweeping gilded eaves */}
          <path d="M-16 2 L0 -3 L16 2" fill={c2} fillOpacity="0.5" stroke={i} strokeWidth="1"/>
          <path d="M-13 -6 L0 -11 L13 -6" fill={c2} fillOpacity="0.45" stroke={i} strokeWidth="0.9"/>
          <path d="M-10 -14 L0 -19 L10 -14" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
          {/* Phoenix rooftop spire */}
          <line x1="0" y1="-21" x2="0" y2="-19" stroke={i} strokeWidth="0.9"/>
          {/* Kyoko-chi Mirror Pond ripples */}
          <path d="M-20 15 Q0 12 20 15" stroke={c3} strokeWidth="1"/>
          <path d="M-14 18 Q0 21 14 18" stroke={c1} strokeWidth="0.6" strokeOpacity="0.6"/>
        </g>
      );
    }

    // ── 61. Daitoku-ji Zen Sub-Temples (Daisen-in) ─────────────────────────────
    if (tl.includes('daitoku')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Zen sub-temple veranda & raked stone waterfall */}
          <rect x="-16" y="2" width="32" height="18" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          <path d="M-18 2 L0 -8 L18 2" stroke={i} strokeWidth="1.2"/>
          {/* Dry landscape karesansui stone arrangement */}
          <polygon points="-8,16 -5,6 -2,16" fill={c2} stroke={i} strokeWidth="0.9"/>
          <polygon points="2,16 6,4 10,16" fill={c2} stroke={i} strokeWidth="0.9"/>
          {/* Concentric raked sand rings */}
          <ellipse cx="0" cy="18" rx="14" ry="4" stroke={f} strokeWidth="0.6"/>
        </g>
      );
    }

    // ── 62. Nishiki Market (Kyoto's 400-Year Kitchen) ─────────────────────────
    if (tl.includes('nishiki')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Iconic narrow 5-block canopy */}
          <path d="M-20 -6 Q0 -14 20 -6" stroke={i} strokeWidth="1.3"/>
          <rect x="-18" y="-6" width="36" height="24" fill={c1} fillOpacity="0.15" stroke={i} strokeWidth="0.9"/>
          {/* Dango sweet rice skewer */}
          <line x1="-8" y1="-14" x2="-8" y2="8" stroke={i} strokeWidth="0.9"/>
          {[-6, -1, 4].map((dy, di) => (
            <circle key={di} cx="-8" cy={dy} r="2.4" fill={c2} fillOpacity="0.75" stroke={i} strokeWidth="0.6"/>
          ))}
          {/* Fresh Yuba (tofu skin) rolls & pickled vegetables */}
          <rect x="2" y="-2" width="12" height="8" rx="1" fill={c3} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
        </g>
      );
    }

    // ── 63. Traditional Kaiseki at Nakamura / Kikunoi ─────────────────────────
    if (tl.includes('kaiseki') || tl.includes('kikunoi') || tl.includes('nakamura') || tl.includes('kappo')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Lacquered Hinoki counter & presentation tray */}
          <rect x="-20" y="6" width="40" height="5" rx="0.5" fill={c1} fillOpacity="0.35" stroke={i} strokeWidth="1.1"/>
          {/* Multi-tier lacquered jubako box */}
          {[-10, 0, 10].map((jx) => (
            <g key={jx}>
              <path d={`M${jx - 4} 6 Q${jx - 5} 0 ${jx - 3} -4 Q${jx} -5 ${jx + 3} -4 Q${jx + 5} 0 ${jx + 4} 6 Z`} fill={c2} fillOpacity="0.5" stroke={i} strokeWidth="0.8"/>
              {/* Hassun seasonal garnish / maple leaf */}
              <circle cx={jx} cy="-2" r="1.2" fill={c3} stroke="none"/>
            </g>
          ))}
          {/* Ceramic sake carafe (Tokkuri) */}
          <path d="M-18 -2 Q-20 -6 -18 -12 Q-14 -16 -10 -12 Q-8 -6 -10 -2 Z" fill={c3} fillOpacity="0.4" stroke={i} strokeWidth="0.8"/>
          {/* Chef slicing knife (Yanagiba) */}
          <line x1="8" y1="-14" x2="18" y2="4" stroke={i} strokeWidth="1.2"/>
        </g>
      );
    }

    // ── 64. Takagamine Tea Ceremony (Matcha Chasen & Chawan) ───────────────────
    if (tl.includes('tea ceremony') || tl.includes('takagamine') || tl.includes('matcha')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Textured Raku ceramic tea bowl (Chawan) */}
          <path d="M-14 4 Q-16 -4 -12 -10 Q0 -14 12 -10 Q16 -4 14 4 Z" fill={c1} fillOpacity="0.45" stroke={i} strokeWidth="1.2"/>
          {/* Frothy emerald matcha green tea */}
          <ellipse cx="0" cy="-6" rx="10" ry="4" fill={c2} fillOpacity="0.85" stroke={i} strokeWidth="0.8"/>
          {/* Bamboo Chasen whisk standing in bowl */}
          <path d="M-3 -6 L-5 -18 Q0 -22 5 -18 L3 -6" stroke={c3} strokeWidth="1"/>
          <line x1="0" y1="-18" x2="0" y2="-6" stroke={c3} strokeWidth="0.8"/>
          {/* Wagashi sweet on cedar paper */}
          <ellipse cx="14" cy="8" rx="4" ry="2.5" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 65. Gion Twilight Walk (Geiko, Machiya & Willows) ──────────────────────
    if (tl.includes('gion') || tl.includes('geiko') || tl.includes('maiko')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Historic Machiya wooden latticework */}
          <rect x="-18" y="-8" width="10" height="26" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="0.9"/>
          <rect x="8" y="-4" width="12" height="22" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="0.9"/>
          {/* Red paper lantern on eave */}
          <ellipse cx="0" cy="-6" rx="5" ry="8" fill={c3} fillOpacity="0.75" stroke={i} strokeWidth="1"/>
          <line x1="0" y1="-14" x2="0" y2="-12" stroke={i} strokeWidth="0.8"/>
          {/* Trailing willow branch sprig */}
          <path d="M18 -10 Q22 0 16 12 M18 -4 Q24 4 18 16" stroke={c2} strokeWidth="0.9"/>
          {/* Cobblestone pavement */}
          {[-12, -4, 4, 12].map(sx => <ellipse key={sx} cx={sx} cy="20" rx="3.5" ry="1.5" fill={f} stroke={i} strokeWidth="0.5"/>)}
        </g>
      );
    }

    // ── 66. Tenryu-ji & Arashiyama Bamboo Grove ───────────────────────────────
    if (tl.includes('tenryu') || tl.includes('bamboo') || tl.includes('arashiyama')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Towering vertical Bamboo culms */}
          {[-14, -6, 2, 10, 18].map((bx, bi) => (
            <g key={bx}>
              <rect x={bx} y={-20 + (bi % 2) * 4} width="5" height="38" rx="2" fill={c2} fillOpacity="0.45" stroke={i} strokeWidth="1"/>
              {[-10, -2, 6, 14].map(by => <line key={by} x1={bx} y1={by} x2={bx + 5} y2={by} stroke={i} strokeWidth="0.5"/>)}
            </g>
          ))}
          {/* Zen garden pond & borrowed mountains */}
          <ellipse cx="0" cy="18" rx="18" ry="6" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1"/>
        </g>
      );
    }

    // ── 67. Okochi Sanso Villa & Garden (Arashiyama Vista) ────────────────────
    if (tl.includes('okochi') || tl.includes('sanso')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Hillside teahouse terrace */}
          <rect x="-14" y="0" width="28" height="16" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          <path d="M-18 0 L0 -14 L18 0" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Oi River gorge panorama backdrop */}
          <path d="M-22 4 L-14 -6 L-6 0 L2 -12 L10 -4 L20 4" stroke={f} strokeWidth="0.8"/>
          {/* Stone lantern on mossy ledge */}
          <rect x="-10" y="14" width="4" height="6" rx="0.5" fill={c3} stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 68. Clay-Pot Crab Dinner (Matsuba Donabe) ─────────────────────────────
    if (tl.includes('clay') || tl.includes('crab') || tl.includes('donabe')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Heavy earthenware donabe clay pot */}
          <path d="M-14 8 Q-16 0 -14 -6 Q-8 -12 0 -12 Q8 -12 14 -6 Q16 0 14 8 Z" fill={c1} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Domed clay lid with steam vent */}
          <path d="M-12 -6 Q0 -16 12 -6" fill={c2} fillOpacity="0.5" stroke={i} strokeWidth="1.1"/>
          <circle cx="0" cy="-16" r="2.5" fill={c2} stroke={i} strokeWidth="0.8"/>
          {/* Steam curling from lid */}
          <path d="M-3 -16 Q-5 -24 -3 -30" stroke={f} strokeWidth="0.9"/>
          <path d="M3 -16 Q5 -24 3 -30" stroke={f} strokeWidth="0.9"/>
          {/* Succulent Matsuba snow crab claw */}
          <path d="M8 -4 Q14 -8 18 -4 Q16 0 12 -2 Z" fill={c3} fillOpacity="0.8" stroke={i} strokeWidth="0.9"/>
        </g>
      );
    }

    // ── 69. Nijo Castle (Nightingale Floors & Karamon Gate) ───────────────────
    if (tl.includes('nijo')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Imperial Karamon Gate gilded roof */}
          <rect x="-16" y="2" width="32" height="16" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          <path d="M-18 2 L0 -12 L18 2" fill={c2} fillOpacity="0.35" stroke={i} strokeWidth="1.2"/>
          {/* Nightingale floor squeaking wood planks */}
          <path d="M-14 12 Q-7 9 0 12 Q7 15 14 12" stroke={f} strokeWidth="0.8" strokeDasharray="3,1.5"/>
          {/* Tokugawa Golden Screen Tiger motif */}
          <rect x="-6" y="4" width="12" height="8" rx="0.5" fill={c3} fillOpacity="0.6" stroke={i} strokeWidth="0.6"/>
        </g>
      );
    }

    // ── 70. Kyoto Imperial Palace Grounds (Kyoto Gosho) ───────────────────────
    if (tl.includes('imperial palace') || tl.includes('gosho')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Imperial Gate (Kenreimon) */}
          <rect x="-18" y="0" width="36" height="18" fill={c1} fillOpacity="0.2" stroke={i} strokeWidth="1.1"/>
          <path d="M-20 0 L0 -12 L20 0" fill={c2} fillOpacity="0.3" stroke={i} strokeWidth="1.2"/>
          {/* Imperial Chrysanthemum crest motif */}
          <circle cx="0" cy="-4" r="3" fill={c3} stroke={i} strokeWidth="0.7"/>
          {/* Ancient black pine trees & gravel expanse */}
          <path d="M-14 -2 L-14 -12 L-20 -6" stroke={i} strokeWidth="0.8"/>
          <circle cx="-16" cy="-12" r="4.5" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="0.7"/>
        </g>
      );
    }

    // ── 71. Fushimi Sake District & Gekkeikan Brewery ─────────────────────────
    if (tl.includes('sake') || tl.includes('gekkeikan') || tl.includes('brewery')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Traditional white-walled Kura storehouse */}
          <rect x="-16" y="-6" width="32" height="22" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          <path d="M-18 -6 L0 -18 L18 -6" fill={c2} fillOpacity="0.4" stroke={i} strokeWidth="1.2"/>
          {/* Green cedar ball (Sugidama) hanging from eave */}
          <circle cx="-10" cy="-2" r="4.5" fill={c2} fillOpacity="0.8" stroke={i} strokeWidth="0.8"/>
          <line x1="-10" y1="-6" x2="-10" y2="-2" stroke={i} strokeWidth="0.8"/>
          {/* Horikawa willow canal & wooden boat */}
          <path d="M-22 18 Q-8 15 0 18 Q10 21 22 18" stroke={c3} strokeWidth="1.1"/>
        </g>
      );
    }

    // ── 72. Default Fallbacks by Activity Type ────────────────────────────────
    if (tl.includes('hotel') || tl.includes('inn') || tl.includes('stay')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-10" y="-18" width="20" height="32" fill={c1} fillOpacity="0.25" stroke={i} strokeWidth="1.1"/>
          {[0, 1, 2, 3].map(row => (
            [0, 1].map(col => (
              <rect key={`${row}-${col}`} x={-7 + col * 8} y={-14 + row * 6} width="4.5" height="3.5" rx="0.3" fill={c2} fillOpacity="0.6" stroke={i} strokeWidth="0.4"/>
            ))
          ))}
          <line x1="-14" y1="14" x2="14" y2="14" stroke={i} strokeWidth="0.9"/>
        </g>
      );
    }

    if (tl.includes('restaurant') || tl.includes('dining') || tl.includes('food') || tl.includes('dinner') || tl.includes('lunch')) {
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-14 4 Q-16 -4 -14 -12 Q-8 -18 0 -18 Q8 -18 14 -12 Q16 -4 14 4 Z" fill={c1} fillOpacity="0.3" stroke={i} strokeWidth="1.2"/>
          <path d="M-8 -4 Q-4 -8 0 -4 Q4 0 8 -4" stroke={c3} strokeWidth="1" fill="none"/>
          <path d="M-2 -18 Q-4 -24 -2 -28" stroke={f} strokeWidth="0.8"/>
          <path d="M4 -18 Q6 -24 4 -28" stroke={f} strokeWidth="0.8"/>
        </g>
      );
    }

    // Final Elegant Fallback: Torii & Mountain
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-16 14 L-6 2 L4 8 L14 -6 L22 14" stroke={f} strokeWidth="0.9"/>
        <line x1="-10" y1="14" x2="-10" y2="0" stroke={c1} strokeWidth="1.4"/>
        <line x1="10" y1="14" x2="10" y2="0" stroke={c1} strokeWidth="1.4"/>
        <line x1="-14" y1="2" x2="14" y2="2" stroke={c1} strokeWidth="1.6"/>
      </g>
    );
  };

  const VineDecor = () => {
    return <>
      {acts.map((act, si) => {
        const vy = si * sH + sH * 0.82;
        const side = si % 2 === 0 ? 1 : -1;
        const vxHere = (region === 'tokyo')
          ? (si % 2 === 0 ? 58 + (si % 4) * 8 : 72 + (si % 3) * 7)
          : 68 + Math.sin((si * 3 + 4) / (n * 6) * n * Math.PI * 2 + s * 0.6) * 16;
        const dx = vxHere + side * 30;
        const t = act.type || 'nature';
        const tokyoColors: Record<string, string[]> = {
          transit:    ['#e8c040', '#4a80c8', '#c8c8d0'],
          hotel:      ['#e89030', '#c0c8d8', '#f8e8a0'],
          restaurant: ['#e8603a', '#f8d860', '#c04828'],
          museum:     ['#40c8d8', '#e840b0', '#e8b030'],
          nature:     ['#60b848', '#a8d888', '#f8e8b0'],
          shop:       ['#e84080', '#40c8d8', '#f8e040'],
        };
        const izuColors: Record<string, string[]> = {
          transit:    ['#4080b8', '#a8d0e8', '#f8f0e0'],
          hotel:      ['#e8a848', '#c0d8e8', '#f8e8d0'],
          restaurant: ['#c83828', '#f0c060', '#8ab878'],
          nature:     ['#e8a0b0', '#60a848', '#a8d8c0'],
          museum:     ['#c83828', '#b0a880', '#e8d8b0'],
          shop:       ['#c84038', '#f8d060', '#60a090'],
        };
        const hakoneColors: Record<string, string[]> = {
          transit:    ['#b0c8e0', '#f8f8f8', '#6888a8'],
          hotel:      ['#f8f8ff', '#5878a0', '#e8c080'],
          restaurant: ['#f8f8ff', '#e8a848', '#5878a0'],
          nature:     ['#e87030', '#f8c040', '#b0c8e0'],
          museum:     ['#88a0b8', '#c8d8e8', '#e8b860'],
          shop:       ['#5878a0', '#e8d8b0', '#c0d0e0'],
        };
        const biwaColors: Record<string, string[]> = {
          transit:    ['#388888', '#a0d8d8', '#f0f8f8'],
          hotel:      ['#388888', '#c8e8e8', '#f0e8c0'],
          restaurant: ['#388888', '#e8c060', '#f8f0e0'],
          nature:     ['#388888', '#a8d8c0', '#f8f0e0'],
          museum:     ['#388888', '#b0a880', '#c8e8e8'],
          shop:       ['#388888', '#f8d060', '#a0d0d0'],
        };
        const osakaColors: Record<string, string[]> = {
          transit:    ['#4060a0', '#a0b8d8', '#f8e0a0'],
          hotel:      ['#b84428', '#f8e0a0', '#4060a0'],
          restaurant: ['#e87030', '#f8c840', '#c83828'],
          museum:     ['#808080', '#b84428', '#e8e0d0'],
          shop:       ['#e8a030', '#c83828', '#f8e8a0'],
          nature:     ['#c83828', '#e8c040', '#4060a0'],
        };
        const kyotoColors: Record<string, string[]> = {
          transit:    ['#c83020', '#f8e8d0', '#60a040'],
          hotel:      ['#e8a030', '#f8e8d0', '#7a4a88'],
          restaurant: ['#50a040', '#c83020', '#f8e8c0'],
          museum:     ['#c83020', '#708040', '#e8d0b0'],
          nature:     ['#e8a0b0', '#c83020', '#60a040'],
          shop:       ['#7a4a88', '#c83020', '#f8d060'],
        };
        const regionPalettes: Record<string, Record<string, string[]>> = {
          'tokyo': tokyoColors, 'izu': izuColors, 'hakone': hakoneColors,
          'lake-biwa': biwaColors, 'osaka': osakaColors, 'kyoto': kyotoColors,
        };
        const pal = (regionPalettes[region] ?? tokyoColors)[t] ?? ['#e8a030', '#60a848', '#4a6eb8'];
        const [c1, c2, c3] = pal;
        return (
          <g key={si} transform={`translate(${dx.toFixed(1)},${vy.toFixed(1)})`}>
            {getTitleDecor(act.title, c1, c2, c3)}
          </g>
        );
      })}
    </>;
  };

  // ── Vine decorative overlays per region ───────────────────────────────────
  const vineStroke1 = region === 'tokyo' ? accent : faint;
  const vineW1 = region === 'tokyo' ? 1.4 : 1.6;
  const vineW2 = 0.6;
  const vineDash = region === 'tokyo' ? '12,4,6,4' : (region === 'kyoto' ? '20,10,5,10' : '30,8,12,8');

  return (
    <svg
      viewBox={`0 0 140 ${H}`}
      style={{ width: '100%', height: '100%', display: 'block' }}
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Vine / path */}
      <path d={vinePath} stroke={vineStroke1} strokeWidth={vineW1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={vinePath} stroke={ink} strokeWidth={vineW2} fill="none" strokeLinecap="round" strokeDasharray={vineDash} />

      {/* Region-specific vine decoration */}
      <VineDecor />

    </svg>
  );
};





// ── RAIN MODE ALTERNATIVE SANCTUARIES ─────────────────────────────────────────
const RAIN_ALTERNATIVES: Record<number, { title: string; area: string; desc: string; icon: string }> = {
  1:  { title: "Namba Walk Underground City & Dotonbori Covered Arcades", area: "Namba / Osaka", desc: "Head down the Midosuji line from Osaka Station Hotel into sheltered kushikatsu counters and neon shopping arcades.", icon: "🏮" },
  2:  { title: "Kobe City Museum & Sannomiya Center Gai Covered Arcade", area: "Kobe", desc: "A 600-meter weatherproof covered shopping street with tea salons, retro kissaten, and sheltered teppanyaki at Misono.", icon: "🛍️" },
  3:  { title: "Osaka Castle Interior & Nakanoshima Museum of Art", area: "Osaka", desc: "Explore Toyotomi Hideyoshi's museum floors indoors, then duck into Osaka's black-box contemporary art museum and covered Shinsaibashi shopping.", icon: "🪷" },
  4:  { title: "Kuromon Covered Market & Nakanoshima Museum of Art", area: "Osaka", desc: "Kuromon Market's 300 sheltered food stalls plus Osaka's striking modern art museum.", icon: "🎨" },
  5:  { title: "Yamazaki Indoor Tasting Lounge & Teramachi Shotengai", area: "Yamazaki / Kyoto", desc: "Suntory whisky museum library followed by miles of historic covered arcade streets in central Kyoto.", icon: "🥃" },
  6:  { title: "Tsugu Tsugu 23K Gold Kintsugi Workshop, MoMAK & Hosomi Museum", area: "Higashiyama / Okazaki", desc: "Indoor 90-min real urushi & 23K gold Kintsugi pottery workshop (book ahead), plus two premier cultural museums right by Heian Shrine with sheltered teahouses.", icon: "🏺" },
  7:  { title: "Todai-ji Great Buddha Hall (Indoors) & Kyoto Station Atrium", area: "Nara / Kyoto", desc: "The world's largest wooden building protects the 15m bronze Daibutsu, plus sheltered craft galleries and cafés at Kyoto Station.", icon: "✨" },
  8:  { title: "Nishiki Covered Market, Kennin-ji & Ippodo Tea Salon", area: "Central Kyoto / Gion", desc: "Five blocks of covered food stalls, twin dragon ceilings on cedar tatami, and warm matcha at 1717 Ippodo Tea Main Store.", icon: "🍵" },
  9:  { title: "In-Room Suzukake Onsen & Tatami Shiatsu", area: "Gora Kadan", desc: "Watch mountain rain drift across Hakone pines from your private covered terrace stone bath with hot tea and in-room massage.", icon: "♨️" },
  10: { title: "Hakone Lalique Museum, Pola Museum & Picasso Hall", area: "Hakone", desc: "Art Nouveau glasswork + 1928 Orient Express tea at Lalique, plus Pola's subterranean Monet/Renoir gallery and sheltered Open-Air sculpture halls.", icon: "🏛️" },
  11: { title: "Ginza Six & Mitsukoshi Depachika", area: "Ginza", desc: "Skip the rain outside by exploring Ginza's underground luxury food halls — gourmet pastries, seasonal fruit, and warm dashi broth counters.", icon: "🏬" },
  12: { title: "Edo-Tokyo Museum (Reopened 2026!), Tokyo National Museum & Solamachi", area: "Ryogoku / Ueno / East Tokyo", desc: "Walk across the life-size Nihonbashi bridge inside the newly reopened Edo-Tokyo Museum (closed Mon — hit Sun!), samurai swords at TNM, plus 300 covered shops at Skytree Solamachi.", icon: "🏛️" },
  13: { title: "Akihabara Radio Kaikan & Kanda Soba", area: "Akihabara / Kanda", desc: "Multi-floor indoor retro electronics cathedrals, Kappabashi covered sidewalks, and historic 1880 sheltered dining.", icon: "🎮" },
  14: { title: "Omotesando Hills & Kengo Kuma's Nezu Museum", area: "Harajuku / Omotesando", desc: "Tadao Ando's spiral Omotesando Hills complex, sheltered boutique cafes, and Nezu Museum's tranquil glass-walled café.", icon: "☕" },
  15: { title: "Studio Ghibli Museum & Harmonica Yokocho Arcades", area: "Mitaka / Kichijoji", desc: "Hayao Miyazaki's whimsical indoor animation mansion followed by covered post-war alleyways in Kichijoji.", icon: "🎨" },
  16: { title: "teamLab Borderless, Tsugu Tsugu Kintsugi, Yushukan/Showa-kan & Mori Art", area: "Azabudai / Ebisu / Roppongi", desc: "All-indoor powerhouse: Azabudai Hills digital art, Ebisu 23K gold Kintsugi workshop, contrasting WWII museums at Kudanshita, Daikanyama T-Site & 53F Mori Art views.", icon: "📚" },
  17: { title: "Nakano Broadway & Isetan Shinjuku B2 Food Hall", area: "Nakano / Shinjuku", desc: "Four floors of covered vintage anime/manga & watches (Jackroad) plus Japan's most celebrated subterranean food hall.", icon: "🍰" },
  18: { title: "Ginza Six, Seiko Museum & Mitsukoshi Depachika", area: "Ginza", desc: "Six floors of Japanese horology under glass, Itoya's 12-floor flagship stationery store, and Ginza's legendary underground food halls.", icon: "⌚" },
  19: { title: "Narita Express & ANA Business Lounge (Terminal 1)", area: "Transit", desc: "Completely sheltered rail transit straight into Narita Terminal 1 for ANA's made-to-order noodle bar and draft beer before NH012.", icon: "🚄" },
};

// ── CALENDAR (.ICS) EXPORTER ──────────────────────────────────────────────────
const downloadIcsCalendar = () => {
  const events = [
    { title: "ANA Flight NH011/NH2177: Chicago (ORD) → Osaka Itami (ITM)", start: "20270525T165000Z", end: "20270526T095500Z", desc: "BOOKED — ANA Premium Economy via Narita Terminal 1. Arrive ITM 6:55 PM JST", loc: "Osaka Itami Airport (ITM)" },
    { title: "Check-in: The Osaka Station Hotel, Autograph Collection", start: "20270526T104500Z", end: "20270526T113000Z", desc: "BOOKED (Amex Platinum -$300 2H 2026 Hotel Credit) — 4-Night Stay atop JR Osaka Station", loc: "3-2-2 Umeda, Kita Ward, Osaka (JP Tower)" },
    { title: "Kobe Championship Golf & Kobe Beef at Misono", start: "20270526T233000Z", end: "20270527T120000Z", desc: "Thursday golf (Naruo / Kobe GC / Rokko) followed by certified A5 Tajima Kobe beef", loc: "Kobe / Sannomiya" },
    { title: "Ancient Nara Daytrip from Kyoto (Daibutsu & Sika Deer)", start: "20270601T000000Z", end: "20270601T063000Z", desc: "Direct Kintetsu train from Hyatt Place Kyoto — Todai-ji 15m bronze Buddha, 1,200 bowing deer, Kasuga Taisha", loc: "Nara Park, Nara" },
    { title: "Saturday Night: Hozenji Yokocho & Ura-Namba", start: "20270529T093000Z", end: "20270529T123000Z", desc: "Mossy lantern-alley izakayas, takoyaki & Osaka craft sake", loc: "Hozenji Yokocho, Namba, Osaka" },
    { title: "Suntory Yamazaki Tasting & Check-in: Hyatt Place Kyoto", start: "20270530T010000Z", end: "20270530T053000Z", desc: "Whisky tasting en route to Kyoto, then 4 nights at Hyatt Place Kyoto (60k Hyatt pts · $0)", loc: "Hyatt Place Kyoto, Marutamachi" },
    { title: "Check-in: Gora Kadan — Suzukake Suite (Hakone)", start: "20270603T060000Z", end: "20270603T070000Z", desc: "BOOKED (¥343,400) — Private open-air stone onsen, steam sauna & in-room Kaiseki", loc: "1300 Gora, Hakone, Kanagawa" },
    { title: "Check-in: Tokyo Hotel & Ginza Sushi Omakase", start: "20270605T043000Z", end: "20270605T123000Z", desc: "8-Night Tokyo stay + intimate 8-seat hinoki counter sushi omakase", loc: "Ginza, Tokyo" },
    { title: "Studio Ghibli Museum & Bar High Five", start: "20270609T020000Z", end: "20270609T133000Z", desc: "Miyazaki animation museum in Mitaka & bespoke cocktails with Ueno-san", loc: "Mitaka / Ginza, Tokyo" },
    { title: "ANA Flight NH012: Tokyo Narita (NRT) → Chicago (ORD)", start: "20270613T080000Z", end: "20270613T195500Z", desc: "BOOKED — ANA Premium Economy departing NRT Terminal 1 at 5:00 PM, landing ORD 2:55 PM", loc: "Narita International Airport Terminal 1" },
  ];

  let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Wanderers Sketchbook//Japan 2027//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\nX-WR-CALNAME:Wanderers Japan Itinerary 2027\n";
  events.forEach(e => {
    ics += "BEGIN:VEVENT\nSUMMARY:" + e.title + "\nDESCRIPTION:" + e.desc + "\nLOCATION:" + e.loc + "\nDTSTART:" + e.start + "\nDTEND:" + e.end + "\nSTATUS:CONFIRMED\nEND:VEVENT\n";
  });
  ics += "END:VCALENDAR";

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wanderers_japan_itinerary_2027.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};


// ── CURRENCY & POINTS BURN TRACKER MODAL ──────────────────────────────────────
const CurrencyBurnModal: React.FC = () => {
  const { currencyOpen, toggleCurrency, jpyRate, setJpyRate } = useStore();
  const [usdVal, setUsdVal] = React.useState("100");
  const [jpyVal, setJpyVal] = React.useState("15500");

  if (!currencyOpen) return null;

  const handleUsdChange = (v: string) => {
    setUsdVal(v);
    const n = parseFloat(v) || 0;
    setJpyVal(Math.round(n * jpyRate).toString());
  };

  const handleJpyChange = (v: string) => {
    setJpyVal(v);
    const n = parseFloat(v) || 0;
    setUsdVal((n / jpyRate).toFixed(2));
  };

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">💴 Live Currency & Points Burn Tracker</h2>
          <p className="docs-page-sub">Exchange Rate: 1 USD = {jpyRate} JPY · 114,330 Hyatt Points Portfolio (BOOKED)</p>
        </div>
        <button className="docs-close-btn" onClick={toggleCurrency}>✕ Close</button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: "12px", border: "1px solid #d0c8b8", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#1e1208" }}>💱 Real-Time Calculator</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#7a6a5a" }}>
              <span>Rate:</span>
              <input type="number" value={jpyRate} onChange={e => setJpyRate(parseFloat(e.target.value) || 155)} style={{ width: "60px", padding: "3px 6px", borderRadius: "4px", border: "1px solid #d0c8b8", fontSize: "12px", fontWeight: 600 }} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "12px", alignItems: "center" }}>
            <div>
              <label style={{ fontSize: "11px", fontWeight: 600, color: "#7a6a5a", textTransform: "uppercase" }}>US Dollar ($ USD)</label>
              <input type="number" value={usdVal} onChange={e => handleUsdChange(e.target.value)} style={{ width: "100%", padding: "10px", fontSize: "18px", fontWeight: 700, borderRadius: "8px", border: "1.5px solid #c87e18", background: "#fff", marginTop: "4px" }} />
            </div>
            <span style={{ fontSize: "20px", color: "#999", marginTop: "16px" }}>⇄</span>
            <div>
              <label style={{ fontSize: "11px", fontWeight: 600, color: "#7a6a5a", textTransform: "uppercase" }}>Japanese Yen (¥ JPY)</label>
              <input type="number" value={jpyVal} onChange={e => handleJpyChange(e.target.value)} style={{ width: "100%", padding: "10px", fontSize: "18px", fontWeight: 700, borderRadius: "8px", border: "1.5px solid #4a7848", background: "#fff", marginTop: "4px" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", marginTop: "14px", flexWrap: "wrap" }}>
            {[1000, 5000, 10000, 30000, 50000].map(amt => (
              <button key={amt} onClick={() => handleJpyChange(amt.toString())} style={{ padding: "4px 10px", borderRadius: "16px", border: "1px solid #d0c8b8", background: "#f8f4ec", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                ¥{amt.toLocaleString()} (~${Math.round(amt / jpyRate)})
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: "12px", border: "1px solid #d0c8b8", padding: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "#1e1208", marginBottom: "14px" }}>💳 114,330 Hyatt Points Portfolio (BOOKED) Allocation</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#f8f4ec", borderRadius: "8px", borderLeft: "4px solid #c87e18" }}>
              <div>
                <strong style={{ color: "#1e1208" }}>Osaka (4 Nights · May 26–30): The Osaka Station Hotel</strong>
                <div style={{ fontSize: "12px", color: "#7a6a5a" }}>BOOKED · Amex Platinum 2H 2026 -$300 Credit + $100 Bar Credit</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#b84428" }}>Amex FHR</div>
                <div style={{ fontSize: "11px", color: "#4a8a4a" }}>-$300 Credit (BOOKED ✓)</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#f8f4ec", borderRadius: "8px", borderLeft: "4px solid #7a4a88" }}>
              <div>
                <strong style={{ color: "#1e1208" }}>Kyoto (4 Nights · May 30–Jun 3): Hyatt Place Kyoto</strong>
                <div style={{ fontSize: "12px", color: "#7a6a5a" }}>BOOKED · Cat 4 · 15,000 pts/night × 4 nights</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#7a4a88" }}>60,000 pts</div>
                <div style={{ fontSize: "11px", color: "#4a8a4a" }}>$0 Cash (BOOKED ✓)</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#f8f4ec", borderRadius: "8px", borderLeft: "4px solid #5878a0" }}>
              <div>
                <strong style={{ color: "#1e1208" }}>Hakone (2 Nights · Jun 3–5): Gora Kadan (Suzukake)</strong>
                <div style={{ fontSize: "12px", color: "#7a6a5a" }}>BOOKED · Private open-air onsen, sauna & 4 Kaiseki meals</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#5878a0" }}>¥343,400</div>
                <div style={{ fontSize: "11px", color: "#4a8a4a" }}>~$2,250 Cash (BOOKED ✓)</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "#f8f4ec", borderRadius: "8px", borderLeft: "4px solid #c87e18" }}>
              <div>
                <strong style={{ color: "#1e1208" }}>Tokyo (8 Nights · Jun 5–13): Luxury Hotel (TBD)</strong>
                <div style={{ fontSize: "12px", color: "#7a6a5a" }}>BOOK JAN 2027 · Triggers 1H 2027 -$300 Amex Platinum Hotel Credit (Osaka captured 2H 2026 -$300!)</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#c87e18" }}>Cash</div>
                <div style={{ fontSize: "11px", color: "#7a6a5a" }}>~$2,600–$3,200 Cash</div>
              </div>
            </div>
          </div>
          <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid #e0d8c8", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "12px", color: "#7a6a5a" }}>Total Hyatt Points Used: <strong>60,000 / 114,330 pts</strong> (54,330 left for Tokyo/future!)</div>
              <div style={{ fontSize: "12px", color: "#4a8a4a" }}>Kyoto 100% on Hyatt pts · 54,330 Hyatt pts + incoming 5x Amex Flight/Hotel pts ready for Tokyo!</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#999", fontWeight: 600 }}>Est. Out-of-Pocket Hotels</div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: "#1e1208" }}>~$4,850–$5,450 USD</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── RAIN MODE ALTERNATIVE CARD ────────────────────────────────────────────────
const RainModeDayCard: React.FC<{ day: number }> = ({ day }) => {
  const alt = RAIN_ALTERNATIVES[day];
  if (!alt) return null;
  return (
    <div style={{ background: "linear-gradient(135deg, rgba(88,120,160,0.15) 0%, rgba(60,90,130,0.08) 100%)", border: "1.5px solid #5878a060", borderRadius: "8px", padding: "14px 16px", display: "flex", gap: "14px", alignItems: "flex-start", margin: "0 0 16px" }}>
      <span style={{ fontSize: "24px", flexShrink: 0 }}>{alt.icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
          <span style={{ fontSize: "10px", fontFamily: "var(--font-display)", letterSpacing: "1.2px", textTransform: "uppercase", color: "#5878a0", fontWeight: 700 }}>🌧️ Rain Mode Sanctuary Alternative</span>
          <span style={{ fontSize: "11px", color: "#888" }}>· {alt.area}</span>
        </div>
        <div style={{ fontSize: "14px", fontWeight: 700, color: "#1e1208", marginBottom: "4px" }}>{alt.title}</div>
        <div style={{ fontSize: "12.5px", color: "#4a5a6a", lineHeight: "1.45" }}>{alt.desc}</div>
      </div>
    </div>
  );
};

const getTripDateInfo = (day: number) => {
  const d = new Date(2027, 4, 25 + day);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
  const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fullDate = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  return { weekday, dateLabel, fullDate };
};

const ActivityItem: React.FC<{ activity: any; index: number; transit?: { icon: string; mode: string; time: string }; stopDomId?: string; isHighlighted?: boolean }> = ({ activity, index, transit, stopDomId, isHighlighted }) => {
  const { activeDay, editMode, userEdits, updateActivityEdit, updateNoteEdit, selectedActivity, selectActivity, hoverActivity, doneActivities, toggleDone, toggleBooking } = useStore();
  const resInfo = getResBadge(activity.title);
  const resStyle = RES_BADGE_STYLES[resInfo.status];
  const resNeedsAction = resInfo.status === 'required' || resInfo.status === 'lottery' || resInfo.status === 'recommended';
  const openTaxiCard = React.useContext(TaxiContext);
  const dayHaikus = haikus[activeDay] || [];
  const savedKey = `${activeDay}_${index}`;
  const isSelected = selectedActivity?.key === savedKey;
  const editedTitle = userEdits.activities[savedKey]?.title;
  const editedDesc = userEdits.activities[savedKey]?.description;
  const displayTitle = editedTitle !== undefined ? editedTitle : activity.title;
  const isOptional = activity.optional === true;
  const isDone = doneActivities[savedKey] === true;
  const displayHaiku = editedDesc !== undefined ? editedDesc : (dayHaikus[index] || "");
  const editedNote = userEdits.activities[savedKey]?.note;
  const displayNote = editedNote !== undefined ? editedNote : (activity.desc || "");

  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${activity.lat},${activity.lng}&travelmode=transit`;

  const typeColor = TYPE_COLORS[activity.type] || 'var(--rc)';
  return (
    <>
      {transit && (
        <div className="transit-divider">
          <div className="transit-divider-line" />
          <div className="transit-divider-body">
            <span className="transit-divider-icon">{transit.icon}</span>
            <span className="transit-divider-mode">{transit.mode}</span>
            <span className="transit-divider-time">{transit.time}</span>
          </div>
          <div className="transit-divider-line" />
        </div>
      )}
      <div
      id={stopDomId}
      className={`timeline-item${isHighlighted ? ' schedule-stop-highlight' : ''}`}
      style={{
        cursor: editMode ? 'default' : 'pointer',
        borderLeft: `3px solid ${TYPE_COLORS[activity.type] || 'var(--rc)'}${isSelected ? '' : '90'}`,
        background: isSelected ? `${TYPE_BG[activity.type] || 'rgba(0,0,0,0.04)'}` : TYPE_BG[activity.type] || 'transparent',
        opacity: isDone ? 0.82 : 1,
        transition: 'border-left 0.2s, background 0.2s, opacity 0.3s, transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease',
        paddingLeft: '12px',
      }}
      onMouseEnter={() => { if (!editMode) hoverActivity(savedKey); }}
      onMouseLeave={() => { if (!editMode) hoverActivity(null); }}
      onClick={() => {
          if (!editMode) {
            selectActivity(savedKey, activity.lat, activity.lng);
            if (window.innerWidth <= 900) {
              setTimeout(() => {
                document.querySelector('.map-pane-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 150);
            }
          }
        }}
    >
      <div className="timeline-item-main" style={{ position: 'relative' }}>
      {isDone && (
        <div
          aria-label="Completed stamp"
          style={{
            position: 'absolute',
            top: '2px',
            right: '6px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: '2.5px solid #b82820',
            color: '#b82820',
            fontFamily: 'serif',
            fontWeight: 900,
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: 'rotate(-14deg)',
            opacity: 0.9,
            background: 'rgba(184, 40, 32, 0.06)',
            pointerEvents: 'none',
            boxShadow: 'inset 0 0 0 1.5px rgba(184, 40, 32, 0.35)',
          }}
        >
          済
        </div>
      )}
      <span className="timeline-bullet" style={{
        background: TYPE_COLORS[activity.type] || 'var(--rc)',
        borderColor: TYPE_COLORS[activity.type] || 'var(--rc)',
        color: '#fff',
        fontSize: '10px',
      }}>
        {({'hotel':'🏨','restaurant':'🍜','museum':'🏛','shop':'🛍','transit':'🚄','nature':'🌿'} as Record<string,string>)[activity.type] ?? '●'}
      </span>
      <span className="timeline-time">{activity.time}</span>
      {activity.duration && <span className="activity-duration-badge">{activity.duration}</span>}
      <span className="activity-cat" style={{ color: TYPE_COLORS[activity.type] || 'var(--rc)', background: `${TYPE_BG[activity.type] || 'rgba(0,0,0,0.04)'}`, padding: '2px 7px', borderRadius: '3px', opacity: 1 }}>{({'hotel':'Hotel','restaurant':'Dining','museum':'Culture','shop':'Shopping','transit':'Transit','nature':'Nature'} as Record<string,string>)[activity.type] ?? activity.type}</span>
      {activity.cuisineStyle && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            marginLeft: '6px',
            padding: '2px 7px',
            borderRadius: '10px',
            fontSize: '10px',
            fontWeight: 800,
            color: '#8a2018',
            background: '#fdf0ee',
            border: '1px solid #e8b8b0',
            verticalAlign: 'middle',
          }}
        >
          🍽️ {activity.cuisineStyle}
        </span>
      )}
      <span
        onClick={resNeedsAction ? (e) => { e.stopPropagation(); toggleBooking(); } : undefined}
        title={resNeedsAction ? 'Click to view in Booking Timeline' : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          marginLeft: '6px',
          padding: '2px 7px',
          borderRadius: '10px',
          fontSize: '10px',
          fontWeight: 700,
          color: resStyle.color,
          background: resStyle.bg,
          border: `1px solid ${resStyle.border}`,
          cursor: resNeedsAction ? 'pointer' : 'default',
          verticalAlign: 'middle',
        }}
      >
        <span>{resStyle.icon}</span>
        <span>{resInfo.label}{resInfo.window ? ` · ${resInfo.window}` : ''}</span>
      </span>
      <h3
        contentEditable={editMode}
        suppressContentEditableWarning
        onBlur={(e) => updateActivityEdit(activeDay, index, 'title', e.currentTarget.innerText)}
        className="timeline-title focus:outline-none"
        style={{ color: isSelected ? 'var(--rc)' : undefined, textDecoration: isDone ? 'line-through' : 'none' }}
      >
        {displayTitle}
      </h3>
      {isOptional && <span className="optional-badge">if energy allows</span>}
      {activity.etiquette && (
        <div
          style={{
            marginTop: '6px',
            marginBottom: '4px',
            fontSize: '11px',
            lineHeight: 1.4,
            color: '#2b3e5c',
            background: 'rgba(56, 88, 168, 0.07)',
            borderLeft: '3px solid #4a628a',
            borderRadius: '0 6px 6px 0',
            padding: '5px 8px',
            fontFamily: 'sans-serif',
          }}
        >
          <strong style={{ color: '#1e3252' }}>🙇 Etiquette:</strong> {activity.etiquette}
        </div>
      )}
      {isSelected && (
      <div className="timeline-item-body">
      <p
        contentEditable={editMode}
        suppressContentEditableWarning
        onBlur={(e) => updateNoteEdit(activeDay, index, e.currentTarget.innerText)}
        className="timeline-note focus:outline-none"
      >
        {displayNote}
      </p>
      <p
        contentEditable={editMode}
        suppressContentEditableWarning
        onBlur={(e) => updateActivityEdit(activeDay, index, 'description', e.currentTarget.innerText)}
        className="timeline-desc focus:outline-none"
      >
        {displayHaiku}
      </p>
      {editMode && (
        <button
          className="haiku-regen-btn"
          title="Regenerate haiku"
          onClick={(e) => {
            e.stopPropagation();
            updateActivityEdit(activeDay, index, 'description', _genHaiku(displayTitle + String(activeDay) + String(index)));
          }}
        >🎋 new haiku</button>
      )}
      {!editMode && (
        <>
        <a href={navUrl} target="_blank" rel="noopener noreferrer" className="navigate-btn"
          onClick={e => e.stopPropagation()}>
          🧭 Directions
        </a>
        <button
          className="navigate-btn"
          style={{ background: '#2a1810', color: '#f8f4ec', borderColor: '#2a1810', cursor: 'pointer' }}
          onClick={(e) => { e.stopPropagation(); openTaxiCard(getTaxiCardInfo(displayTitle, activity.lat, activity.lng)); }}
          title="Full-screen Japanese address card for taxi drivers"
        >
          🚕 Taxi Card
        </button>
        {activityUrls[activity.title] && (
          <a
            href={activityUrls[activity.title]}
            target="_blank"
            rel="noopener noreferrer"
            className="navigate-btn website-btn"
            onClick={e => e.stopPropagation()}
          >
            🌐 Website
          </a>
        )}
        <button
          className={`done-stamp-btn${isDone ? ' done-stamp-btn--done' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleDone(savedKey); }}
        >
          {isDone ? '印 Stamped (済)' : '◯ Stamp Done'}
        </button>
        </>
      )}
      </div>
      )}
      </div>

    </div>
  </>
  );
};

const MealsSection: React.FC = () => {
  const { activeDay, editMode, userEdits, updateMealEdit } = useStore();
  const [open, setOpen] = React.useState(false);
  const dayMeals = meals[activeDay];
  const mealTypes: Array<{ key: 'breakfast' | 'lunch' | 'dinner'; label: string; icon: string }> = [
    { key: 'breakfast', label: 'Breakfast', icon: '☀' }, { key: 'lunch', label: 'Lunch', icon: '◑' }, { key: 'dinner', label: 'Dinner', icon: '☽' }
  ];
  return (
    <div className="meals-container">
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <h4 className="meals-header" style={{ margin: 0 }}>
          🍽️ Suggested Daily Meal Flow
        </h4>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#7a6a5a', fontFamily: 'sans-serif' }}>
          {open ? 'Hide ▴' : 'Show ▾'}
        </span>
      </button>
      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
          {mealTypes.map(({ key, label, icon }) => {
            const defaultMeal = dayMeals?.[key];
            const editedText = userEdits.meals[activeDay]?.[key];
            const displayText = editedText !== undefined ? editedText : (defaultMeal?.text || "");
            return (
              <div key={key} className={`meal-row ${defaultMeal?.booked ? 'booked' : ''}`}>
                <div className="meal-label-col">
                  <span className="text-base">{icon}</span>
                  <span className="meal-type">{label}</span>
                </div>
                <p contentEditable={editMode} suppressContentEditableWarning onBlur={(e) => updateMealEdit(activeDay, key, e.currentTarget.innerText)} className={`meal-text focus:outline-none ${editMode ? 'border-b border-dashed border-[#c87e18] bg-white bg-opacity-40 px-1' : ''}`}>{displayText}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Document uploader (per day, base64 in localStorage)
const DocUploader: React.FC<{ dayId: number }> = ({ dayId }) => {
  const { documents, addDocument, removeDocument } = useStore();
  const docs = documents[dayId] || [];
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        addDocument(dayId, { name: file.name, b64: reader.result as string, mime: file.type });
      };
      reader.readAsDataURL(file);
    });
  };

  const openDoc = (doc: { b64: string; mime: string; name: string }) => {
    const win = window.open();
    if (!win) return;
    if (doc.mime === 'application/pdf') {
      win.document.write(`<iframe src="${doc.b64}" style="width:100%;height:100vh;border:none"/>`);
    } else {
      win.document.write(`<img src="${doc.b64}" style="max-width:100%"/>`);
    }
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <h5 style={{ fontFamily: 'var(--font-display)', fontSize: '0.68rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--rc)', marginBottom: '10px' }}>
        📎 Documents & Confirmations
      </h5>
      <input ref={inputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" multiple style={{ display: 'none' }}
        onChange={e => handleFiles(e.target.files)} />
      <button className="doc-upload-btn" onClick={() => inputRef.current?.click()}>
        + Upload PDF or image
      </button>
      {docs.length > 0 && (
        <div className="doc-list">
          {docs.map((doc, idx) => (
            <div key={idx} className="doc-item">
              <span className="doc-item-name">📄 {doc.name}</span>
              <div className="doc-item-actions">
                <button className="doc-item-btn doc-item-view" onClick={() => openDoc(doc)}>View</button>
                <button className="doc-item-btn doc-item-del" onClick={() => removeDocument(dayId, idx)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Full-day card modal (slide-up drawer)
// ── Day schedule timeline ─────────────────────────────────────────────────
function parseTimeHours(str: string): number {
  if (!str) return 12;
  const lower = str.toLowerCase();
  if (lower.includes('afternoon') || lower.includes('transit baseline')) return 13.5;
  if (lower.includes('morning') || lower.includes('home base')) return 8;
  if (lower.includes('evening') || lower.includes('return')) return 21;
  const m = str.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (!m) return 12;
  let h = parseInt(m[1]);
  const min = parseInt(m[2]);
  const period = m[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h + min / 60;
}

const TYPE_COLORS: Record<string, string> = {
  hotel:      '#b8681a',
  restaurant:  '#b83428',
  museum:      '#3858a8',
  shop:        '#2a7868',
  transit:     '#5878a8',
  nature:      '#3a7838',
};
const TYPE_BG: Record<string,string> = {
  hotel:      'rgba(184,104,26,0.08)',
  restaurant:  'rgba(184,52,40,0.07)',
  museum:      'rgba(56,88,168,0.07)',
  shop:        'rgba(42,120,104,0.07)',
  transit:     'rgba(88,120,168,0.06)',
  nature:      'rgba(58,120,56,0.07)',
};

const ReservationsPanel: React.FC = () => {
  const { activeDay, reservations, updateReservation } = useStore();
  const [isOpen, setIsOpen] = React.useState(false);
  const res = reservations[activeDay] || {};

  const handleField = (field: string, val: string) =>
    updateReservation(activeDay, { [field]: val });

  const addBooking = () =>
    updateReservation(activeDay, {
      restaurantBookings: [...(res.restaurantBookings || []), { name: '', time: '', notes: '' }]
    });

  const updateBooking = (idx: number, key: string, val: string) => {
    const list = [...(res.restaurantBookings || [])];
    (list[idx] as any)[key] = val;
    updateReservation(activeDay, { restaurantBookings: list });
  };

  const removeBooking = (idx: number) =>
    updateReservation(activeDay, {
      restaurantBookings: (res.restaurantBookings || []).filter((_, i) => i !== idx)
    });

  const fieldStyle = { backgroundColor: '#f2e8d0', border: '1px solid #cdbf9c', padding: '7px 10px', borderRadius: '4px', outline: 'none', fontFamily: 'var(--font-body)', fontSize: '0.88rem', width: '100%' };

  return (
    <div style={{ marginTop: '32px', border: '1px solid var(--paper-fold)', borderRadius: '6px', background: 'rgba(230,216,190,0.3)' }}>
      <button
        onClick={() => setIsOpen(o => !o)}
        style={{ width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-fade)', border: 'none', background: 'transparent', cursor: 'pointer' }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen style={{ width: '15px', height: '15px' }} /> Bookings & Documents
        </span>
        {isOpen ? <ChevronUp style={{ width: '15px', height: '15px' }} /> : <ChevronDown style={{ width: '15px', height: '15px' }} />}
      </button>

      {isOpen && (
        <div style={{ padding: '16px', borderTop: '1px solid var(--paper-fold)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.68rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--rc)', marginBottom: '10px' }}>🏨 Hotel / Ryokan</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input placeholder="Confirmation #" value={res.hotelConfirmation || ''} onChange={e => handleField('hotelConfirmation', e.target.value)} style={fieldStyle} />
              <input placeholder="Check-in time"  value={res.hotelCheckIn    || ''} onChange={e => handleField('hotelCheckIn',    e.target.value)} style={fieldStyle} />
              <input placeholder="Address"        value={res.hotelAddress    || ''} onChange={e => handleField('hotelAddress',    e.target.value)} style={{...fieldStyle, gridColumn:'1/-1'}} />
              <input placeholder="Phone"          value={res.hotelPhone      || ''} onChange={e => handleField('hotelPhone',      e.target.value)} style={fieldStyle} />
              <input placeholder="Transport ref"  value={res.transportRef    || ''} onChange={e => handleField('transportRef',    e.target.value)} style={fieldStyle} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.68rem', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--rc)' }}>🍽 Restaurant Bookings</p>
              <button onClick={addBooking} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--rc)', fontFamily: 'var(--font-display)' }}>
                <Plus style={{ width: '13px', height: '13px' }} /> Add
              </button>
            </div>
            {(res.restaurantBookings || []).map((b, i) => (
              <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                <input placeholder="Name" value={b.name}  onChange={e => updateBooking(i,'name', e.target.value)} style={{...fieldStyle, width:'35%'}} />
                <input placeholder="Time" value={b.time}  onChange={e => updateBooking(i,'time', e.target.value)} style={{...fieldStyle, width:'20%'}} />
                <input placeholder="Notes"value={b.notes} onChange={e => updateBooking(i,'notes',e.target.value)} style={{...fieldStyle, flex:1}} />
                <button onClick={() => removeBooking(i)} style={{ border:'none', background:'none', cursor:'pointer', color:'var(--ghibli-red)', padding:'4px', flexShrink:0 }}>
                  <Trash style={{ width:'14px', height:'14px' }} />
                </button>
              </div>
            ))}
          </div>

          <DocUploader dayId={activeDay} />
        </div>
      )}
    </div>
  );
};

const DayScheduleTimeline: React.FC<{ day: number; color: string; compact?: boolean; onSelectBlock?: (block: TimelineBlock) => void }> = ({ day, color, compact, onSelectBlock }) => {
  const { plannedStops, reflowDayPlan, autoPlotDayPlan } = useStore();
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const acts = activities[day] || [];
  const dayPlanned = plannedStops[day] || [];
  const hotel = hotelAnchors[day] ?? undefined;

  const analysis = analyzeDaySchedule(acts, dayPlanned, hotel);
  const { blocks, activityMins, transitMins, totalKm, freeBufferMins, conflictCount, paceLabel, paceColor, paceBg, dayAlerts } = analysis;

  const DAY_START = 7 * 60;
  const DAY_END = 23 * 60;
  const SPAN = DAY_END - DAY_START;
  const pct = (m: number) => Math.min(100, Math.max(0, ((m - DAY_START) / SPAN) * 100));

  const axisHours = compact ? [8, 12, 17, 21] : [7, 9, 12, 15, 18, 21, 23];
  const fmtH = (h: number) => h === 12 ? '12pm' : h < 12 ? `${h}am` : `${h - 12}pm`;

  const trackH = compact ? 38 : 54;
  const dotR = compact ? 6 : 7.5;
  const labelOffset = compact ? 16 : 21;

  const categoryColor: Record<string, string> = {
    ...TYPE_COLORS,
    restaurants: '#b83428',
    cafes_bars: '#6d28d9',
    museums: '#3858a8',
    gardens: '#2f6f3e',
    shopping: '#0f766e',
    misc: '#a06010',
  };

  return (
    <div style={{ userSelect: 'none' }}>
      {/* Header + live 4-tier Busy/Slow pace pill */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: compact ? '6px' : '10px' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase', color, opacity: 0.85, fontWeight: 700 }}>
          Day at a Glance
        </span>
        <span style={{
          fontFamily: 'sans-serif',
          fontSize: compact ? '10.5px' : '11.5px',
          fontWeight: 800,
          color: paceColor,
          background: paceBg,
          border: `1px solid ${paceColor}45`,
          padding: '2px 9px',
          borderRadius: '999px',
          transition: 'all 0.25s ease',
        }}>
          {paceLabel}
        </span>
      </div>

      {/* Timeline track */}
      <div style={{ position: 'relative', height: `${trackH}px`, marginBottom: '12px' }}>
        {/* Base track */}
        <div style={{
          position: 'absolute', left: 0, right: 0,
          top: `${trackH / 2 - 2}px`, height: '4px',
          background: 'var(--paper-fold)', borderRadius: '2px',
        }} />

        {/* Transit bars (amber = travel time, red = collision) */}
        {blocks.map((b) => {
          if (!b.transitFromPrev || b.transitStartMins === undefined) return null;
          const tStart = b.transitStartMins;
          const tEnd = tStart + b.transitFromPrev.mins;
          const left = pct(tStart);
          const width = Math.max(1.2, pct(tEnd) - left);
          const isConflict = (b.transitConflictMins || 0) > 0;
          return (
            <div
              key={`tr_${b.id}`}
              title={`${b.transitFromPrev.icon} ${b.transitFromPrev.label} (${b.transitFromPrev.km.toFixed(1)} km)`}
              style={{
                position: 'absolute',
                left: `${left}%`,
                width: `${width}%`,
                top: `${trackH / 2 - 3}px`,
                height: '6px',
                borderRadius: '2px',
                background: isConflict
                  ? 'repeating-linear-gradient(45deg, #dc2626, #dc2626 3px, #fecaca 3px, #fecaca 6px)'
                  : 'repeating-linear-gradient(90deg, #b45309 0px, #b45309 4px, transparent 4px, transparent 7px)',
                opacity: isConflict ? 0.95 : 0.72,
              }}
            />
          );
        })}

        {/* Activity duration bars */}
        {blocks.map((b) => {
          const left = pct(b.startMins);
          const width = Math.max(1.6, pct(b.startMins + b.durationMins) - left);
          const barColor = b.kind === 'planned' ? '#7c3aed' : (categoryColor[b.type] || color);
          const isHov = hoveredId === b.id;
          return (
            <div
              key={`bar_${b.id}`}
              onMouseEnter={() => setHoveredId(b.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === b.id ? null : prev))}
              onClick={() => onSelectBlock?.(b)}
              style={{
                position: 'absolute',
                left: `${left}%`,
                width: `${width}%`,
                top: `${trackH / 2 - 6}px`,
                height: '12px',
                borderRadius: '999px',
                background: barColor,
                opacity: isHov ? 0.62 : 0.34,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                zIndex: isHov ? 4 : 2,
              }}
            />
          );
        })}

        {/* Activity dots + general category labels + rich hover popover */}
        {blocks.map((b, i) => {
          const x = pct(b.startMins);
          const tc = b.kind === 'planned' ? '#6d28d9' : (categoryColor[b.type] || color);
          const above = i % 2 === 0;
          const showLabel = !compact && blocks.length <= 9;
          const isHov = hoveredId === b.id;
          const popAlignStyle: React.CSSProperties =
            x < 22
              ? { left: 0 }
              : x > 78
                ? { right: 0 }
                : { left: '50%', transform: 'translateX(-50%)' };
          return (
            <div
              key={`dot_${b.id}`}
              onMouseEnter={() => setHoveredId(b.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === b.id ? null : prev))}
              onClick={() => onSelectBlock?.(b)}
              role="button"
              tabIndex={0}
              aria-label={`${b.title} at ${formatCompactTime(b.startMins)}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBlock?.(b);
                }
              }}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: 0,
                height: `${trackH}px`,
                width: '0px',
                cursor: 'pointer',
                zIndex: isHov ? 60 : 5,
              }}
            >
              <div
                style={{
                  width: `${dotR * 2}px`, height: `${dotR * 2}px`,
                  borderRadius: '50%', background: tc,
                  border: b.kind === 'planned' ? '2px solid #f59e0b' : '2px solid var(--paper)',
                  position: 'absolute',
                  top: `${trackH / 2 - dotR}px`,
                  left: `-${dotR}px`,
                  boxShadow: isHov ? `0 0 0 4px ${tc}33, 0 2px 8px rgba(0,0,0,0.28)` : '0 1px 4px rgba(0,0,0,0.22)',
                  transform: isHov ? 'scale(1.22)' : 'scale(1)',
                  transition: 'all 0.16s ease',
                }}
              />
              {showLabel && (
                <div style={{
                  position: 'absolute',
                  top: above ? `${trackH / 2 - dotR - labelOffset + 2}px` : `${trackH / 2 + dotR + 3}px`,
                  left: '-38px', width: '76px',
                  textAlign: 'center',
                  fontFamily: 'sans-serif',
                  fontSize: '9.5px', fontWeight: 700,
                  color: tc, lineHeight: 1.15,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  opacity: isHov ? 1 : 0.9,
                }}>
                  {b.glanceLabel}
                </div>
              )}
              {isHov && !compact && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: `${trackH + 4}px`,
                    ...popAlignStyle,
                    width: '236px',
                    background: '#fffcf5',
                    border: `1.5px solid ${tc}66`,
                    borderRadius: '10px',
                    padding: '9px 11px',
                    boxShadow: '0 10px 26px rgba(30,18,8,0.22)',
                    pointerEvents: 'none',
                    zIndex: 80,
                    fontFamily: 'sans-serif',
                    textAlign: 'left',
                    color: '#1e1208',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '6px', marginBottom: '3px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, lineHeight: 1.25, color: '#1e1208' }}>
                      {b.glanceIcon} {b.title}
                    </div>
                    <span style={{
                      flexShrink: 0,
                      fontSize: '9px',
                      fontWeight: 800,
                      padding: '1.5px 5px',
                      borderRadius: '999px',
                      background: b.kind === 'planned' ? '#ede9fe' : `${tc}18`,
                      color: b.kind === 'planned' ? '#5b21b6' : tc,
                      border: `1px solid ${b.kind === 'planned' ? '#c4b5fd' : `${tc}40`}`,
                    }}>
                      {b.kind === 'planned' ? 'Planned' : 'Locked'}
                    </span>
                  </div>
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: tc, marginBottom: (b.cuisineStyle || b.neighborhood || b.price || b.desc) ? '4px' : '3px' }}>
                    {formatMinsToTime(b.startMins)} → {formatCompactTime(b.startMins + b.durationMins)} ({formatDurationCompact(b.durationMins)})
                  </div>
                  {(b.cuisineStyle || b.neighborhood || b.price) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', marginBottom: b.desc ? '4px' : '3px' }}>
                      {b.cuisineStyle && (
                        <span style={{ fontSize: '9.5px', fontWeight: 700, background: '#fdf0ee', color: '#8a2018', border: '1px solid #e8b8b0', borderRadius: '999px', padding: '1px 6px' }}>
                          {b.cuisineStyle}
                        </span>
                      )}
                      {b.neighborhood && (
                        <span style={{ fontSize: '9.5px', fontWeight: 700, background: 'rgba(0,0,0,0.05)', color: '#4a3a2a', borderRadius: '999px', padding: '1px 6px' }}>
                          {b.neighborhood}
                        </span>
                      )}
                      {b.price && (
                        <span style={{ fontSize: '9.5px', fontWeight: 700, background: '#f2f7f0', color: '#2f6f3e', border: '1px solid #cce2c4', borderRadius: '999px', padding: '1px 6px' }}>
                          {b.price}
                        </span>
                      )}
                    </div>
                  )}
                  {b.desc && (
                    <div style={{
                      fontSize: '10.5px',
                      lineHeight: 1.35,
                      color: '#4a3a2a',
                      marginBottom: '4px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {b.desc}
                    </div>
                  )}
                  <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#7a6852' }}>
                    Click to jump to stop ↓
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hour axis */}
      <div style={{ position: 'relative', height: '13px', marginBottom: compact ? '0px' : '8px' }}>
        {axisHours.map(h => (
          <span key={h} style={{
            position: 'absolute',
            left: `${pct(h * 60)}%`, transform: 'translateX(-50%)',
            fontFamily: 'var(--font-mono)', fontSize: '0.56rem',
            color: 'var(--ink-light)', opacity: 0.65,
          }}>
            {fmtH(h)}
          </span>
        ))}
      </div>

      {/* Live Time & Transit Budget Strip */}
      {!compact && blocks.length > 0 && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px 10px',
          paddingTop: '7px',
          borderTop: '1px dashed var(--paper-fold)',
          fontFamily: 'sans-serif',
          fontSize: '10.5px',
          color: '#4a3828',
        }}>
          <span><strong>⏱ {formatDurationCompact(activityMins)}</strong> activities</span>
          <span><strong>🚇 {formatDurationCompact(transitMins)}</strong> transit ({totalKm.toFixed(1)} km)</span>
          <span><strong>🌤 {formatDurationCompact(freeBufferMins)}</strong> open buffer</span>
          {conflictCount > 0 && (
            <span style={{ fontWeight: 800, color: '#b5281c', background: '#ffecea', border: '1px solid #f5b5ad', padding: '1px 7px', borderRadius: '999px' }}>
              ⚠️ {conflictCount} conflict{conflictCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* Day-level Alerts & One-Tap Actions */}
      {!compact && dayAlerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '7px', fontFamily: 'sans-serif' }}>
          {dayAlerts.map((al, i) => {
            const isErr = al.severity === 'error';
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                  padding: '5px 8px',
                  borderRadius: '6px',
                  fontSize: '10.5px',
                  fontWeight: 600,
                  lineHeight: 1.35,
                  background: isErr ? '#fff0ed' : '#fff8e1',
                  color: isErr ? '#991b1b' : '#92400e',
                  borderLeft: `3px solid ${isErr ? '#dc2626' : '#d97706'}`,
                }}
              >
                <span>{isErr ? '⚠️ ' : '💡 '}{al.message}</span>
                {al.action === 'reflow' && dayPlanned.length > 0 && (
                  <button
                    onClick={() => reflowDayPlan(day)}
                    style={{
                      padding: '2.5px 8px',
                      borderRadius: '999px',
                      border: 'none',
                      background: '#dc2626',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ⇄ Re-flow Times
                  </button>
                )}
                {al.action === 'optimize' && dayPlanned.length >= 2 && (
                  <button
                    onClick={() => autoPlotDayPlan(day)}
                    style={{
                      padding: '2.5px 8px',
                      borderRadius: '999px',
                      border: 'none',
                      background: '#6d28d9',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🧭 Optimize Route
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── Inline Phrasebook ────────────────────────────────────────────────────────

const PhrasebookInline: React.FC = () => {
  const [expanded, setExpanded] = React.useState(false);
  const [openCat, setOpenCat] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="pbi-wrap">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '8px 12px',
          background: 'rgba(255,255,255,0.55)',
          border: '1px solid #d9cbb0',
          borderRadius: '10px',
          cursor: 'pointer',
          color: '#2a1810',
          fontFamily: 'sans-serif',
          textAlign: 'left',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '12.5px', color: '#8a2018', whiteSpace: 'nowrap' }}>
            言葉 Quick Japanese Phrases
          </span>
          <span className="pbi-subtitle" style={{ fontSize: '10.5px', color: '#7a6852', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Greetings · Dining · Taxi
          </span>
        </span>
        <span style={{ fontSize: '12px', color: '#7a6852', flexShrink: 0 }}>{expanded ? '▾' : '▸'}</span>
      </button>
      {expanded && (
        <>
          <div className="pbi-tabs" style={{ marginTop: '8px' }}>
            {_phrases.map(({ cat }) => (
              <button
                key={cat}
                className={`pbi-tab ${openCat === cat ? 'active' : ''}`}
                onClick={() => setOpenCat(openCat === cat ? null : cat)}
              >{cat}</button>
            ))}
          </div>
          {openCat && (() => {
            const items = _phrases.find(p => p.cat === openCat)?.items || [];
            return (
              <div className="pbi-grid">
                {items.map((p, i) => {
                  const id = `pbi_${openCat}_${i}`;
                  return (
                    <div key={id} className="pbi-card">
                      <span className="pbi-jp">{p.jp}</span>
                      <span className="pbi-rom">{p.rom}</span>
                      <span className="pbi-en">{p.en}</span>
                      <button className="pbi-speak" onClick={() => _speak(p.jp)} title="Hear pronunciation">🔊</button>
                      <button className="pbi-copy" onClick={() => copy(p.jp, id)} title="Copy">
                        {copied === id ? '✓' : '⿻'}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
};

// ── Phrasebook ─────────────────────────────────────────────────────────────
interface ReturnOption { icon: string; mode: string; time: string; note?: string; }
interface ReturnTransitData { options: ReturnOption[]; warning?: string; }

const returnTransits: Record<number, ReturnTransitData> = {
  1:  { options: [
        { icon:'🚶', mode:'Walk along Chuo-dori back to hotel', time:'~5 min', note:'Same block' },
      ]},
  2:  { options: [
        { icon:'🚶', mode:'Walk via Ginza', time:'~15 min' },
        { icon:'🚇', mode:'Hibiya Line 1 stop from Hibiya to Ginza', time:'~8 min', note:'Until ~12:30am' },
        { icon:'🚕', mode:'Taxi from Yurakucho', time:'~8 min', note:'¥1,000–1,400' },
      ]},
  3:  { options: [
        { icon:'🚇', mode:'Asakusa Line → Higashi-Ginza', time:'~25 min', note:'Until ~12:30am' },
        { icon:'🚕', mode:'Taxi from Asakusa', time:'~25 min', note:'¥2,500–3,500' },
        { icon:'🚗', mode:'Uber (available in Tokyo, book via app)', time:'~25 min' },
      ]},
  4:  { warning:'Trains end ~12:30am — Midnight Ramen finishes around 2am. Taxi or Uber only.',
        options: [
        { icon:'🚕', mode:'Taxi from Shinjuku (stand outside Kabukicho)', time:'~20 min', note:'¥3,000–4,000' },
        { icon:'🚗', mode:'Uber or GO taxi app (pre-book before leaving ramen)', time:'~20 min', note:'Same price, no language barrier' },
      ]},
  5:  { options: [
        { icon:'🚇', mode:'Marunouchi Line → Ginza-itchome', time:'~15 min', note:'Until ~12:30am' },
        { icon:'🚕', mode:'Taxi from Shinjuku-sanchome', time:'~18 min', note:'¥2,000–3,000' },
        { icon:'🚗', mode:'Uber', time:'~18 min' },
      ]},
  8:  { options: [
        { icon:'🚇', mode:'Osaka Metro Tanimachi Line → Nakanoshima area', time:'~20 min', note:'Until ~12:30am' },
        { icon:'🚕', mode:'Taxi from Shinsekai', time:'~20 min', note:'¥1,500–2,500' },
      ]},
  9:  { options: [
        { icon:'🚂', mode:'JR/Hanshin from Sannomiya → Osaka, Metro to Nakanoshima', time:'~50 min', note:'Last train ~12:30am' },
        { icon:'🚕', mode:'Taxi from Kobe Sannomiya', time:'~45 min', note:'¥6,000–9,000' },
        { icon:'🚗', mode:'Uber (book ahead — limited in Kobe)', time:'~45 min' },
      ]},
  10: { options: [
        { icon:'🚇', mode:'Osaka Metro from Shinsaibashi to Nakanoshima', time:'~15 min', note:'Until ~12:30am' },
        { icon:'🚕', mode:'Taxi from Namba', time:'~15 min', note:'¥1,500–2,000' },
      ]},
  11: { options: [
        { icon:'🚶', mode:'Walk through Namba / Nishi-Nihonbashi', time:'~20 min' },
        { icon:'🚇', mode:'Metro from Nipponbashi → 2 stops', time:'~10 min', note:'Early afternoon, trains plentiful' },
      ]},
  12: { options: [
        { icon:'🚂', mode:'Hanshin Main Line → Osaka-Namba, Metro to Conrad', time:'~45 min', note:'Post-game crowds — expect wait' },
        { icon:'🚕', mode:'Taxi from Koshien (queue outside stadium)', time:'~50 min', note:'¥5,000–8,000' },
        { icon:'🚗', mode:'Uber (pre-book 10 min before game ends)', time:'~45 min' },
      ]},
  13: { options: [
        { icon:'🚕', mode:'Taxi from Higashiyama', time:'~12 min', note:'¥1,200–1,800' },
        { icon:'🚶', mode:'Walk downhill along Higashiyama-dori', time:'~25 min' },
        { icon:'🚌', mode:'Kyoto City Bus 206 toward Kyoto Station', time:'~20 min', note:'Last bus check before going' },
      ]},
  14: { options: [
        { icon:'🚕', mode:'Taxi from Nanzen-ji', time:'~15 min', note:'¥1,500–2,000' },
        { icon:'🚶', mode:'Walk downhill (pleasant in June evening)', time:'~30 min' },
      ]},
  15: { options: [
        { icon:'🚕', mode:'Taxi from Nishiki area', time:'~12 min', note:'¥1,200–1,800' },
        { icon:'🚶', mode:'Walk south on Karasuma-dori', time:'~20 min' },
      ]},
  16: { warning:'Late return from Gion (~11pm) — taxis plentiful at this hour, no need to rush.',
        options: [
        { icon:'🚕', mode:'Taxi from Hanamikoji (stand on Shijo-dori)', time:'~10 min', note:'¥1,000–1,500, very easy' },
        { icon:'🚶', mode:'Walk along Gojo-dori', time:'~20 min' },
        { icon:'🚗', mode:'Uber (available in Kyoto)', time:'~10 min' },
      ]},
  18: { warning:'Final night — early Haruka Express tomorrow morning. Home by midnight.',
        options: [
        { icon:'🚕', mode:'Taxi from Gion (corner of Hanamikoji)', time:'~10 min', note:'¥1,000–1,500' },
        { icon:'🚶', mode:'Walk via Shijo → Kawaramachi → Shichijo', time:'~20 min' },
        { icon:'🚗', mode:'Uber (pre-book for peace of mind)', time:'~10 min' },
      ]},
};

const ReturnTransitCard: React.FC<{ data: ReturnTransitData; hotelName: string }> = ({ data, hotelName }) => {
  const { activeDay } = useStore();
  const color = regionColors[regionMap[activeDay]];
  return (
    <div style={{ marginTop: '4px', borderTop: '1px dashed var(--paper-fold)', paddingTop: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <span style={{ fontSize: '13px' }}>🏨</span>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.67rem', fontWeight: 700, letterSpacing: '1.8px', textTransform: 'uppercase', color }}>Return to {hotelName}</span>
      </div>
      {data.warning && (
        <div style={{ fontSize: '11px', color: '#b83020', fontWeight: 600, marginBottom: '8px', padding: '6px 10px', background: 'rgba(184,48,32,0.06)', borderRadius: '5px', borderLeft: '3px solid #b83020' }}>
          ⚠ {data.warning}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {data.options.map((opt, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', padding: '7px 10px', background: 'rgba(0,0,0,0.025)', borderRadius: '5px' }}>
            <span style={{ fontSize: '15px', flexShrink: 0 }}>{opt.icon}</span>
            <span style={{ flex: 1, color: 'var(--ink)', lineHeight: 1.4 }}>{opt.mode}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', color, fontWeight: 600, flexShrink: 0, fontSize: '11px' }}>{opt.time}</span>
            {opt.note && <span style={{ fontSize: '10px', color: 'var(--ink-fade)', flexShrink: 0, maxWidth: '90px', textAlign: 'right', lineHeight: 1.3 }}>{opt.note}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};


const JournalPane: React.FC = () => {
  const {
    activeDay, doneActivities, aiSuggestions, rainMode, toggleTakkyubin,
    plannedStops, removePlannedStop, nudgePlannedStopTime, setPlannedStopTime, nudgePlannedStopDuration,
    movePlannedStop, reorderPlannedStops, reflowDayPlan, autoPlotDayPlan, clearDayPlan, selectGuideItem, selectActivity,
  } = useStore();
  const openTaxiCard = React.useContext(TaxiContext);
  const region = regionMap[activeDay];
  const color = regionColors[region];
  const hero = REGION_HEROES[region] || REGION_HEROES.tokyo;

  const [animClass, setAnimClass] = React.useState('');
  const [scrollPct, setScrollPct] = React.useState(0);
  const [draggedGuideId, setDraggedGuideId] = React.useState<string | null>(null);
  const [dragOverGuideId, setDragOverGuideId] = React.useState<string | null>(null);
  const [highlightedStopId, setHighlightedStopId] = React.useState<string | null>(null);
  const highlightTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevDayRef = React.useRef(activeDay);

  React.useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleJumpToBlock = (block: TimelineBlock) => {
    const domId = `schedule-stop-${block.id}`;
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setHighlightedStopId(block.id);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedStopId((prev) => (prev === block.id ? null : prev));
    }, 1800);
    if (block.kind === 'locked') {
      const idx = parseInt(block.id.replace('locked_', ''), 10);
      if (!Number.isNaN(idx)) selectActivity(`${activeDay}_${idx}`, block.lat, block.lng);
    } else {
      selectGuideItem(block.id, block.lat, block.lng);
    }
  };

  React.useEffect(() => {
    const wrapper = document.querySelector('.journal-pane-wrapper') as HTMLElement;
    if (!wrapper) return;
    wrapper.scrollTop = 0;
    setScrollPct(0);
    if (prevDayRef.current === activeDay) return;
    const fwd = activeDay > prevDayRef.current;
    prevDayRef.current = activeDay;
    setAnimClass(fwd ? 'day-slide-fwd' : 'day-slide-back');
    const t = setTimeout(() => setAnimClass(''), 380);
    return () => clearTimeout(t);
  }, [activeDay]);

  React.useEffect(() => {
    const wrapper = document.querySelector('.journal-pane-wrapper') as HTMLElement;
    if (!wrapper) return;
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = wrapper;
      setScrollPct(scrollHeight <= clientHeight ? 0 : (scrollTop / (scrollHeight - clientHeight)) * 100);
    };
    wrapper.addEventListener('scroll', onScroll, { passive: true });
    return () => wrapper.removeEventListener('scroll', onScroll);
  }, []);
  const metadata = dayMeta[activeDay];
  const dateInfo = getTripDateInfo(activeDay);
  const shortTitle = metadata.title.replace(/^Day\s+\d+\s*\([^)]+\):\s*/i, '');

  const _acts = activities[activeDay] || [];
  const dayPlanned = plannedStops[activeDay] || [];

  type MergedEntry =
    | { kind: 'locked'; act: any; idx: number; startMins: number; lat: number; lng: number; title: string }
    | { kind: 'planned'; stop: PlannedStop; startMins: number; lat: number; lng: number; title: string };

  const mergedEntries: MergedEntry[] = [
    ..._acts.map((act: any, idx: number): MergedEntry => ({
      kind: 'locked',
      act,
      idx,
      startMins: parseTimeLabelToMins(act.time),
      lat: act.lat,
      lng: act.lng,
      title: act.title,
    })),
    ...dayPlanned.map((stop): MergedEntry => ({
      kind: 'planned',
      stop,
      startMins: stop.startMins,
      lat: stop.lat,
      lng: stop.lng,
      title: stop.title,
    })),
  ].sort((a, b) => a.startMins - b.startMins);

  return (
    <div className="journal-pane" style={{ '--rc': color } as React.CSSProperties}>
      <div className="scroll-progress-wrap"><div className="scroll-progress-fill" style={{ width: `${scrollPct}%` }} /></div>
      <div className={`${animClass} journal-stack`}>
        <JapanLiveStrip />
        <div className="region-hero" style={{ background: hero.gradient }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span className="region-tag" style={{ marginBottom: 0 }}>{region} Region · Day {activeDay}</span>
            <span className="hero-date-pill">📅 {dateInfo.weekday}, {dateInfo.dateLabel}</span>
          </div>
          <h2 className="day-title"><span style={{ color }}>〜</span> {shortTitle}</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div className="lodging-badge-row" style={{ marginBottom: 0 }}>
              <span className="lodging-badge">LODGING</span>
              <span className="lodging-name">{metadata.lodging}</span>
            </div>
            <span className="region-hero-tagline">{hero.tagline}</span>
          </div>
        </div>
        {rainMode && <RainModeDayCard day={activeDay} />}

        <PhrasebookInline />

        {(activeDay === 4 || activeDay === 5 || activeDay === 8 || activeDay === 9) && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background:
                activeDay === 8 || activeDay === 9
                  ? 'linear-gradient(135deg, rgba(184,68,40,0.09) 0%, rgba(255,246,238,0.95) 100%)'
                  : 'linear-gradient(135deg, rgba(200,126,24,0.09) 0%, rgba(255,250,235,0.95) 100%)',
              border: `1.5px solid ${activeDay === 8 || activeDay === 9 ? '#d98c72' : '#d9a84e'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: '12px', lineHeight: 1.45, color: '#2a1810', fontFamily: 'sans-serif', flex: 1, minWidth: '210px' }}>
              {activeDay === 8 || activeDay === 9 ? (
                <>
                  <strong>📦 ESSENTIAL Takkyubin Move:</strong> Forward big suitcases from{' '}
                  <strong>Hyatt Place Kyoto → Tokyo Hotel</strong> {activeDay === 8 ? 'tonight' : 'by 9:30 AM'} so you ride hands-free to Gora Kadan!
                </>
              ) : (
                <>
                  <strong>📦 Hands-Free Yamazaki Tip:</strong> Ship big rollers from{' '}
                  <strong>Osaka Station Hotel → Hyatt Place Kyoto</strong> (Sat afternoon) or drop them at Kyoto Station coin lockers Sun AM.
                </>
              )}
            </div>
            <button
              onClick={toggleTakkyubin}
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                border: 'none',
                background: activeDay === 8 || activeDay === 9 ? '#b84428' : '#8a5a18',
                color: '#fff',
                fontSize: '11.5px',
                fontWeight: 700,
                fontFamily: 'sans-serif',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {activeDay === 8 || activeDay === 9 ? 'Open Voucher & Guide →' : 'How Takkyubin Works →'}
            </button>
          </div>
        )}

        {/* ── SECTION 1: TODAY'S SCHEDULE (Locked-In + Built-In Day Planner) ── */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', borderBottom: `2px solid ${color}30`, paddingBottom: '6px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
              📅 Today&apos;s Schedule
              <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#6a5a48', fontFamily: 'sans-serif', marginLeft: '8px' }}>
                Locked-In + Added Stops
              </span>
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              {dayPlanned.length > 0 && (
                <>
                  <button
                    onClick={() => reflowDayPlan(activeDay)}
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      fontFamily: 'sans-serif',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: '1px solid #c4b5fd',
                      background: '#f5f3ff',
                      color: '#5b21b6',
                      cursor: 'pointer',
                    }}
                    title="Keep your exact chosen order and recalculate times around travel & open hours"
                  >
                    ⇄ Re-flow Times
                  </button>
                  <button
                    onClick={() => autoPlotDayPlan(activeDay)}
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      fontFamily: 'sans-serif',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: 'none',
                      background: '#6d28d9',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                    title="Reorder your added spots geographically around locked anchors to minimize transit"
                  >
                    🧭 Optimize Route
                  </button>
                  <button
                    onClick={() => clearDayPlan(activeDay)}
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      fontFamily: 'sans-serif',
                      padding: '4px 9px',
                      borderRadius: '999px',
                      border: '1px solid #d0c8b8',
                      background: 'rgba(255,255,255,0.85)',
                      color: '#6a5a48',
                      cursor: 'pointer',
                    }}
                  >
                    ✕ Clear Added
                  </button>
                </>
              )}
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  fontFamily: 'sans-serif',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  background: _acts.length === 0 && dayPlanned.length === 0 ? '#dcfce7' : `${color}15`,
                  color: _acts.length === 0 && dayPlanned.length === 0 ? '#166534' : color,
                  border: `1px solid ${_acts.length === 0 && dayPlanned.length === 0 ? '#86efac' : `${color}35`}`,
                }}
              >
                {_acts.length === 0 && dayPlanned.length === 0
                  ? '100% Flexible'
                  : `${_acts.length} locked${dayPlanned.length > 0 ? ` · ${dayPlanned.length} added` : ''}`}
              </span>
            </div>
          </div>

          {mergedEntries.length === 0 ? (
            <div
              style={{
                padding: '15px 17px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, rgba(220,252,231,0.65) 0%, rgba(240,253,244,0.85) 100%)',
                border: '1.5px solid #86efac',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span style={{ fontSize: '22px', flexShrink: 0 }}>✨</span>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>
                  100% Open Day — No Timed Bookings!
                </div>
                <div style={{ fontSize: '12px', color: '#14532d', marginTop: '2px' }}>
                  Tap <strong>+ Add to Plan</strong> on any spot below to build your route, times &amp; transit.
                </div>
              </div>
            </div>
          ) : (
            <>
              {mergedEntries.length > 0 && (
                <div className="schedule-timeline-wrap" style={{ position: 'relative', overflow: 'visible', padding: '14px 16px 10px', background: 'rgba(0,0,0,0.025)', borderRadius: '8px', border: '1px solid var(--paper-fold)' }}>
                  <DayScheduleTimeline day={activeDay} color={color} onSelectBlock={handleJumpToBlock} />
                </div>
              )}
              {dayPlanned.length >= 2 && (
                <div style={{ fontSize: '11px', color: '#5b21b6', background: '#f5f3ff', border: '1px dashed #c4b5fd', borderRadius: '7px', padding: '5px 10px', fontFamily: 'sans-serif' }}>
                  <strong>Rearrange:</strong> Drag <strong>⠿</strong> or tap <strong>↑ ↓</strong> — arrival times, transit &amp; day pace update automatically.
                </div>
              )}
              {(() => {
                const totalActs = _acts.length;
                if (totalActs === 0) return null;
                const doneCount = _acts.filter((_: any, i: number) => doneActivities[`${activeDay}_${i}`]).length;
                if (doneCount === 0) return null;
                const pct = (doneCount / totalActs) * 100;
                return (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontFamily: 'var(--font-display)', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--ink-fade)', marginBottom: '5px' }}>
                      <span>{doneCount} of {totalActs} completed</span>
                      <span style={{ color }}>{Math.round(pct)}%</span>
                    </div>
                    <div style={{ height: '3px', background: 'var(--paper-fold)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '2px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })()}
              <div className="day-scroll-layout">
                <div className="timeline-container">
                  {hotelAnchors[activeDay] && (() => {
                    const hotel = hotelAnchors[activeDay]!;
                    const first = mergedEntries[0];
                    const firstLeg = first ? estimateTransitLeg(hotel, first) : null;
                    return (
                      <div style={{ marginBottom: '14px', padding: '10px 14px', background: 'rgba(0,0,0,0.025)', borderRadius: '7px', border: '1px solid var(--paper-fold)', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '18px', flexShrink: 0 }}>🏨</span>
                        <div style={{ flex: 1, minWidth: '140px' }}>
                          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color, fontFamily: 'var(--font-display)', marginBottom: '2px' }}>Departing from</div>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{hotel.name}</div>
                        </div>
                        {firstLeg && firstLeg.km > 0.08 && (
                          <a
                            href={firstLeg.gmapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ textAlign: 'right', flexShrink: 0, textDecoration: 'none', fontFamily: 'sans-serif', fontSize: '11px', fontWeight: 700, color }}
                          >
                            {firstLeg.icon} {firstLeg.label} ↗
                          </a>
                        )}
                      </div>
                    );
                  })()}
                  {mergedEntries.map((entry, mIdx) => {
                    const prev = mIdx > 0 ? mergedEntries[mIdx - 1] : null;
                    const next = mIdx < mergedEntries.length - 1 ? mergedEntries[mIdx + 1] : null;
                    const prevEndMins = prev
                      ? prev.startMins + (prev.kind === 'planned' ? prev.stop.durationMins : parseDurationToMins(prev.act.duration))
                      : 0;
                    const prevCtx: NeighborContext | null = prev
                      ? { title: prev.title, startMins: prev.startMins, endMins: prevEndMins, lat: prev.lat, lng: prev.lng }
                      : null;
                    const nextCtx: NeighborContext | null = next
                      ? {
                          title: next.title,
                          startMins: next.startMins,
                          endMins: next.startMins + (next.kind === 'planned' ? next.stop.durationMins : parseDurationToMins(next.act.duration)),
                          lat: next.lat,
                          lng: next.lng,
                        }
                      : null;
                    const useCustomTransit =
                      prev && prev.kind === 'locked' && entry.kind === 'locked' && Boolean(transits[activeDay]?.[entry.idx]);
                    const estLeg = prev && !useCustomTransit ? estimateTransitLeg(prev, entry) : null;
                    const lateByMins = estLeg && prev ? Math.max(0, prevEndMins + estLeg.mins - entry.startMins) : 0;
                    const legDivider = estLeg ? (
                      <div className="transit-divider">
                        <div className="transit-divider-line" style={lateByMins > 0 ? { background: '#dc2626' } : undefined} />
                        <div className="transit-divider-body" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span className="transit-divider-icon">{estLeg.icon}</span>
                          <span className="transit-divider-mode">{estLeg.label}</span>
                          <span className="transit-divider-time">({estLeg.km.toFixed(1)} km)</span>
                          {lateByMins > 0 && (
                            <span style={{ fontSize: '10px', fontWeight: 800, color: '#b91c1c', background: '#fee2e2', border: '1px solid #fca5a5', padding: '1px 6px', borderRadius: '999px' }}>
                              ⚠️ Tight! Arrives {lateByMins}m late
                            </span>
                          )}
                          <a
                            href={estLeg.gmapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: '10px', fontWeight: 800, color: '#6d28d9', textDecoration: 'none', marginLeft: '4px' }}
                          >
                            Route ↗
                          </a>
                        </div>
                        <div className="transit-divider-line" style={lateByMins > 0 ? { background: '#dc2626' } : undefined} />
                      </div>
                    ) : null;

                    if (entry.kind === 'locked') {
                      return (
                        <React.Fragment key={`locked_${entry.idx}`}>
                          {legDivider}
                          <ActivityItem
                            activity={entry.act}
                            index={entry.idx}
                            transit={useCustomTransit ? (transits[activeDay]?.[entry.idx] ?? undefined) : undefined}
                            stopDomId={`schedule-stop-locked_${entry.idx}`}
                            isHighlighted={highlightedStopId === `locked_${entry.idx}`}
                          />
                        </React.Fragment>
                      );
                    }

                    const s = entry.stop;
                    const advisories = getStopAdvisories(s, prevCtx, nextCtx);
                    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}&travelmode=transit`;
                    const planPos = dayPlanned.findIndex((p) => p.guideId === s.guideId);
                    const isDragging = draggedGuideId === s.guideId;
                    const isDropTarget = dragOverGuideId === s.guideId && draggedGuideId !== null && draggedGuideId !== s.guideId;
                    return (
                      <React.Fragment key={`planned_${s.guideId}`}>
                        {legDivider}
                        <div
                          id={`schedule-stop-${s.guideId}`}
                          className={`timeline-item${highlightedStopId === s.guideId ? ' schedule-stop-highlight' : ''}`}
                          data-planned-id={s.guideId}
                          draggable
                          onDragStart={(e) => {
                            setDraggedGuideId(s.guideId);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', s.guideId);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (draggedGuideId && draggedGuideId !== s.guideId) {
                              setDragOverGuideId(s.guideId);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverGuideId === s.guideId) setDragOverGuideId(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const srcId = draggedGuideId || e.dataTransfer.getData('text/plain');
                            if (srcId && srcId !== s.guideId) {
                              reorderPlannedStops(activeDay, srcId, s.guideId);
                            }
                            setDraggedGuideId(null);
                            setDragOverGuideId(null);
                          }}
                          onDragEnd={() => {
                            setDraggedGuideId(null);
                            setDragOverGuideId(null);
                          }}
                          onClick={() => {
                            selectGuideItem(s.guideId, s.lat, s.lng);
                            if (window.innerWidth <= 900) {
                              setTimeout(() => {
                                document.querySelector('.map-pane-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 150);
                            }
                          }}
                          style={{
                            cursor: 'pointer',
                            borderLeft: isDropTarget ? '4px solid #6d28d9' : '4px solid #7c3aed',
                            borderTop: isDropTarget ? '2.5px solid #7c3aed' : '1px solid transparent',
                            background: isDropTarget ? 'rgba(124, 58, 237, 0.14)' : 'rgba(124, 58, 237, 0.055)',
                            borderRadius: '0 8px 8px 0',
                            padding: '10px 12px',
                            marginBottom: '6px',
                            opacity: isDragging ? 0.5 : 1,
                            transition: 'background 0.15s ease, opacity 0.15s ease, border-color 0.15s ease',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px', fontFamily: 'sans-serif', width: '100%' }}>
                            <button
                              type="button"
                              title="Drag to reorder"
                              onClick={(e) => e.stopPropagation()}
                              onTouchStart={(e) => {
                                e.stopPropagation();
                                setDraggedGuideId(s.guideId);
                              }}
                              onTouchMove={(e) => {
                                if (!draggedGuideId) return;
                                const t = e.touches[0];
                                const el = document.elementFromPoint(t.clientX, t.clientY)?.closest('[data-planned-id]') as HTMLElement | null;
                                const targetId = el?.getAttribute('data-planned-id') || null;
                                setDragOverGuideId(targetId && targetId !== draggedGuideId ? targetId : null);
                              }}
                              onTouchEnd={(e) => {
                                e.stopPropagation();
                                if (draggedGuideId && dragOverGuideId && draggedGuideId !== dragOverGuideId) {
                                  reorderPlannedStops(activeDay, draggedGuideId, dragOverGuideId);
                                }
                                setDraggedGuideId(null);
                                setDragOverGuideId(null);
                              }}
                              style={{
                                touchAction: 'none',
                                cursor: 'grab',
                                background: 'rgba(124, 58, 237, 0.12)',
                                border: '1px solid #c4b5fd',
                                color: '#5b21b6',
                                borderRadius: '5px',
                                padding: '0 5px',
                                fontSize: '13px',
                                lineHeight: '18px',
                                fontWeight: 700,
                              }}
                            >
                              ⠿
                            </button>
                            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#5b21b6' }}>
                              {formatMinsToTime(s.startMins)}
                            </span>
                            <span style={{ fontSize: '10px', fontWeight: 700, color: '#6a5a48', background: 'rgba(0,0,0,0.05)', padding: '1.5px 6px', borderRadius: '999px' }}>
                              → {formatCompactTime(s.startMins + s.durationMins)} ({formatDurationCompact(s.durationMins)})
                            </span>
                            <span style={{ fontSize: '10px', fontWeight: 800, color: '#fff', background: '#7c3aed', padding: '1.5px 7px', borderRadius: '999px' }}>
                              ✨ Planned
                            </span>
                            {s.cuisineStyle && (
                              <span style={{ fontSize: '10px', fontWeight: 800, color: '#8a2018', background: '#fdf0ee', border: '1px solid #e8b8b0', padding: '1.5px 7px', borderRadius: '999px' }}>
                                🍽️ {s.cuisineStyle}
                              </span>
                            )}
                            {s.rainFriendly && (
                              <span style={{ fontSize: '10px', fontWeight: 800, color: '#0369a1', background: '#e0f2fe', border: '1px solid #7dd3fc', padding: '1.5px 7px', borderRadius: '999px' }}>
                                {s.rainFriendly === 'covered' ? '☔ Covered' : '☔ Rain-Friendly'}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e1208', marginBottom: '2px', width: '100%' }}>
                            {s.pinIcon ? `${s.pinIcon} ` : ''}{s.title}
                          </div>
                          <div style={{ fontSize: '11px', color: '#5a4a38', fontFamily: 'sans-serif', marginBottom: advisories.length > 0 || s.etiquette ? '6px' : '7px', width: '100%' }}>
                            {s.neighborhood} · 🕒 {s.openHours} · {s.price}
                          </div>
                          {advisories.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '6px', width: '100%', fontFamily: 'sans-serif' }}>
                              {advisories.map((adv, aIdx) => {
                                const palette =
                                  adv.severity === 'error'
                                    ? { bg: '#fff0ed', color: '#991b1b', border: '#dc2626', btnBg: '#dc2626' }
                                    : adv.severity === 'warn'
                                    ? { bg: '#fff8e1', color: '#92400e', border: '#d97706', btnBg: '#b45309' }
                                    : { bg: '#eef6ff', color: '#1e3a8a', border: '#3b82f6', btnBg: '#2563eb' };
                                return (
                                  <div
                                    key={aIdx}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '8px',
                                      flexWrap: 'wrap',
                                      fontSize: '10.5px',
                                      fontWeight: 600,
                                      lineHeight: 1.35,
                                      color: palette.color,
                                      background: palette.bg,
                                      borderLeft: `3px solid ${palette.border}`,
                                      borderRadius: '0 6px 6px 0',
                                      padding: '4px 7px',
                                    }}
                                  >
                                    <span style={{ flex: 1, minWidth: '150px' }}>{adv.icon} {adv.message}</span>
                                    {adv.fixMins !== undefined && adv.fixLabel && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setPlannedStopTime(activeDay, s.guideId, adv.fixMins!);
                                        }}
                                        style={{
                                          padding: '2px 8px',
                                          borderRadius: '999px',
                                          border: 'none',
                                          background: palette.btnBg,
                                          color: '#fff',
                                          fontSize: '9.5px',
                                          fontWeight: 800,
                                          cursor: 'pointer',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {adv.fixLabel}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          {s.etiquette && (
                            <div style={{ fontSize: '10.5px', lineHeight: 1.38, color: '#2b3e5c', background: 'rgba(56,88,168,0.07)', borderLeft: '3px solid #4a628a', borderRadius: '0 6px 6px 0', padding: '4px 7px', marginBottom: '7px', fontFamily: 'sans-serif', width: '100%' }}>
                              <strong>🙇 Etiquette:</strong> {s.etiquette}
                            </div>
                          )}
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center', fontFamily: 'sans-serif', width: '100%' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); nudgePlannedStopTime(activeDay, s.guideId, -30); }}
                              style={{ padding: '2.5px 7px', borderRadius: '5px', border: '1px solid #c4b5fd', background: '#fff', color: '#5b21b6', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              -30m
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); nudgePlannedStopTime(activeDay, s.guideId, 30); }}
                              style={{ padding: '2.5px 7px', borderRadius: '5px', border: '1px solid #c4b5fd', background: '#fff', color: '#5b21b6', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              +30m
                            </button>
                            <span style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #d8cbb8', borderRadius: '5px', overflow: 'hidden', background: '#fff' }}>
                              <button
                                onClick={(e) => { e.stopPropagation(); nudgePlannedStopDuration(activeDay, s.guideId, -15); }}
                                style={{ padding: '2.5px 5px', border: 'none', background: 'transparent', color: '#5a4a38', fontSize: '10px', fontWeight: 800, cursor: 'pointer' }}
                                title="Shorter visit (-15 min)"
                              >
                                −
                              </button>
                              <span style={{ fontSize: '9.5px', fontWeight: 700, color: '#4a3828', padding: '0 4px' }}>
                                {formatDurationCompact(s.durationMins)}
                              </span>
                              <button
                                onClick={(e) => { e.stopPropagation(); nudgePlannedStopDuration(activeDay, s.guideId, 15); }}
                                style={{ padding: '2.5px 5px', border: 'none', background: 'transparent', color: '#5a4a38', fontSize: '10px', fontWeight: 800, cursor: 'pointer' }}
                                title="Longer visit (+15 min)"
                              >
                                +
                              </button>
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); movePlannedStop(activeDay, s.guideId, 'up'); }}
                              disabled={planPos <= 0}
                              title="Move earlier & re-flow transit"
                              style={{ padding: '2.5px 6px', borderRadius: '5px', border: '1px solid #d0c8b8', background: '#fff', color: '#4a3a2a', fontSize: '10px', fontWeight: 700, cursor: planPos <= 0 ? 'default' : 'pointer', opacity: planPos <= 0 ? 0.4 : 1 }}
                            >
                              ↑
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); movePlannedStop(activeDay, s.guideId, 'down'); }}
                              disabled={planPos >= dayPlanned.length - 1}
                              title="Move later & re-flow transit"
                              style={{ padding: '2.5px 6px', borderRadius: '5px', border: '1px solid #d0c8b8', background: '#fff', color: '#4a3a2a', fontSize: '10px', fontWeight: 700, cursor: planPos >= dayPlanned.length - 1 ? 'default' : 'pointer', opacity: planPos >= dayPlanned.length - 1 ? 0.4 : 1 }}
                            >
                              ↓
                            </button>
                            <a
                              href={gmapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={{ padding: '2.5px 7px', borderRadius: '5px', border: '1px solid #d0c8b8', background: '#faf6ee', color: '#3a2a1a', fontSize: '10px', fontWeight: 700, textDecoration: 'none' }}
                            >
                              🧭 Dir ↗
                            </a>
                            <button
                              onClick={(e) => { e.stopPropagation(); openTaxiCard(getTaxiCardInfo(s.title, s.lat, s.lng)); }}
                              style={{ padding: '2.5px 7px', borderRadius: '5px', border: '1px solid #2a1810', background: '#2a1810', color: '#f8f4ec', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              🚕 Taxi
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); removePlannedStop(activeDay, s.guideId); }}
                              style={{ marginLeft: 'auto', padding: '2.5px 7px', borderRadius: '5px', border: '1px solid #efb6ac', background: '#fff0ed', color: '#b5281c', fontSize: '10px', fontWeight: 800, cursor: 'pointer' }}
                              title="Remove from Today's Schedule"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                  {aiSuggestions[activeDay]?.map((act, idx) => (
                    <div key={`ai_${idx}`} className="ai-timeline-item" style={{ borderColor: `${color}60` }}>
                      <span className="ai-timeline-badge" style={{ background: color }}>✦ AI</span>
                      <ActivityItem activity={act} index={9000 + idx} />
                    </div>
                  ))}
                  {hotelAnchors[activeDay] && mergedEntries.length > 0 && (() => {
                    const hotel = hotelAnchors[activeDay]!;
                    const last = mergedEntries[mergedEntries.length - 1];
                    const retLeg = estimateTransitLeg(last, hotel);
                    if (retLeg.km < 0.08) return null;
                    return (
                      <div style={{ marginTop: '10px', borderTop: '1px dashed var(--paper-fold)', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'sans-serif', color: '#3a2a1a' }}>
                          <span>🏨</span>
                          <span><strong>Return to {hotel.name}</strong> · {retLeg.icon} {retLeg.label} ({retLeg.km.toFixed(1)} km)</span>
                        </div>
                        <a
                          href={retLeg.gmapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ padding: '4px 10px', borderRadius: '999px', border: '1px solid #d0c8b8', background: '#faf6ee', fontSize: '11px', fontWeight: 700, fontFamily: 'sans-serif', color, textDecoration: 'none' }}
                        >
                          Return Route ↗
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </>
          )}
        </section>

        {/* ── SECTION 2: TODAY'S AREA GUIDE (Location-Based, No Fake Times) ── */}
        <DayAreaGuide onOpenTaxi={(info) => openTaxiCard(info)} />
        <MealsSection />
        <ReservationsPanel />
      </div>
    </div>
  );
};

const getPinIconUrl = (type: string, color: string, num?: number, done = false) => {
  if (done) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="#b0a898" stroke="#fff" stroke-width="0.8"/><text x="14" y="12" font-size="11" font-family="Georgia,serif" fill="#fff" text-anchor="middle" dominant-baseline="middle">✓</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  const label = num !== undefined ? `<text x="12" y="13" font-size="8" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">${num}</text>` : '';
  const isHotel = type === 'hotel';
  const pinColor = isHotel ? '#7a3018' : color;
  const svg = isHotel
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="${pinColor}" stroke="#fff" stroke-width="1"/><text x="14" y="12" font-size="9" font-family="Georgia,serif" font-weight="bold" fill="#fff" text-anchor="middle" dominant-baseline="middle">H</text></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36"><path d="M14 2C9.03 2 5 6.03 5 11c0 6.56 9 23 9 23s9-16.44 9-23c0-4.97-4.03-9-9-9z" fill="${pinColor}" stroke="#fff" stroke-width="0.8"/>${label}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const MapPane: React.FC = () => <LeafletMapPane />;

const PhrasebookDrawer: React.FC = () => {
  const { phrasebookOpen, togglePhrasebook } = useStore();
  const [copied, setCopied] = React.useState<string | null>(null);
  const [openCat, setOpenCat] = React.useState<string>('Greetings');

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  if (!phrasebookOpen) return null;
  return (
    <>
      <div className="pb-backdrop" onClick={togglePhrasebook} />
      <div className="pb-drawer">
        <div className="pb-header">
          <span className="pb-title">言葉 — Phrasebook</span>
          <button className="pb-close" onClick={togglePhrasebook}>✕</button>
        </div>
        <div className="pb-body">
          {_phrases.map(({ cat, items }) => (
            <div key={cat} className="pb-category">
              <button
                className={`pb-cat-btn ${openCat === cat ? 'open' : ''}`}
                onClick={() => setOpenCat(openCat === cat ? '' : cat)}
              >
                {cat} <span className="pb-cat-arrow">{openCat === cat ? '▲' : '▼'}</span>
              </button>
              {openCat === cat && (
                <div className="pb-items">
                  {items.map((p, i) => {
                    const id = `${cat}_${i}`;
                    return (
                      <div key={id} className="pb-item">
                        <div className="pb-jp">{p.jp}</div>
                        <div className="pb-rom">{p.rom}</div>
                        <div className="pb-en">{p.en}</div>
                        <button className="pb-speak" onClick={() => _speak(p.jp)} title="Hear pronunciation">🔊</button>
                        <button
                          className="pb-copy"
                          onClick={() => copy(p.jp, id)}
                          title="Copy Japanese"
                        >{copied === id ? '✓' : '⿻'}</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};


// ── Documents Page ───────────────────────────────────────────────────────────



// ── Shared activity row ───────────────────────────────────────────────────────
const ActivityRow: React.FC<{ act: any; day: number; price?: number; note?: string }> = ({ act, day, price, note }) => {
  const region = regionMap[day];
  const color = regionColors[region];
  return (
    <div style={{ display: 'flex', gap: '14px', padding: '14px 18px', borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(255,255,255,0.5)' }}>
      <div style={{ flexShrink: 0, textAlign: 'center', minWidth: '38px' }}>
        <div style={{ fontSize: '18px' }}>{typeIcon[act.type] ?? '📍'}</div>
        <div style={{ fontSize: '10px', fontWeight: 700, color: color, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '2px' }}>Day {day}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#1e1208', letterSpacing: '-0.2px' }}>{act.title}</div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline', flexShrink: 0 }}>
            {note
              ? <span style={{ fontSize: '11px', color: '#4a8a4a', fontStyle: 'italic' }}>{note}</span>
              : price !== undefined && <span style={{ fontSize: '13px', fontWeight: 700, color: color }}>{price === 0 ? 'Free' : `$${price}/pp`}</span>
            }
            <span style={{ fontSize: '11px', color: '#aaa' }}>{act.time}</span>
          </div>
        </div>
        <div style={{ fontSize: '11px', color: color, fontWeight: 600, marginTop: '1px', marginBottom: '5px' }}>
          {region.charAt(0).toUpperCase() + region.slice(1)} · {typeLabel[act.type] ?? act.type}
        </div>
        <p style={{ fontSize: '12.5px', color: '#5a4a3a', lineHeight: '1.55', margin: 0 }}>{act.desc}</p>
      </div>
    </div>
  );
};

// ── Visual Food & Sights Explorer (Dining + Parks/Temples + Museums + Misc) ──
const RestaurantsPanel: React.FC = () => {
  const { restaurantsOpen, toggleRestaurants } = useStore();
  if (!restaurantsOpen) return null;
  return <TripVisualExplorer initialTab="dining" onClose={toggleRestaurants} />;
};

const ActivitiesPanel: React.FC = () => {
  const { activitiesOpen, toggleActivities } = useStore();
  if (!activitiesOpen) return null;
  return <TripVisualExplorer initialTab="parks" onClose={toggleActivities} />;
};

// ── Booking Timeline Panel ────────────────────────────────────────────────────



const URGENCY_META: Record<string, { label:string; color:string; bg:string }> = {
  now:  { label:'Book Now',          color:'#c03828', bg:'#fff0ed' },
  dec:  { label:'By Dec 2026',       color:'#b85a10', bg:'#fff5e8' },
  feb:  { label:'By Feb 2027',       color:'#7a6010', bg:'#fffbe8' },
  apr:  { label:'By Apr 2027',       color:'#3a6830', bg:'#eef5e8' },
  may:  { label:'By May 2027',       color:'#2a6858', bg:'#e8f5f2' },
  walk: { label:'Walk-in / Day-of',  color:'#7a7a7a', bg:'#f5f5f5' },
};

const BookingPanel: React.FC = () => {
  const { bookingOpen, toggleBooking } = useStore();
  const [booked, setBooked] = React.useState<Record<string,boolean>>(() =>
    JSON.parse(localStorage.getItem('wanderer_booked_v1') || '{}')
  );
  const [filter, setFilter] = React.useState<BookUrgency | 'all'>('all');
  if (!bookingOpen) return null;

  const toggleBooked = (key: string) => {
    setBooked(prev => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem('wanderer_booked_v1', JSON.stringify(next));
      return next;
    });
  };

  const urgencyOrder: BookUrgency[] = ['now', 'dec', 'feb', 'apr', 'may', 'walk'];
  const filtered = filter === 'all' ? bookingItems : bookingItems.filter(i => i.urgency === filter);
  const grouped = urgencyOrder.map(u => ({ urgency: u, items: filtered.filter(i => i.urgency === u) })).filter(g => g.items.length > 0);
  const totalItems = bookingItems.length;
  const bookedCount = bookingItems.filter(i => booked[i.key]).length;

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">📅 Booking Timeline</h2>
          <p className="docs-page-sub">Trip: May 26 – Jun 13, 2027 · Updated: Dec 27, 2026 · {bookedCount}/{totalItems} confirmed</p>
        </div>
        <button className="docs-close-btn" onClick={toggleBooking}>✕ Close</button>
      </div>
      <div style={{ display: 'flex', gap: '6px', padding: '10px 20px', borderBottom: '1px solid rgba(0,0,0,0.06)', flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => setFilter('all')} style={{ padding: '4px 12px', borderRadius: '20px', border: '1.5px solid', borderColor: filter === 'all' ? '#3a2a1a' : '#d0c8b8', background: filter === 'all' ? '#3a2a1a' : 'transparent', color: filter === 'all' ? '#f8f4ec' : '#7a6a5a', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>All ({totalItems})</button>
        {urgencyOrder.map(u => {
          const meta = URGENCY_META[u];
          const count = bookingItems.filter(i => i.urgency === u).length;
          return <button key={u} onClick={() => setFilter(u)} style={{ padding: '4px 12px', borderRadius: '20px', border: `1.5px solid ${filter === u ? meta.color : '#d0c8b8'}`, background: filter === u ? meta.color : 'transparent', color: filter === u ? '#fff' : meta.color, fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{meta.label} ({count})</button>;
        })}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {grouped.map(({ urgency: u, items }) => {
          const meta = URGENCY_META[u];
          return (
            <div key={u}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: meta.color, flexShrink: 0 }} />
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: meta.color }}>{meta.label}</span>
                <div style={{ flex: 1, height: '1px', background: `${meta.color}30` }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {items.map(item => {
                  const isDone = booked[item.key];
                  return (
                    <div key={item.key} style={{ background: isDone ? 'rgba(0,0,0,0.03)' : meta.bg, borderRadius: '10px', border: `1.5px solid ${isDone ? '#d0c8b8' : meta.color}30`, padding: '14px 16px', opacity: isDone ? 0.55 : 1, transition: 'opacity 0.2s' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: '18px', flexShrink: 0 }}>{item.icon}</span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e1208', textDecoration: isDone ? 'line-through' : 'none' }}>{item.name}</div>
                            <div style={{ fontSize: '10px', color: meta.color, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', marginTop: '1px' }}>{item.dayRef} · {item.category}</div>
                          </div>
                        </div>
                        <button onClick={() => toggleBooked(item.key)} style={{ flexShrink: 0, padding: '4px 12px', borderRadius: '12px', border: `1.5px solid ${isDone ? '#4a8a4a' : meta.color}`, background: isDone ? '#eef5e8' : 'transparent', color: isDone ? '#4a8a4a' : meta.color, fontSize: '11px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                          {isDone ? '✓ Booked' : 'Mark booked'}
                        </button>
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: meta.color, marginBottom: '5px', fontStyle: 'italic' }}>⏰ {item.bookBy}</div>
                      <p style={{ fontSize: '12px', color: '#5a4a38', lineHeight: '1.6', margin: 0 }}>{item.how}</p>
                      {item.note && <div style={{ marginTop: '8px', padding: '6px 10px', background: `${meta.color}15`, borderRadius: '6px', fontSize: '11px', color: meta.color, fontWeight: 600 }}>⚠ {item.note}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ borderTop: '2px solid rgba(0,0,0,0.08)', padding: '14px 24px', background: 'rgba(248,244,236,0.9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '13px', color: '#7a6a5a' }}>{bookedCount} confirmed · {totalItems - bookedCount} remaining</div>
        <div style={{ height: '6px', width: '160px', background: 'var(--paper-fold)', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(bookedCount / totalItems) * 100}%`, background: '#4a8a4a', transition: 'width 0.4s ease', borderRadius: '3px' }} />
        </div>
      </div>
    </div>
  );
};

// ── Hotels Panel ─────────────────────────────────────────────────────────────

const HotelsPanel: React.FC = () => {
  const { hotelsOpen, toggleHotels } = useStore();
  const [confirmations, setConfirmations] = React.useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem('wanderer_hotel_confs_v1') || '{}'); } catch { return {}; } });
  if (!hotelsOpen) return null;
  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">🏨 Hotel Itinerary</h2>
          <p className="docs-page-sub">4 properties · 18 nights · May 26 – Jun 13, 2027 (3 of 4 Booked)</p>
        </div>
        <button className="docs-close-btn" onClick={toggleHotels}>✕ Close</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px 8px' }}>
        {hotelStops.map((stop, i) => {
          const regionKey = ({'Tokyo':'tokyo','Hakone':'hakone','Osaka':'osaka','Kyoto':'kyoto'} as Record<string,string>)[stop.city] || 'tokyo';
    const color = regionColors[regionKey];
          const subtotal = stop.perNight * stop.nights;
          return (
            <div key={i} style={{ background: 'rgba(255,255,255,0.6)', borderRadius: '12px', border: `2px solid ${color}30`, overflow: 'hidden' }}>
              <div style={{ borderLeft: `4px solid ${color}`, padding: '16px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '17px', fontWeight: 700, color: '#1e1208', letterSpacing: '-0.3px' }}>{stop.name}</div>
                    <div style={{ fontSize: '12px', color: color, fontWeight: 600, marginTop: '2px' }}>{stop.city}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: color }}>${subtotal.toLocaleString()}</div>
                    <div style={{ fontSize: '11px', color: '#aaa' }}>${stop.perNight.toLocaleString()} × {stop.nights} nights</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '20px', margin: '10px 0 8px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#999', fontWeight: 600 }}>Check-in</div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#2a1a0a' }}>{stop.checkIn}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#999', fontWeight: 600 }}>Check-out</div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#2a1a0a' }}>{stop.checkOut}</div>
                  </div>
                </div>
                <p style={{ fontSize: '12.5px', color: '#5a4a3a', lineHeight: '1.5', margin: '0 0 12px' }}>{stop.note}</p>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="text" placeholder="Confirmation number"
                    value={confirmations[`hotel_${i}`] || ''}
                    onChange={e => setConfirmations(prev => { const next = { ...prev, [`hotel_${i}`]: e.target.value }; try { localStorage.setItem('wanderer_hotel_confs_v1', JSON.stringify(next)); } catch {} return next; })}
                    style={{ flex: 1, fontSize: '13px', padding: '6px 10px', borderRadius: '6px', border: '1.5px solid #d0c8b8', background: 'rgba(255,255,255,0.8)', outline: 'none', fontFamily: 'inherit' }}
                  />
                  {confirmations[`hotel_${i}`] && <span style={{ fontSize: '11px', color: '#4a8a4a', fontWeight: 600 }}>✓</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ borderTop: '2px solid rgba(0,0,0,0.08)', padding: '14px 24px', background: 'rgba(248,244,236,0.9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '13px', color: '#7a6a5a' }}>18 nights · 4 properties · est. cash accommodation</div>
        <div style={{ fontSize: '22px', fontWeight: 800, color: '#1e1208' }}>
          ${hotelStops.reduce((s, h) => s + h.perNight * h.nights, 0).toLocaleString()}
        </div>
      </div>
    </div>
  );
};

// ── Flight Panel ──────────────────────────────────────────────────────────────
const flightLegs = [
  {
    label: 'Outbound Leg 1 (BOOKED ✓)',
    airline: 'ANA — All Nippon Airways (Star Alliance 5-Star)',
    flight: 'NH 011 · 77W',
    route: 'ORD → NRT',
    from: "Chicago O'Hare (ORD)",
    to: 'Tokyo Narita (NRT)',
    departs: '11:50 AM',
    arrives: '03:10 PM +1',
    date: 'Tue, May 25, 2027',
    arrivalDate: 'Wed, May 26, 2027',
    duration: '13h 20m · Nonstop',
    cabin: 'Premium Economy (38" Pitch · 2-4-2 · ANA Lounge + Showers)',
    terminal: 'ORD Terminal 1 → NRT Terminal 1 (2h 25m same-terminal connection)',
    color: '#c87e18',
  },
  {
    label: 'Outbound Leg 2 (BOOKED ✓)',
    airline: 'ANA WINGS (Domestic Hop)',
    flight: 'NH 2177 · 738',
    route: 'NRT → ITM',
    from: 'Tokyo Narita (NRT)',
    to: 'Osaka Itami (ITM)',
    departs: '05:35 PM',
    arrives: '06:55 PM',
    date: 'Wed, May 26, 2027',
    arrivalDate: 'Wed, May 26, 2027',
    duration: '1h 20m · Nonstop',
    cabin: 'Economy Class · Same-Terminal Transfer from NH 011',
    terminal: 'NRT Terminal 1 → Osaka Itami (25 min to The Osaka Station Hotel)',
    color: '#b84428',
  },
  {
    label: 'Return (BOOKED ✓)',
    airline: 'ANA — All Nippon Airways (Star Alliance 5-Star)',
    flight: 'NH 012 · 77W',
    route: 'NRT → ORD',
    from: 'Tokyo Narita (NRT)',
    to: "Chicago O'Hare (ORD)",
    departs: '05:00 PM',
    arrives: '02:55 PM',
    date: 'Sun, Jun 13, 2027',
    arrivalDate: 'Sun, Jun 13, 2027',
    duration: '11h 55m · Nonstop',
    cabin: 'Premium Economy (38" Pitch · 2-4-2 · ANA Business Lounge)',
    terminal: 'NRT Terminal 1 → ORD Terminal 5 (Direct Narita Express from Tokyo)',
    color: '#7a4a88',
  },
];

const FlightPanel: React.FC = () => {
  const { flightOpen, toggleFlight } = useStore();
  const [notes, setNotes] = React.useState<Record<number, string>>(() => { try { return JSON.parse(localStorage.getItem('wanderer_flight_confs_v1') || '{}'); } catch { return {}; } });
  if (!flightOpen) return null;
  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">✈ Flight Itinerary</h2>
          <p className="docs-page-sub">BOOKED ✓ · Multi-City ANA Premium Economy · ORD → NRT → ITM / NRT → ORD · $5,494.78 Total for 2 (Amex Platinum 5x)</p>
        </div>
        <button className="docs-close-btn" onClick={toggleFlight}>✕ Close</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '0 24px 32px' }}>
        {flightLegs.map((leg, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.65)',
            borderRadius: '14px',
            border: `2px solid ${leg.color}30`,
            overflow: 'hidden',
          }}>
            <div style={{ borderLeft: `4px solid ${leg.color}`, padding: '20px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: leg.color, fontWeight: 700 }}>{leg.label}</span>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#1e1208', letterSpacing: '-0.5px', marginTop: '2px' }}>{leg.route}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1e1208' }}>{leg.flight}</div>
                  <div style={{ fontSize: '12px', color: '#888' }}>{leg.airline}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0', alignItems: 'center', margin: '16px 0' }}>
                <div style={{ textAlign: 'left', minWidth: '110px' }}>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: leg.color, letterSpacing: '-1px' }}>{leg.departs}</div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#2a1a0a' }}>{leg.from}</div>
                  <div style={{ fontSize: '11px', color: '#999' }}>{leg.date}</div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 16px' }}>
                  <div style={{ fontSize: '11px', color: '#888', fontWeight: 500, letterSpacing: '0.3px' }}>{leg.duration}</div>
                  <div style={{ width: '100%', height: '1.5px', background: `linear-gradient(to right, ${leg.color}60, ${leg.color})`, margin: '6px 0', position: 'relative' }}>
                    <span style={{ position: 'absolute', right: '-6px', top: '-5px', fontSize: '12px', color: leg.color }}>✈</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#aaa' }}>{leg.cabin}</div>
                </div>
                <div style={{ textAlign: 'right', minWidth: '110px' }}>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: leg.color, letterSpacing: '-1px' }}>{leg.arrives}</div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#2a1a0a' }}>{leg.to}</div>
                  <div style={{ fontSize: '11px', color: '#999' }}>{leg.arrivalDate}</div>
                </div>
              </div>

              <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '14px', borderTop: '1px solid #e8e0d0', paddingTop: '10px' }}>{leg.terminal}</div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Confirmation / record locator"
                  value={notes[i] || ''}
                  onChange={e => setNotes(prev => { const next = { ...prev, [i]: e.target.value }; try { localStorage.setItem('wanderer_flight_confs_v1', JSON.stringify(next)); } catch {} return next; })}
                  style={{
                    flex: 1, fontSize: '13px', padding: '7px 10px', borderRadius: '6px',
                    border: '1.5px solid #d0c8b8', background: 'rgba(255,255,255,0.8)',
                    outline: 'none', fontFamily: 'inherit',
                  }}
                />
                {notes[i] && <span style={{ fontSize: '11px', color: '#4a8a4a', fontWeight: 600 }}>✓ Saved</span>}
              </div>
            </div>
          </div>
        ))}
        <div style={{
          background: 'rgba(248,244,236,0.8)', borderRadius: '10px', padding: '14px 18px',
          fontSize: '12px', color: '#7a6a5a', lineHeight: '1.6',
          border: '1px solid #e0d8c8',
        }}>
          <strong style={{ color: '#3a2a1a' }}>Confirmed Multi-City Routing (BOOKED).</strong> Outbound NH011 (ORD→NRT) + NH2177 (NRT→ITM) lands 6:55 PM Wed May 26.
          Return NH012 (NRT→ORD) departs 5:00 PM Sun Jun 13 — enjoy a full final morning in Tokyo before taking the Narita Express (N'EX, ~60 min) to Terminal 1.
          Premium Economy includes United Club (ORD), ANA Business Lounge w/ hot showers & noodle bar (NRT Terminal 1 both ways), and 2 checked bags each.
        </div>
      </div>
    </div>
  );
};


const DocsPage: React.FC = () => {
  const { documents, addDocument, removeDocument, toggleDocsPage } = useStore();
  const inputRefs = React.useRef<Record<number, HTMLInputElement | null>>({});

  const catLabels: Record<string,string> = {
    hotel:'Hotel', restaurant:'Dining', museum:'Museum',
    shop:'Shopping', transit:'Transit', nature:'Nature'
  };

  const openDoc = (doc: DocEntry) => {
    const win = window.open();
    if (!win) return;
    if (doc.mime === 'application/pdf') {
      win.document.write(`<iframe src="${doc.b64}" style="width:100%;height:100vh;border:none"/>`);
    } else {
      win.document.write(`<img src="${doc.b64}" style="max-width:100%;display:block;margin:auto"/>`);
    }
  };

  const handleFiles = (dayId: number, files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => addDocument(dayId, { name: file.name, b64: reader.result as string, mime: file.type });
      reader.readAsDataURL(file);
    });
  };

  const totalDocs = Object.values(documents).reduce((n, arr) => n + (arr?.length ?? 0), 0);

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">📎 Documents & Confirmations</h2>
          <p className="docs-page-sub">{totalDocs} file{totalDocs !== 1 ? 's' : ''} stored across all days</p>
        </div>
        <button className="docs-close-btn" onClick={toggleDocsPage}>✕ Close</button>
      </div>

      <div className="docs-grid">
        {Array.from({ length: 19 }, (_, i) => i + 1).map(day => {
          const docs = documents[day] || [];
          const meta = dayMeta[day];
          const region = regionMap[day];
          const color = regionColors[region];
          return (
            <div key={day} className={`docs-day-card ${docs.length > 0 ? 'has-docs' : ''}`}
              style={{ '--rc': color } as React.CSSProperties}>
              <div className="docs-day-header">
                <span className="docs-day-num" style={{ color }}>Day {day}</span>
                <span className="docs-day-title">{meta.title}</span>
                <span className="docs-day-region">{region}</span>
              </div>
              {docs.length > 0 && (
                <ul className="docs-file-list">
                  {docs.map((doc, idx) => (
                    <li key={idx} className="docs-file-item">
                      <span className="docs-file-icon">
                        {doc.mime === 'application/pdf' ? '📄' : '🖼'}
                      </span>
                      <span className="docs-file-name">{doc.name}</span>
                      <div className="docs-file-actions">
                        <button className="docs-file-btn view" onClick={() => openDoc(doc)}>View</button>
                        <button className="docs-file-btn del" onClick={() => removeDocument(day, idx)}>✕</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <input
                ref={el => { inputRefs.current[day] = el; }}
                type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" multiple
                style={{ display: 'none' }}
                onChange={e => handleFiles(day, e.target.files)}
              />
              <button className="docs-upload-btn" onClick={() => inputRefs.current[day]?.click()}>
                + Upload
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DayNav: React.FC = () => {
  const { activeDay, setActiveDay } = useStore();
  const activeGroup = regionGroups.find(g => g.days.includes(activeDay)) || regionGroups[0];

  const h2r = (hex: string, a: number) => {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${a})`;
  };

  const tabIcons: Record<string,React.ReactNode> = {
    Tokyo: (
      <svg viewBox="0 0 14 20" width="11" height="15" aria-hidden="true">
        <ellipse cx="7" cy="13" rx="4.5" ry="5.5" fill="none" stroke="currentColor" strokeWidth="1.1"/>
        <line x1="7" y1="7.5" x2="7" y2="5" stroke="currentColor" strokeWidth="1"/>
        <line x1="5" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1"/>
        <line x1="3.5" y1="11" x2="10.5" y2="11" stroke="currentColor" strokeWidth="0.7"/>
        <line x1="3" y1="13.5" x2="11" y2="13.5" stroke="currentColor" strokeWidth="0.7"/>
      </svg>
    ),
    Hakone: (
      <svg viewBox="0 0 20 15" width="14" height="10" aria-hidden="true">
        <path d="M2 14 L10 1 L18 14Z" fill="none" stroke="currentColor" strokeWidth="1.1"/>
        <path d="M7 14 L9 9.5 L11 14" fill="none" stroke="currentColor" strokeWidth="0.9"/>
        <path d="M0 14 L20 14" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.5"/>
        <path d="M7 5 Q10 3 13 5" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.6"/>
      </svg>
    ),
    Osaka: (
      <svg viewBox="0 0 18 17" width="13" height="12" aria-hidden="true">
        <line x1="4" y1="16" x2="4" y2="6" stroke="currentColor" strokeWidth="1.2"/>
        <line x1="14" y1="16" x2="14" y2="6" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M1 8.5 L17 8.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M2.5 11.5 L15.5 11.5" stroke="currentColor" strokeWidth="1"/>
        <path d="M0 8.5 Q9 4 18 8.5" stroke="currentColor" strokeWidth="1"/>
      </svg>
    ),
    Kyoto: (
      <svg viewBox="0 0 18 18" width="12" height="12" aria-hidden="true">
        <circle cx="9" cy="9" r="2.2" fill="none" stroke="currentColor" strokeWidth="0.9"/>
        <ellipse cx="9" cy="3.2" rx="1.8" ry="2.8" fill="none" stroke="currentColor" strokeWidth="0.9"/>
        <ellipse cx="9" cy="14.8" rx="1.8" ry="2.8" fill="none" stroke="currentColor" strokeWidth="0.9"/>
        <ellipse cx="3.2" cy="9" rx="2.8" ry="1.8" fill="none" stroke="currentColor" strokeWidth="0.9"/>
        <ellipse cx="14.8" cy="9" rx="2.8" ry="1.8" fill="none" stroke="currentColor" strokeWidth="0.9"/>
      </svg>
    ),
  };

  const sootSlots = React.useMemo(() =>
    [9,22,37,53,68,83].map((lp,i) => ({ lp, sz: 8 + (i%3)*4, delay: i*1.65 })), []);

  return (
    <div
      className="ghibli-nav"
      style={{ '--nav-glow': h2r(activeGroup.color, 0.20) } as React.CSSProperties}
    >
      {/* ── soot sprites ── */}
      {sootSlots.map(({ lp, sz, delay }, i) => (
        <span
          key={i}
          className="kurosuke"
          style={{ left: `${lp}%`, width: sz, height: sz, animationDelay: `${delay}s` }}
        />
      ))}

      {/* ── region tabs ── */}
      <div className="ghibli-tabs">
        {regionGroups.map(g => {
          const on = activeGroup.name === g.name;
          return (
            <button
              key={g.name}
              onClick={() => setActiveDay(g.days[0])}
              className={`ghibli-tab${on ? ' ghibli-tab--on' : ''}`}
              style={{
                '--rc':  g.color,
                '--rcf': h2r(g.color, 0.18),
              } as React.CSSProperties}
            >
              <span className="ghibli-tab-icon">{tabIcons[g.name]}</span>
              {g.name}
            </button>
          );
        })}
      </div>

      {/* ── day seed vine ── */}
      <div className="ghibli-vine-row">
        {activeGroup.days.map((d, idx) => (
          <React.Fragment key={d}>
            {idx > 0 && (
              <svg width="16" height="34" viewBox="0 0 16 34" className="vine-seg" aria-hidden="true">
                <path
                  d={idx % 2 === 0
                    ? 'M8 0 Q3 8 8 17 Q13 26 8 34'
                    : 'M8 0 Q13 8 8 17 Q3 26 8 34'}
                  stroke={activeGroup.color}
                  strokeWidth="1.1"
                  strokeOpacity="0.32"
                  fill="none"
                />
                {idx % 3 === 1 && (
                  <ellipse cx="8" cy="17" rx="3" ry="1.8" fill={activeGroup.color} fillOpacity="0.28"/>
                )}
              </svg>
            )}
            <button
              onClick={() => setActiveDay(d)}
              className={`ghibli-seed${activeDay === d ? ' ghibli-seed--on' : ''}`}
              style={{
                '--rc':  activeGroup.color,
                '--rcg': h2r(activeGroup.color, 0.48),
              } as React.CSSProperties}
            >
              {d}
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const EditModeToggle: React.FC = () => {
  const { editMode, toggleEditMode } = useStore();
  return (
    <button onClick={toggleEditMode} className={`fab-btn ${editMode ? 'active' : ''}`}>
      {editMode ? <Check style={{ width: '20px', height: '20px' }} /> : <Edit3 style={{ width: '20px', height: '20px' }} />}
    </button>
  );
};

// ── AI Live Planner ───────────────────────────────────────────────────────────
interface AIChatMsg { role: 'user' | 'assistant'; content: string; }
interface AISuggestedAct { time: string; title: string; type: string; lat: number; lng: number; desc: string; }

const AIPlanner: React.FC = () => {
  const { aiPlannerOpen, toggleAIPlanner, activeDay, aiSuggestions, addAiSuggestion, removeAiSuggestion } = useStore();
  const [msgs, setMsgs] = React.useState<AIChatMsg[]>([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [parsedSuggestions, setParsedSuggestions] = React.useState<AISuggestedAct[]>([]);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, loading]);

  if (!aiPlannerOpen) return null;

  const region = regionMap[activeDay] || 'tokyo';
  const dayActs: Activity[] = (activities as any)[activeDay] || [];
  const aiAdded = aiSuggestions[activeDay] || [];

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setParsedSuggestions([]);
    const newMsgs: AIChatMsg[] = [...msgs, { role: 'user', content: userMsg }];
    setMsgs(newMsgs);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          day: activeDay,
          region,
          dayTitle: (dayMeta as any)[activeDay]?.title || '',
          activities: dayActs.map(a => ({ time: a.time, title: a.title, type: a.type })),
          message: userMsg,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const reply: string = data.reply || 'Something went wrong.';
      const match = reply.match(/```suggestions\n([\s\S]*?)\n```/);
      if (match) {
        try { setParsedSuggestions(JSON.parse(match[1])); } catch {}
      }
      const cleanReply = reply.replace(/```suggestions[\s\S]*?```/g, '').trim();
      setMsgs(prev => [...prev, { role: 'assistant', content: cleanReply }]);
    } catch (e: any) {
      setMsgs(prev => [...prev, { role: 'assistant', content: `⚠ ${e.message || 'Error reaching AI.'}` }]);
    }
    setLoading(false);
  };

  const color = regionColors[region];

  return (
    <div className="ai-panel">
      <div className="ai-panel-header" style={{ borderBottom: `2px solid ${color}30` }}>
        <div>
          <span className="ai-panel-title" style={{ color }}>✦ Live Planner</span>
          <span className="ai-panel-day">Day {activeDay} · {region.charAt(0).toUpperCase() + region.slice(1)}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="ai-close-btn" onClick={toggleAIPlanner}>✕</button>
        </div>
      </div>

      

      <div className="ai-context">
        <div className="ai-context-label">Today's plan</div>
        {dayActs.slice(0, 6).map((a, i) => (
          <div key={i} className="ai-context-item">
            <span className="ai-ctx-time">{a.time}</span>
            <span className="ai-ctx-title">{a.title}</span>
          </div>
        ))}
        {aiAdded.length > 0 && <>
          <div className="ai-context-label" style={{ marginTop: '8px', color }}>Added by AI</div>
          {aiAdded.map((a, i) => (
            <div key={i} className="ai-context-item ai-context-item--added">
              <span className="ai-ctx-time">{a.time}</span>
              <span className="ai-ctx-title">{a.title}</span>
              <button className="ai-ctx-remove" onClick={() => removeAiSuggestion(activeDay, i)}>✕</button>
            </div>
          ))}
        </>}
      </div>

      <div className="ai-messages" ref={scrollRef}>
        {msgs.length === 0 && (
          <div className="ai-empty">
            <div className="ai-empty-icon">✦</div>
            <p>Tell me what you feel like doing, where you are, or what you want to change about today.</p>
            <div className="ai-chips">
              {["We're enjoying Shibuya — what else is nearby?", "Find us a great ramen spot right now", "We're tired, suggest a quiet afternoon", "What's walkable from here in the next 2 hrs?"].map(q => (
                <button key={q} className="ai-chip" onClick={() => { setInput(q); }}>{q}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`ai-msg ai-msg--${m.role}`}>
            {m.role === 'assistant' && <span className="ai-msg-avatar" style={{ color }}>✦</span>}
            <p className="ai-msg-text">{m.content}</p>
          </div>
        ))}
        {loading && (
          <div className="ai-msg ai-msg--assistant">
            <span className="ai-msg-avatar" style={{ color }}>✦</span>
            <p className="ai-msg-text ai-thinking">thinking<span>.</span><span>.</span><span>.</span></p>
          </div>
        )}
        {parsedSuggestions.length > 0 && (
          <div className="ai-suggestions">
            <div className="ai-suggestions-label">Suggested additions</div>
            {parsedSuggestions.map((s, i) => (
              <div key={i} className="ai-suggestion-card" style={{ borderColor: `${color}50` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div className="ai-sug-time" style={{ color }}>{s.time}</div>
                    <div className="ai-sug-title">{s.title}</div>
                    <div className="ai-sug-desc">{s.desc}</div>
                  </div>
                  <button className="ai-add-btn" style={{ background: color, borderColor: color }}
                    onClick={() => {
                      addAiSuggestion(activeDay, { lat: s.lat, lng: s.lng, title: s.title, time: s.time, type: s.type as any, desc: s.desc });
                      setParsedSuggestions(prev => prev.filter((_, j) => j !== i));
                    }}>
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ai-input-row">
        <input className="ai-input" placeholder="What would you like to do?"
          value={input} disabled={loading}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') send(); }} />
        <button className="ai-send-btn" onClick={send} disabled={loading || !input.trim()}
          style={{ background: color, opacity: (loading || !input.trim()) ? 0.4 : 1 }}>
          {loading ? '…' : '✦'}
        </button>
      </div>
    </div>
  );
};

// --- MAIN RUNNER LAYOUT ---

// ── Smooth value animator ─────────────────────────────────────────────────────
const _animVal = (from: number, to: number, ms: number, cb: (v: number) => void, done?: () => void) => {
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min((now - t0) / ms, 1);
    const e = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    cb(from + (to - from) * e);
    if (t < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
};

// ── Particle types ────────────────────────────────────────────────────────────
interface _P { x:number; y:number; vx:number; vy:number; sz:number; op:number; maxOp:number; rot:number; vrot:number; life:number; maxLife:number; phase:number; color:string; }

const _sakura = (W:number, H:number, tint:'warm'|'cool'='warm'): _P => {
  const warm = ['#ffb7c5','#ffc0cb','#ffd0dc','#ffaabb','#ff9eb5'];
  const cool = ['#c8d8e8','#d8c8e0','#e0d4e8','#c0d0e0','#d0c8dc'];
  const cols = tint === 'cool' ? cool : warm;
  return { x: Math.random()*W, y: -20-Math.random()*H*0.4, vx: (Math.random()-.5)*.6, vy: .5+Math.random()*.7,
    sz: 4+Math.random()*5, op:0, maxOp:.22+Math.random()*.28, rot:Math.random()*Math.PI*2, vrot:(Math.random()-.5)*.035,
    life:0, maxLife:270+Math.random()*200, phase:Math.random()*Math.PI*2, color:cols[Math.floor(Math.random()*cols.length)] };
};
const _firefly = (W:number, H:number): _P => ({
  x:Math.random()*W, y:H+Math.random()*60, vx:(Math.random()-.5)*.7, vy:-(0.28+Math.random()*.55),
  sz:1.5+Math.random()*2.5, op:0, maxOp:.55+Math.random()*.35, rot:0, vrot:0,
  life:0, maxLife:260+Math.random()*280, phase:Math.random()*Math.PI*2,
  color:['#ff9500','#ffaa20','#ffb840','#ff7500','#ffc050'][Math.floor(Math.random()*5)],
});
const _mist = (W:number, H:number): _P => ({
  x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.1, vy:-.04-.06*Math.random(),
  sz:90+Math.random()*130, op:0, maxOp:.028+Math.random()*.025, rot:0, vrot:0,
  life:0, maxLife:500+Math.random()*400, phase:Math.random()*Math.PI*2, color:'#e8f2f8',
});
const _spawn = (region:string, W:number, H:number): _P => {
  if (region==='osaka') return _firefly(W,H);
  if (region==='hakone') return _mist(W,H);
  if (region==='kyoto') return _sakura(W,H,'cool');
  return _sakura(W,H,'warm');
};
const _regionCount: Record<string,number> = { tokyo:18, kyoto:16, hakone:7, osaka:22 };

const ParticleCanvas: React.FC = () => {
  const { activeDay, rainMode } = useStore();
  const region = regionMap[activeDay] || 'tokyo';
  const cvRef = React.useRef<HTMLCanvasElement>(null);
  const ptRef = React.useRef<_P[]>([]);
  const rafRef = React.useRef(0);
  const rRef = React.useRef('');
  const rainRef = React.useRef(rainMode);

  React.useEffect(() => {
    rainRef.current = rainMode;
    const cv = cvRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const resize = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);

    const n = rainMode ? 50 : (_regionCount[region] || 0);
    ptRef.current = Array.from({length:n}, () => {
      if (rainMode) {
        return {
          x: Math.random() * cv.width,
          y: Math.random() * cv.height,
          vx: -0.8,
          vy: 8 + Math.random() * 7,
          sz: 16 + Math.random() * 12,
          op: 0.2 + Math.random() * 0.25,
          maxOp: 0.45,
          rot: 0.08,
          vrot: 0,
          life: Math.floor(Math.random() * 80),
          maxLife: 80,
          phase: 0,
          color: '#6a90c0'
        };
      }
      const p = _spawn(region, cv.width, cv.height);
      p.life = Math.floor(Math.random() * p.maxLife);
      return p;
    });

    const tick = () => {
      const W = cv.width, H = cv.height;
      ctx.clearRect(0,0,W,H);
      ptRef.current.forEach((p,i) => {
        p.life++;
        if (rainRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.life >= p.maxLife || p.y > H + 40 || p.x < -20) {
            p.x = Math.random() * (W + 100);
            p.y = -20;
            p.life = 0;
          }
          ctx.save();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.3;
          ctx.globalAlpha = p.op;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.5, p.y + p.sz);
          ctx.stroke();
          ctx.restore();
          return;
        }

        const lr = p.life / p.maxLife;
        p.op = lr < .12 ? (lr/.12)*p.maxOp : lr > .82 ? ((1-lr)/.18)*p.maxOp : p.maxOp;
        if (region==='osaka') {
          p.x += p.vx + Math.sin(p.life*.025+p.phase)*.35;
          p.y += p.vy;
          p.op *= .92 + Math.sin(p.life*.15+p.phase)*.08;
        } else if (region==='hakone') {
          p.x += p.vx; p.y += p.vy;
        } else {
          p.x += p.vx + Math.sin(p.life*.018+p.phase)*.45;
          p.y += p.vy; p.rot += p.vrot;
        }
        if (p.life>=p.maxLife || p.y>H+80 || p.y<-p.sz*2)
          ptRef.current[i] = _spawn(region,W,H);

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.op));
        if (region==='tokyo'||region==='kyoto') {
          ctx.translate(p.x,p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const s=p.sz;
          ctx.moveTo(0,-s); ctx.bezierCurveTo(s*.9,-s*.5,s*.9,s*.5,0,s);
          ctx.bezierCurveTo(-s*.9,s*.5,-s*.9,-s*.5,0,-s); ctx.fill();
        } else if (region==='osaka') {
          ctx.shadowColor=p.color; ctx.shadowBlur=p.sz*5;
          ctx.fillStyle=p.color; ctx.beginPath();
          ctx.arc(p.x,p.y,p.sz,0,Math.PI*2); ctx.fill();
        } else if (region==='hakone') {
          const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.sz);
          g.addColorStop(0,'rgba(220,235,248,0.85)'); g.addColorStop(1,'rgba(220,235,248,0)');
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,p.sz,0,Math.PI*2); ctx.fill();
        }
        ctx.restore();
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(rafRef.current);
      else tick();
    };
    document.addEventListener('visibilitychange', onVisibility);

    tick();
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [region, rainMode]);

  return <canvas ref={cvRef} style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:8,opacity:.9}} />;
};


const App: React.FC = () => {
  const {
    editMode, docsPageOpen, hotelsOpen, flightOpen, restaurantsOpen, activitiesOpen,
    bookingOpen, walletOpen, etiquetteOpen, currencyOpen, takkyubinOpen, offlineOpen, fieldGuideOpen, activeDay, setActiveDay,
    aiPlannerOpen, openFieldGuide, closeFieldGuide, toggleWallet, toggleEtiquette, toggleTakkyubin, toggleOffline, closeAllModals
  } = useStore();
  const pwa = usePwaState();
  const touchStartRef = React.useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [mobileTab, setMobileTab] = React.useState<'journal'|'map'>('journal');
  const [taxiInfo, setTaxiInfo] = React.useState<JpAddressInfo | null>(null);

  // Auto-jump to today's trip day if opened during May 26 – Jun 13, 2027 (JST)
  React.useEffect(() => {
    try {
      const nowJst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
      const start = new Date(2027, 4, 26);
      const diff = Math.floor((nowJst.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      if (diff >= 1 && diff <= 19) setActiveDay(diff);
    } catch {}
  }, [setActiveDay]);

  const anyModalOpen = docsPageOpen || hotelsOpen || flightOpen || restaurantsOpen || activitiesOpen || bookingOpen || walletOpen || etiquetteOpen || currencyOpen || takkyubinOpen || offlineOpen || fieldGuideOpen;

  return (
    <TaxiContext.Provider value={(info) => setTaxiInfo(info)}>
      <div className={`app-container mobile-view-${mobileTab}`}>
        <AmbientLayer />
        <ParticleCanvas />
        <Header />
        {!pwa.isOnline && (
          <button
            onClick={toggleOffline}
            style={{
              width: '100%',
              border: 'none',
              background: '#78350f',
              color: '#fef3c7',
              fontSize: '11.5px',
              fontWeight: 700,
              padding: '5px 12px',
              textAlign: 'center',
              cursor: 'pointer',
              zIndex: 25,
              flexShrink: 0,
              fontFamily: 'sans-serif',
            }}
          >
            ✈️ Offline Mode — Itinerary, Wallet, Taxi Cards, Phrasebook &amp; cached maps work offline. Tap for status →
          </button>
        )}
        <DayNav />
        {docsPageOpen && <DocsPage />}
        {hotelsOpen && <HotelsPanel />}
        {flightOpen && <FlightPanel />}
        {restaurantsOpen && <RestaurantsPanel />}
        {activitiesOpen && <ActivitiesPanel />}
        {bookingOpen && <BookingPanel />}
        {walletOpen && <WalletModal onClose={toggleWallet} onOpenTaxi={(info) => setTaxiInfo(info)} />}
        {etiquetteOpen && <EtiquetteModal onClose={toggleEtiquette} />}
        {fieldGuideOpen && <FieldGuideModal />}
        {currencyOpen && <CurrencyBurnModal />}
        {takkyubinOpen && <TakkyubinModal onClose={toggleTakkyubin} />}
        {offlineOpen && <OfflineModal onClose={toggleOffline} />}
        <main className="main-content" style={{ display: docsPageOpen ? 'none' : undefined }}>
          <section className="journal-pane-wrapper" id="journal-pane"
            style={{ borderRight: '1px solid var(--paper-fold)', boxShadow: editMode ? 'inset 0 0 0 2px var(--amber)' : 'none' }}
            onTouchStart={e => { touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={e => {
              const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
              const dy = touchStartRef.current.y - e.changedTouches[0].clientY;
              if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
                if (dx > 0 && activeDay < 19) setActiveDay(activeDay + 1);
                else if (dx < 0 && activeDay > 1) setActiveDay(activeDay - 1);
              }
            }}
          >
            <JournalPane />
          </section>
          <section className="map-pane-wrapper" id="map-pane">
            <MapPane />
          </section>
        </main>
        <EditModeToggle />
        <PhrasebookDrawer />
        {aiPlannerOpen && <AIPlanner />}
        <TaxiCardModal info={taxiInfo} onClose={() => setTaxiInfo(null)} />
        {pwa.needRefresh && (
          <div
            style={{
              position: 'fixed',
              left: '50%',
              bottom: 'calc(70px + env(safe-area-inset-bottom))',
              transform: 'translateX(-50%)',
              zIndex: 900,
              background: '#2a1810',
              color: '#f8f2e4',
              border: '1.5px solid #d99a26',
              borderRadius: '999px',
              padding: '8px 14px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '12px',
              fontWeight: 700,
              fontFamily: 'sans-serif',
              whiteSpace: 'nowrap',
            }}
          >
            <span>✨ App update ready</span>
            <button
              onClick={applyUpdate}
              style={{ background: '#d99a26', color: '#2a1810', border: 'none', borderRadius: '999px', padding: '4px 10px', fontWeight: 800, fontSize: '11.5px', cursor: 'pointer' }}
            >
              Refresh
            </button>
            <button
              onClick={dismissUpdate}
              style={{ background: 'transparent', color: '#f8f2e4', border: 'none', fontSize: '12px', cursor: 'pointer', opacity: 0.75 }}
              aria-label="Dismiss update notice"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Upgraded 5-Tab Native Mobile Bottom Bar */}
      <nav className="mobile-tab-bar">
        <button
          className={`mobile-tab-btn${!anyModalOpen && mobileTab==='journal'?' active':''}`}
          onClick={() => {
            closeAllModals();
            setMobileTab('journal');
          }}
        >
          <span>📔</span><span className="mobile-tab-label">Today</span>
        </button>
        <button
          className={`mobile-tab-btn${!anyModalOpen && mobileTab==='map'?' active':''}`}
          onClick={() => {
            closeAllModals();
            setMobileTab('map');
          }}
        >
          <span>🗺️</span><span className="mobile-tab-label">Map</span>
        </button>
        <button
          className={`mobile-tab-btn${fieldGuideOpen?' active':''}`}
          onClick={() => {
            if (fieldGuideOpen) {
              closeFieldGuide();
            } else {
              closeAllModals();
              openFieldGuide(getPrimaryCityForDay(activeDay), 'all');
            }
          }}
        >
          <span>🧭</span><span className="mobile-tab-label">Guide</span>
        </button>
        <button
          className={`mobile-tab-btn${walletOpen?' active':''}`}
          onClick={() => {
            if (walletOpen) {
              toggleWallet();
            } else {
              closeAllModals();
              toggleWallet();
            }
          }}
        >
          <span>🎒</span><span className="mobile-tab-label">Wallet</span>
        </button>
        <button
          className={`mobile-tab-btn${offlineOpen?' active':''}`}
          onClick={() => {
            if (offlineOpen) {
              toggleOffline();
            } else {
              closeAllModals();
              toggleOffline();
            }
          }}
        >
          <span>{pwa.isOnline ? '📡' : '✈️'}</span><span className="mobile-tab-label">Offline</span>
        </button>
      </nav>
    </TaxiContext.Provider>
  );
};

export { App as TripAppInner };
export default App;

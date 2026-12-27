import React, { useState } from 'react';
import { useStore } from '@/store/ui';
import { getResBadge, RES_BADGE_STYLES } from '@/data/reservationsMeta';

type ExplorerTab = 'dining' | 'parks' | 'museums' | 'misc';
type PriceTier = 'all' | 'fine' | 'mid' | 'casual';
type GroupMode = 'location' | 'price';

interface DiningSpot {
  name: string;
  location: 'Osaka & Kobe' | 'Kyoto' | 'Hakone' | 'Tokyo';
  dayNum: number;
  dayLabel: string;
  tier: 'fine' | 'mid' | 'casual';
  tierLabel: string;
  price: string;
  specialty: string;
  style: string;
  etiquette?: string;
  note: string;
}

const DINING_SPOTS: DiningSpot[] = [
  // OSAKA & KOBE (Days 1-4)
  { name: 'Kobe Beef Teppanyaki — Misono', location: 'Osaka & Kobe', dayNum: 2, dayLabel: 'Day 2 · May 27', tier: 'fine', tierLabel: '$$$$', price: '~$150/pp', specialty: 'Wagyu & Charcoal', style: 'A5 Kobe Beef Teppanyaki', etiquette: 'Smart casual; skip heavy perfume/cologne near the iron grill.', note: 'Original 1945 teppanyaki counter; certified A5 Tajima Kobe beef seared tableside.' },
  { name: 'Dotonbori & Kushikatsu Daruma', location: 'Osaka & Kobe', dayNum: 1, dayLabel: 'Day 1 · May 26', tier: 'casual', tierLabel: '$', price: '~$25/pp', specialty: 'Street Food & Markets', style: 'Kushikatsu (Fried Skewers)', etiquette: 'Never double-dip skewers in shared sauce — scoop with cabbage.', note: 'Original 1929 crispy golden panko skewers right under the Glico neon canal.' },
  { name: 'Okonomiyaki at Fukutaro', location: 'Osaka & Kobe', dayNum: 3, dayLabel: 'Day 3 · May 28', tier: 'casual', tierLabel: '$', price: '~$22/pp', specialty: 'Street Food & Markets', style: 'Okonomiyaki', etiquette: 'Use the small metal spatula (kote) to slice & eat off the griddle.', note: 'Savory Osaka cabbage & pork belly pancake griddled live at the counter.' },
  { name: 'Kuromon Ichiba Market', location: 'Osaka & Kobe', dayNum: 4, dayLabel: 'Day 4 · May 29', tier: 'casual', tierLabel: '$', price: '~$18/pp', specialty: 'Street Food & Markets', style: 'Market Street Food', etiquette: 'No walking & eating — finish beside the stall & return trash.', note: '15 min south via subway from Osaka Station Hotel: grilled giant scallops, raw sea urchin & wagyu skewers.' },
  { name: 'Hozenji Yokocho & Ura-Namba Alley Hopping', location: 'Osaka & Kobe', dayNum: 4, dayLabel: 'Day 4 · May 29', tier: 'mid', tierLabel: '$$', price: '~$40/pp', specialty: 'Wagyu & Charcoal', style: 'Izakaya & Kappo', etiquette: 'Small otoshi cover charge standard; carry cash; no tipping.', note: 'Proper Saturday night in Osaka: mossy lantern alley kappo, skewers & craft sake.' },

  // KYOTO (Days 5-8)
  { name: 'Yudofu at Junsei', location: 'Kyoto', dayNum: 6, dayLabel: 'Day 6 · May 31', tier: 'mid', tierLabel: '$$', price: '~$45/pp', specialty: 'Kaiseki & Kyoto', style: 'Yudofu (Simmered Tofu)', etiquette: 'Shoes off on tatami (wear clean, hole-free socks!).', note: 'Silken Kyoto tofu gently simmered in kombu dashi inside Nanzen-ji temple garden.' },
  { name: 'Pontocho Alley & Kamo River Dinner', location: 'Kyoto', dayNum: 7, dayLabel: 'Day 7 · Jun 1', tier: 'mid', tierLabel: '$$', price: '~$45/pp', specialty: 'Wagyu & Charcoal', style: 'Yakitori & Sake', etiquette: 'Small otoshi charge common; keep voices mellow in narrow lanes.', note: 'Lantern-lit riverside yakitori, grilled river fish & local Kyoto craft sake.' },
  { name: 'Obanzai Dinner, Higashiyama', location: 'Kyoto', dayNum: 5, dayLabel: 'Day 5 · May 30', tier: 'mid', tierLabel: '$$', price: '~$42/pp', specialty: 'Kaiseki & Kyoto', style: 'Obanzai', etiquette: 'Intimate counter — arrive on time; no tipping.', note: 'Kyoto traditional home cooking — pickled mountain greens, simmered tofu & tamago.' },
  { name: 'Nishiki Market Street Food', location: 'Kyoto', dayNum: 8, dayLabel: 'Day 8 · Jun 2', tier: 'casual', tierLabel: '$', price: '~$15/pp', specialty: 'Street Food & Markets', style: 'Market Street Food', etiquette: 'STRICT ban on walking & eating (tabearuki) — eat at the stall!', note: '400-year covered food alley at midday peak: fresh yuba tofu skin, dashi skewers & pickles.' },
  { name: 'Inoda Coffee (1940) & Sugari Ramen', location: 'Kyoto', dayNum: 6, dayLabel: 'Days 6 & 8', tier: 'casual', tierLabel: '$', price: '~$14/pp', specialty: 'Bars & Cafés', style: 'Classic Kissaten & Ramen', etiquette: 'Ticket machine at Sugari (slurping encouraged!); Inoda adds cream/sugar unless asked black.', note: 'Heritage flannel-drip kissaten coffee + hidden courtyard machiya yuzu tsukemen.' },

  // HAKONE (Days 9-10)
  { name: 'Gora Kadan In-Room Kaiseki (×2 Nights)', location: 'Hakone', dayNum: 9, dayLabel: 'Days 9–10 · Jun 3–4', tier: 'fine', tierLabel: '$$$$', price: 'Included', specialty: 'Kaiseki & Kyoto', style: 'Ryokan Kaiseki', etiquette: 'Yukata left-over-right welcomed in-room; no tipping.', note: '12-course seasonal Kaiseki served in-room (optional Night 2 swap to Sushi Kadan counter).' },
  { name: 'Owakudani Black Eggs & Mountain Soba', location: 'Hakone', dayNum: 10, dayLabel: 'Day 10 · Jun 4', tier: 'casual', tierLabel: '$', price: '~$12/pp', specialty: 'Street Food & Markets', style: 'Volcanic Eggs & Soba', etiquette: 'Peel eggs at benches & bin shells right by the stall.', note: 'Sulfuric volcanic black eggs (kuro-tamago) and handmade Hakone buckwheat soba.' },

  // TOKYO (Days 11-19)
  { name: 'Ginza Hinoki Counter Sushi Omakase', location: 'Tokyo', dayNum: 11, dayLabel: 'Day 11 · Jun 5', tier: 'fine', tierLabel: '$$$$', price: '~$250/pp', specialty: 'Sushi & Seafood', style: 'Edomae Sushi Omakase', etiquette: 'Smart casual; STRICT NO perfume/cologne; eat nigiri immediately.', note: 'Intimate 8-seat Edomae sushi omakase (Sawada / Harutaka / Sushi Suzuki).' },
  { name: 'Robata Dining, Roppongi', location: 'Tokyo', dayNum: 16, dayLabel: 'Day 16 · Jun 10', tier: 'mid', tierLabel: '$$$', price: '~$75/pp', specialty: 'Wagyu & Charcoal', style: 'Robatayaki (Charcoal Grill)', etiquette: 'Smart casual; served over counter on wooden paddles — no tipping.', note: 'White-hot binchotan charcoal hearth grilling Hokkaido seafood & seasonal produce.' },
  { name: 'Bar High Five, Ginza', location: 'Tokyo', dayNum: 15, dayLabel: 'Day 15 · Jun 9', tier: 'mid', tierLabel: '$$$', price: '~$55/pp', specialty: 'Bars & Cafés', style: 'Bespoke Craft Cocktails', etiquette: 'Smart casual (no shorts/sandals); ask before drink photos; cover charge.', note: 'Master mixologist Hidetsugu Ueno — bespoke craft cocktails with no printed menu.' },
  { name: 'Cotton Club Jazz, Marunouchi (Opt.)', location: 'Tokyo', dayNum: 13, dayLabel: 'Day 13 · Jun 7', tier: 'mid', tierLabel: '$$$', price: '~$55/pp', specialty: 'Bars & Cafés', style: 'Live Jazz Supper Club', etiquette: 'Smart casual; no photos or phones out during live sets.', note: 'Sophisticated live jazz supper club beneath the Marunouchi skyline.' },
  { name: 'Omoide Yokocho & Golden Gai', location: 'Tokyo', dayNum: 17, dayLabel: 'Day 17 · Jun 11', tier: 'mid', tierLabel: '$$', price: '~$35/pp', specialty: 'Wagyu & Charcoal', style: 'Yakitori & Sake', etiquette: 'Bring cash! ¥500–¥1,000 seating cover normal; ask before photos.', note: 'Smoky lantern-alley charcoal yakitori skewers + tiny 6-seat cocktail bars.' },
  { name: 'Nonbei Yokocho & Sumida Izakaya', location: 'Tokyo', dayNum: 14, dayLabel: 'Days 12 & 14', tier: 'mid', tierLabel: '$$', price: '~$32/pp', specialty: 'Wagyu & Charcoal', style: 'Izakaya & Kappo', etiquette: 'Tiny 6–8 seat bars: otoshi cover charge & cash handy.', note: 'Retro Shibuya alleyway yakitori counters & Sumida riverside craft beer.' },
  { name: 'Tempura Daikokuya, Asakusa (1887)', location: 'Tokyo', dayNum: 12, dayLabel: 'Day 12 · Jun 6', tier: 'mid', tierLabel: '$$', price: '~$28/pp', specialty: 'Noodles & Classics', style: 'Tempura (Edo Tendon)', etiquette: 'Brisk lunch turnover; cash handy.', note: 'Classic Edo dark sesame-oil shrimp tempura bowls served near Senso-ji since 1887.' },
  { name: 'Maisen Tonkatsu, Aoyama', location: 'Tokyo', dayNum: 14, dayLabel: 'Day 14 · Jun 8', tier: 'casual', tierLabel: '$', price: '~$25/pp', specialty: 'Noodles & Classics', style: 'Tonkatsu', etiquette: 'Casual historic hall — no tipping.', note: 'Tender crispy breaded pork cutlet served inside a restored historic bathhouse.' },
  { name: 'Tsukiji Outer Market', location: 'Tokyo', dayNum: 12, dayLabel: 'Day 12 · Jun 6', tier: 'casual', tierLabel: '$', price: '~$22/pp', specialty: 'Sushi & Seafood', style: 'Seafood Market & Sushi', etiquette: 'No walking & eating — stand beside each stall & return trash.', note: 'Morning grazing: freshly rolled tamagoyaki, grilled scallops & raw uni nigiri.' },
  { name: 'Omurice at Rengatei, Ginza (1900)', location: 'Tokyo', dayNum: 18, dayLabel: 'Day 18 · Jun 12', tier: 'casual', tierLabel: '$', price: '~$22/pp', specialty: 'Noodles & Classics', style: 'Yoshoku (Omurice)', etiquette: 'Historic Ginza dining room — neat casual attire.', note: 'Meiji-era birthplace of Japanese omurice served with classic demi-glace.' },
  { name: 'Kanda Yabu Soba (1880)', location: 'Tokyo', dayNum: 13, dayLabel: 'Day 13 · Jun 7', tier: 'casual', tierLabel: '$', price: '~$20/pp', specialty: 'Noodles & Classics', style: 'Buckwheat Soba', etiquette: 'Dip tips lightly, slurp aloud & finish with hot sobayu broth.', note: 'Handcrafted cold buckwheat zarusoba in a heritage wooden teahouse.' },
  { name: 'Ginza Farewell Lunch (Tokyo Sta. Ramen / Hanamaru)', location: 'Tokyo', dayNum: 19, dayLabel: 'Day 19 · Jun 13', tier: 'casual', tierLabel: '$', price: '~$20/pp', specialty: 'Noodles & Classics', style: 'Ramen & Sushi', etiquette: 'Open Sun (Grill Bon closed Sun!). Dip sushi fish-side down; slurp ramen!', note: 'Zero-backtracking final lunch steps from your luggage & direct Narita Express.' },
  { name: 'Midnight Ginza Ramen & Highballs', location: 'Tokyo', dayNum: 18, dayLabel: 'Day 18 · Jun 12', tier: 'casual', tierLabel: '$', price: '~$16/pp', specialty: 'Noodles & Classics', style: 'Ramen & Highballs', etiquette: 'Slurping encouraged; cash handy for late-night ticket machines.', note: 'Final Saturday nightcap in Ginza — steaming ramen bowls and ice-cold Suntory highballs.' },
  { name: 'Kimuraya Bakery (1869) & Ivy Place', location: 'Tokyo', dayNum: 19, dayLabel: 'Days 16 & 19', tier: 'casual', tierLabel: '$', price: '~$12–$22', specialty: 'Bars & Cafés', style: 'Historic Bakery & Café', etiquette: 'Use tongs & tray at Kimuraya; avoid eating while walking on Ginza avenues.', note: 'Warm oven-fresh anpan from Japan’s oldest bakery + Daikanyama terrace café.' },
];

const LOCATION_ORDER: Array<DiningSpot['location']> = ['Osaka & Kobe', 'Kyoto', 'Hakone', 'Tokyo'];
const LOCATION_COLORS: Record<string, string> = {
  'Osaka & Kobe': '#b84428',
  'Kyoto': '#7a4a88',
  'Hakone': '#5878a0',
  'Tokyo': '#c87e18',
};

const TIER_META: Record<'fine' | 'mid' | 'casual', { label: string; color: string; bg: string }> = {
  fine:   { label: '$$$$ Fine Dining & Bucket-List Feasts', color: '#8a2820', bg: '#fdf3f0' },
  mid:    { label: '$$–$$$ Mid-Range, Heritage & Cocktail Bars', color: '#a06010', bg: '#fdf8ee' },
  casual: { label: '$ Casual Street Food, Markets, Noodles & Cafés', color: '#3a6838', bg: '#f2f7f0' },
};

const SPECIALTIES = [
  'All Specialties',
  'Kaiseki & Kyoto',
  'Sushi & Seafood',
  'Wagyu & Charcoal',
  'Noodles & Classics',
  'Street Food & Markets',
  'Bars & Cafés',
];

export const TripVisualExplorer: React.FC<{ initialTab: ExplorerTab; onClose: () => void }> = ({ initialTab, onClose }) => {
  const { setActiveDay, toggleBooking } = useStore();
  const [tab, setTab] = useState<ExplorerTab>(initialTab);
  const [groupMode, setGroupMode] = useState<GroupMode>('location');
  const [priceFilter, setPriceFilter] = useState<PriceTier>('all');
  const [specFilter, setSpecFilter] = useState<string>('All Specialties');
  const [resOnly, setResOnly] = useState<boolean>(false);

  const jumpToDay = (day: number) => {
    setActiveDay(day);
    onClose();
  };

  const filteredDining = DINING_SPOTS.filter((d) => {
    const res = getResBadge(d.name);
    const passesRes = !resOnly || res.status === 'required' || res.status === 'recommended' || res.status === 'lottery';
    return (
      passesRes &&
      (priceFilter === 'all' || d.tier === priceFilter) &&
      (specFilter === 'All Specialties' || d.specialty === specFilter)
    );
  });

  const renderResPill = (title: string) => {
    const info = getResBadge(title);
    const st = RES_BADGE_STYLES[info.status];
    const clickable = info.status === 'required' || info.status === 'lottery' || info.status === 'recommended';
    return (
      <span
        onClick={
          clickable
            ? (e) => {
                e.stopPropagation();
                onClose();
                toggleBooking();
              }
            : undefined
        }
        title={clickable ? 'Click to view in Booking Timeline' : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '10.5px',
          fontWeight: 700,
          color: st.color,
          background: st.bg,
          border: `1px solid ${st.border}`,
          padding: '2px 7px',
          borderRadius: '10px',
          cursor: clickable ? 'pointer' : 'default',
          whiteSpace: 'nowrap',
        }}
      >
        <span>{st.icon}</span>
        <span>{info.label}{info.window ? ` · ${info.window}` : ''}</span>
      </span>
    );
  };

  const fineCount = DINING_SPOTS.filter((d) => d.tier === 'fine').length;
  const midCount = DINING_SPOTS.filter((d) => d.tier === 'mid').length;
  const casualCount = DINING_SPOTS.filter((d) => d.tier === 'casual').length;

  const pillBtn = (active: boolean, activeColor = '#3a2a1a'): React.CSSProperties => ({
    padding: '5px 12px',
    borderRadius: '20px',
    border: `1.5px solid ${active ? activeColor : '#d0c8b8'}`,
    background: active ? activeColor : 'rgba(255,255,255,0.75)',
    color: active ? '#f8f4ec' : '#5a4a38',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
  });

  const renderDiningCard = (d: DiningSpot) => {
    const locColor = LOCATION_COLORS[d.location] || '#3a2a1a';
    const tierInfo = TIER_META[d.tier];
    return (
      <div
        key={`${d.name}_${d.dayLabel}`}
        onClick={() => jumpToDay(d.dayNum)}
        title="Click to jump to this day on the itinerary & map"
        style={{
          background: 'rgba(255,255,255,0.82)',
          borderRadius: '10px',
          border: `1.5px solid ${locColor}28`,
          borderLeft: `4px solid ${locColor}`,
          padding: '12px 14px',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '6px',
          transition: 'transform 0.15s ease',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e1208', lineHeight: 1.3 }}>{d.name}</div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                color: tierInfo.color,
                background: tierInfo.bg,
                padding: '2px 7px',
                borderRadius: '10px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {d.tierLabel} · {d.price}
            </span>
          </div>
          <div style={{ marginTop: '5px', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', fontWeight: 800, color: '#8a2018', background: '#fdf0ee', border: '1px solid #e8b8b0', padding: '2px 7px', borderRadius: '999px', fontFamily: 'sans-serif' }}>
            🍽️ {d.style}
          </div>
          <p style={{ fontSize: '12px', color: '#5a4a38', lineHeight: 1.45, margin: '5px 0 6px' }}>{d.note}</p>
          {d.etiquette && (
            <div style={{ fontSize: '10.5px', lineHeight: 1.38, color: '#2b3e5c', background: 'rgba(56,88,168,0.065)', borderLeft: '3px solid #4a628a', borderRadius: '0 6px 6px 0', padding: '4px 7px', marginBottom: '6px', fontFamily: 'sans-serif' }}>
              <strong>🙇</strong> {d.etiquette}
            </div>
          )}
          <div>{renderResPill(d.name)}</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '6px',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            fontSize: '11px',
            color: '#7a6a5a',
            fontWeight: 600,
          }}
        >
          <span style={{ color: locColor }}>{d.location} · {d.dayLabel}</span>
          <span>{d.specialty}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">🗺️ Visual Food &amp; Sights Guide</h2>
          <p className="docs-page-sub">May 26 – Jun 13, 2027 · Click any card to jump straight to that day &amp; map</p>
        </div>
        <button className="docs-close-btn" onClick={onClose}>✕ Close</button>
      </div>

      {/* Top Category Tabs */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 20px', borderBottom: '1px solid rgba(0,0,0,0.08)', flexWrap: 'wrap', background: 'rgba(248,244,236,0.75)' }}>
        <button onClick={() => setTab('dining')} style={pillBtn(tab === 'dining', '#b84428')}>🍽️ Dining &amp; Bars ({DINING_SPOTS.length})</button>
        <button onClick={() => setTab('parks')} style={pillBtn(tab === 'parks', '#4a7848')}>⛩️ Parks &amp; Temples (22)</button>
        <button onClick={() => setTab('museums')} style={pillBtn(tab === 'museums', '#5878a0')}>🏛️ Museums &amp; Culture (7)</button>
        <button onClick={() => setTab('misc')} style={pillBtn(tab === 'misc', '#7a4a88')}>🛍️ Craft, Sports &amp; Spa (14)</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 24px 28px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* ==================== TAB 1: DINING ==================== */}
        {tab === 'dining' && (
          <>
            {/* Fine vs Mid vs Casual Visual Balance Bar */}
            <div style={{ background: 'rgba(255,255,255,0.75)', borderRadius: '12px', border: '1px solid #d8cbb8', padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#2a1a0a' }}>Dining Balance: Fine Dining vs. Mid-Range vs. Casual Street Food</span>
                <span style={{ fontSize: '12px', color: '#7a6a5a', fontWeight: 600 }}>
                  {fineCount} Fine · {midCount} Mid-Range · {casualCount} Casual
                </span>
              </div>
              <div style={{ display: 'flex', height: '24px', borderRadius: '8px', overflow: 'hidden', fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                <div style={{ width: `${(fineCount / DINING_SPOTS.length) * 100}%`, background: '#8a2820', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', padding: '0 6px' }}>
                  $$$$ Fine ({fineCount})
                </div>
                <div style={{ width: `${(midCount / DINING_SPOTS.length) * 100}%`, background: '#c87e18', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', padding: '0 6px' }}>
                  $$–$$$ Mid &amp; Heritage ({midCount})
                </div>
                <div style={{ width: `${(casualCount / DINING_SPOTS.length) * 100}%`, background: '#4a7848', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', padding: '0 6px' }}>
                  $ Casual &amp; Street Food ({casualCount})
                </div>
              </div>
            </div>

            {/* Grouping + Filter Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#6a5a48' }}>Group by:</span>
                <button onClick={() => setGroupMode('location')} style={pillBtn(groupMode === 'location', '#3a2a1a')}>📍 Location</button>
                <button onClick={() => setGroupMode('price')} style={pillBtn(groupMode === 'price', '#3a2a1a')}>💴 Price Tier</button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#6a5a48' }}>Filter:</span>
                <button onClick={() => setPriceFilter('all')} style={pillBtn(priceFilter === 'all')}>All</button>
                <button onClick={() => setPriceFilter('fine')} style={pillBtn(priceFilter === 'fine', '#8a2820')}>$$$$</button>
                <button onClick={() => setPriceFilter('mid')} style={pillBtn(priceFilter === 'mid', '#c87e18')}>$$–$$$</button>
                <button onClick={() => setPriceFilter('casual')} style={pillBtn(priceFilter === 'casual', '#4a7848')}>$</button>
                <button onClick={() => setResOnly((v) => !v)} style={pillBtn(resOnly, '#b5281c')}>📋 Res. Needed Only</button>
                <select
                  value={specFilter}
                  onChange={(e) => setSpecFilter(e.target.value)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '18px',
                    border: '1.5px solid #d0c8b8',
                    background: '#fff',
                    color: '#2a1a0a',
                    fontSize: '12px',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                  }}
                >
                  {SPECIALTIES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Grouped Cards */}
            {groupMode === 'location'
              ? LOCATION_ORDER.map((loc) => {
                  const items = filteredDining.filter((d) => d.location === loc);
                  if (!items.length) return null;
                  const c = LOCATION_COLORS[loc];
                  return (
                    <div key={loc} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: c }} />
                        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: c, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                          {loc} ({items.length})
                        </h3>
                        <div style={{ flex: 1, height: '1px', background: `${c}35` }} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '10px' }}>
                        {items.map(renderDiningCard)}
                      </div>
                    </div>
                  );
                })
              : (['fine', 'mid', 'casual'] as const).map((tier) => {
                  const items = filteredDining.filter((d) => d.tier === tier);
                  if (!items.length) return null;
                  const meta = TIER_META[tier];
                  return (
                    <div key={tier} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: meta.color }} />
                        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: meta.color }}>
                          {meta.label} ({items.length})
                        </h3>
                        <div style={{ flex: 1, height: '1px', background: `${meta.color}35` }} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '10px' }}>
                        {items.map(renderDiningCard)}
                      </div>
                    </div>
                  );
                })}
          </>
        )}

        {/* ==================== TAB 2: PARKS & TEMPLES ==================== */}
        {tab === 'parks' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
            {[
              {
                city: 'Osaka & Kobe',
                days: 'Days 1–4',
                color: '#b84428',
                items: [
                  { name: 'Osaka Castle & Nishinomaru Garden', day: 3, detail: 'Day 3 · Hideyoshi’s stone ramparts & moat gardens' },
                  { name: 'Nakanoshima Museum of Art & River Walk', day: 3, detail: 'Day 3 · Iconic black-box art museum & riverfront cafés' },
                  { name: 'Namba Parks Rooftop Garden', day: 4, detail: 'Day 4 · Terraced tree-covered canyon garden to relax in Namba' },
                  { name: 'Kobe Kitano Hillside Quarter', day: 2, detail: 'Day 2 · Historic merchant district above Kobe Harbor' },
                ],
              },
              {
                city: 'Kyoto & Nara',
                days: 'Days 5–8',
                color: '#7a4a88',
                items: [
                  { name: 'Higashiyama (Sannen-zaka & Ninenzaka)', day: 6, detail: 'Day 6 · Preserved wooden machiya & Yasaka Pagoda (calm Monday stroll)' },
                  { name: 'Fushimi Inari Taisha (Dusk Hike)', day: 5, detail: 'Day 5 · 10,000 vermillion torii gates at sunset' },
                  { name: 'Ginkaku-ji, Philosopher’s Path & Nanzen-ji', day: 6, detail: 'Day 6 · Silver Pavilion, canal walk & brick aqueduct' },
                  { name: 'Nara Daytrip: Todai-ji, Sika Deer & Kasuga Taisha', day: 7, detail: 'Day 7 · Direct Kintetsu train from Hyatt Place Kyoto' },
                  { name: 'Arashiyama Bamboo Grove & Tenryu-ji', day: 8, detail: 'Day 8 · Early morning bamboo & 14th-century garden' },
                  { name: 'Ryoan-ji & Kinkaku-ji', day: 8, detail: 'Day 8 · 15-stone Zen garden & Gold Pavilion' },
                ],
              },
              {
                city: 'Hakone',
                days: 'Days 9–10',
                color: '#5878a0',
                items: [
                  { name: 'Gora Kadan Moss Gardens & Valley', day: 9, detail: 'Days 9–10 · Imperial summer villa mountain grounds' },
                  { name: 'Owakudani Volcanic Vents & Ropeway', day: 10, detail: 'Day 10 · Steaming crater vents & Mt. Fuji views' },
                ],
              },
              {
                city: 'Tokyo',
                days: 'Days 11–19',
                color: '#c87e18',
                items: [
                  { name: 'Senso-ji Temple & Sumida Water Bus', day: 12, detail: 'Day 12 · 645 AD Thunder Gate + river skyline cruise' },
                  { name: 'Meiji Jingu Forest & Nezu Iris Gardens', day: 14, detail: 'Day 14 · 700,000 m² evergreen shrine sanctuary' },
                  { name: 'Inokashira Park Swan Pond', day: 15, detail: 'Day 15 · Shaded pond & indie Mitaka cafés' },
                  { name: 'Nakameguro Canal Boutiques', day: 16, detail: 'Day 16 · Tree-lined Meguro River design walk' },
                  { name: 'Shinjuku Gyoen National Garden', day: 17, detail: 'Day 17 · 144-acre Japanese, English & French gardens' },
                  { name: 'Hamarikyu Imperial Gardens', day: 19, detail: 'Day 19 · Shogun’s tidal pond & floating teahouse' },
                ],
              },
            ].map((grp) => (
              <div key={grp.city} style={{ background: 'rgba(255,255,255,0.8)', borderRadius: '12px', border: `1.5px solid ${grp.color}30`, borderTop: `4px solid ${grp.color}`, padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: grp.color }}>{grp.city}</h3>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#8a7a68' }}>{grp.days}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {grp.items.map((it) => (
                    <div
                      key={it.name}
                      onClick={() => jumpToDay(it.day)}
                      style={{ cursor: 'pointer', padding: '6px 8px', borderRadius: '6px', background: 'rgba(248,244,236,0.75)' }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e1208' }}>{it.name}</div>
                      <div style={{ fontSize: '11.5px', color: '#6a5a48' }}>{it.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 3: MUSEUMS & CULTURE ==================== */}
        {tab === 'museums' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))', gap: '12px' }}>
            {[
              { name: 'Suntory Yamazaki Distillery', resKey: 'Suntory Yamazaki Distillery', city: 'Kyoto Border', day: 5, date: 'Day 5 · Sun May 30', color: '#7a4a88', desc: '1923 birthplace of Japanese whisky — copper pot stills & rare single malt library tasting (Early March 2027 lottery).' },
              { name: 'Hakone Open-Air Sculpture Museum', resKey: 'Hakone Open-Air Museum', city: 'Hakone', day: 10, date: 'Day 10 · Fri Jun 4', color: '#5878a0', desc: '17 mountain acres of Henry Moore sculptures, Picasso pavilion & walk-in stained-glass tower.' },
              { name: 'Arashio Stable — Sumo Keiko', resKey: 'Arashio Stable — Sumo Morning Practice', city: 'Tokyo', day: 13, date: 'Day 13 · Mon Jun 7', color: '#c87e18', desc: 'Watch elite sumo wrestlers train live at 7:30 AM through the street-level Nihonbashi viewing gallery.' },
              { name: 'Nezu Museum (Kengo Kuma)', resKey: 'Nezu Museum & Iris Gardens', city: 'Tokyo', day: 14, date: 'Day 14 · Tue Jun 8', color: '#c87e18', desc: 'Bamboo-walled architectural masterpiece housing pre-modern Japanese art and iris stroll gardens.' },
              { name: 'Studio Ghibli Museum, Mitaka', resKey: 'Studio Ghibli Museum, Mitaka', city: 'Tokyo', day: 15, date: 'Day 15 · Wed Jun 9', color: '#c87e18', desc: 'Hayao Miyazaki’s hand-drawn animation cels & exclusive short film (Hard alarm: May 9 at 8 PM CT).' },
              { name: 'Mori Art Museum & 52F City View', resKey: 'Mori Art Museum & Tokyo City View', city: 'Tokyo', day: 16, date: 'Day 16 · Thu Jun 10', color: '#c87e18', desc: 'Cutting-edge contemporary art on the 53rd floor of Roppongi Hills + sunset panorama.' },
              { name: 'Seiko Museum Ginza', resKey: 'Seiko Museum Ginza', city: 'Tokyo', day: 18, date: 'Day 18 · Sat Jun 12', color: '#c87e18', desc: 'Six floors celebrating Japanese horology from Edo pendulum clocks to Grand Seiko tourbillons.' },
            ].map((m) => (
              <div
                key={m.name}
                onClick={() => jumpToDay(m.day)}
                style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.82)', borderRadius: '10px', border: `1.5px solid ${m.color}30`, borderLeft: `4px solid ${m.color}`, padding: '14px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, color: m.color, marginBottom: '4px' }}>
                  <span>{m.date}</span>
                  <span>{m.city}</span>
                </div>
                <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#1e1208', marginBottom: '6px' }}>{m.name}</div>
                <div style={{ marginBottom: '6px' }}>{renderResPill(m.resKey || m.name)}</div>
                <p style={{ fontSize: '12px', color: '#5a4a38', lineHeight: 1.5, margin: 0 }}>{m.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 4: MISC (CRAFT, SPORTS & SPA) ==================== */}
        {tab === 'misc' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
            {[
              {
                title: 'Craft, Knives, Sake Ware & Shopping',
                color: '#c87e18',
                items: [
                  { name: 'Kappabashi Knives, Dengama & Edo Kiriko', day: 13, desc: 'Day 13 · Merged morning stroll: Damascus knives, sake cups & hand-cut crystal' },
                  { name: 'Komehyo Shinjuku — Vintage Watches', day: 17, desc: 'Day 17 · Authenticated Grand Seiko & Japanese-market luxury watches (steps from Shinjuku Gyoen)' },
                  { name: 'Daikanyama T-Site & Shimokitazawa Vinyl', day: 16, desc: 'Days 16–17 · Architectural bookstore, Japanese vinyl & vintage Americana' },
                  { name: 'Amerika-mura, Omotesando & Akihabara', day: 3, desc: 'Days 3, 13, 14 · Osaka denim, Cat Street boutiques & retro electronics' },
                ],
              },
              {
                title: 'Sports & Live Music',
                color: '#b84428',
                items: [
                  { name: 'Kobe Golf (Naruo / Kobe GC / Rokko)', resKey: 'Kobe Championship Golf (Naruo / Rokko)', day: 2, desc: 'Day 2 · Thu May 27 morning round with caddie (C.H. Alison letter)' },
                  { name: 'Yakult Swallows at Meiji Jingu Stadium', resKey: 'Tokyo Yakult Swallows at Meiji Jingu Stadium', day: 14, desc: 'Day 14 · Tue Jun 8 historic 1926 open-air ballpark (Tokyo Dome rain backup)' },
                ],
              },
              {
                title: 'Onsen & Shiatsu Wellness',
                color: '#5878a0',
                items: [
                  { name: 'Gora Kadan Suzukake Private Onsen', resKey: 'Gora Kadan (Suzukake Suite)', day: 9, desc: 'Days 9–10 · Private open-air stone rotemburo bath + private steam sauna' },
                  { name: 'Gora Kadan In-Room Tatami Shiatsu', resKey: 'In-Room Traditional Shiatsu Massage', day: 9, desc: 'Day 9 · Thu Jun 3 at 5:00 PM right after your first mountain onsen soak' },
                ],
              },
            ].map((grp) => (
              <div key={grp.title} style={{ background: 'rgba(255,255,255,0.82)', borderRadius: '12px', border: `1.5px solid ${grp.color}30`, borderTop: `4px solid ${grp.color}`, padding: '14px 16px' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '14.5px', fontWeight: 800, color: grp.color }}>{grp.title}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {grp.items.map((it: any) => (
                    <div key={it.name} onClick={() => jumpToDay(it.day)} style={{ cursor: 'pointer', padding: '7px 9px', borderRadius: '6px', background: 'rgba(248,244,236,0.75)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '2px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e1208' }}>{it.name}</div>
                        {renderResPill(it.resKey || it.name)}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#6a5a48' }}>{it.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

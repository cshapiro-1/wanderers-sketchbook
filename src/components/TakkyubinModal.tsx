import React, { useState } from 'react';
import { _speak } from '@/data/phrases';

type TakkyubinTab = 'how' | 'plan' | 'cards';

const TOKYO_HOTEL_LS_KEY = 'wanderer_takkyubin_tokyo_v1';

interface TokyoHotelInfo {
  name: string;
  address: string;
  phone: string;
}

const DEFAULT_TOKYO_HOTEL: TokyoHotelInfo = {
  name: 'Tokyo Luxury Hotel（東京宿泊先ホテル）',
  address: '〒104-0061 東京都中央区銀座 / 港区虎ノ門',
  phone: '[Update once booked Jan 2027]',
};

function loadTokyoHotel(): TokyoHotelInfo {
  try {
    return { ...DEFAULT_TOKYO_HOTEL, ...JSON.parse(localStorage.getItem(TOKYO_HOTEL_LS_KEY) || '{}') };
  } catch {
    return DEFAULT_TOKYO_HOTEL;
  }
}

export const TakkyubinModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<TakkyubinTab>('how');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tokyoHotel, setTokyoHotel] = useState<TokyoHotelInfo>(loadTokyoHotel);

  const updateTokyo = (field: keyof TokyoHotelInfo, value: string) => {
    setTokyoHotel((prev) => {
      const next = { ...prev, [field]: value };
      try {
        localStorage.setItem(TOKYO_HOTEL_LS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2400);
  };

  const kyotoToTokyoBlock = `${tokyoHotel.address}
${tokyoHotel.name} フロント気付
宿泊者名: Collin Shapiro & Madeline Story
チェックイン予定日: 2027年6月5日（土）
TEL: ${tokyoHotel.phone}`;

  const osakaToKyotoBlock = `〒604-0862
京都府京都市中京区烏丸通夷川上る少将井町240
ハイアット プレイス 京都 フロント気付
宿泊者名: Collin Shapiro & Madeline Story
チェックイン予定日: 2027年5月30日（日）
TEL: 075-241-1234`;

  const tokyoToNaritaBlock = `〒282-0011
千葉県成田市三里塚御料牧場1-1
成田国際空港 第1ターミナル 南ウイング 4F 出発ロビー
ヤマト運輸 手荷物受取カウンター
搭乗便: ANA NH012（2027年6月13日 17:00発）
氏名: Collin Shapiro`;

  const pillBtn = (active: boolean, activeColor = '#8a5a18'): React.CSSProperties => ({
    padding: '6px 13px',
    borderRadius: '999px',
    border: `1.5px solid ${active ? activeColor : '#d0c8b8'}`,
    background: active ? activeColor : 'rgba(255,255,255,0.88)',
    color: active ? '#fff' : '#4a3a2a',
    fontSize: '12px',
    fontWeight: 700,
    fontFamily: 'sans-serif',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '7px 10px',
    borderRadius: '7px',
    border: '1.5px solid #d0c8b8',
    background: '#fff',
    fontSize: '12.5px',
    fontWeight: 600,
    color: '#1e1208',
    fontFamily: 'inherit',
  };

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">📦 Luggage Forwarding (Takkyubin) Guide</h2>
          <p className="docs-page-sub">
            How Japan&apos;s magical hotel-to-hotel suitcase courier works for Americans + your exact pre-filled vouchers
          </p>
        </div>
        <button className="docs-close-btn" onClick={onClose}>✕ Close</button>
      </div>

      {/* Top Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '7px',
          padding: '10px 20px',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: 'rgba(248,244,236,0.92)',
        }}
      >
        <button onClick={() => setTab('how')} style={pillBtn(tab === 'how', '#8a5a18')}>
          🇺🇸 How It Works (60-Sec Guide)
        </button>
        <button onClick={() => setTab('plan')} style={pillBtn(tab === 'plan', '#b84428')}>
          🗺️ Your Exact Shipments
        </button>
        <button onClick={() => setTab('cards')} style={pillBtn(tab === 'cards', '#2a1810')}>
          🗣️ Front-Desk Cards &amp; Slip
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px 34px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* ═══════════════ TAB 1: HOW IT WORKS (AMERICAN GUIDE) ═══════════════ */}
        {tab === 'how' && (
          <>
            {/* Hero Explainer */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(200,126,24,0.12) 0%, rgba(255,248,232,0.95) 100%)',
                border: '1.5px solid #d9a84e',
                borderRadius: '12px',
                padding: '16px 18px',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif', marginBottom: '6px' }}>
                What Is Takkyubin (宅急便)? Think &ldquo;Overnight Valet for Suitcases.&rdquo;
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.55, color: '#3b2e22', fontFamily: 'sans-serif' }}>
                In Japan, almost nobody drags massive roller bags onto bullet trains or mountain buses. You simply hand your checked suitcases to your hotel front desk, pay ~\$15–\$20 per bag, and Japan&apos;s ultra-reliable courier — usually <strong>Yamato Transport</strong> (look for the yellow-and-black <strong>Black Cat / <em>Kuroneko</em> logo</strong>, <span style={{ fontWeight: 700 }}>クロネコヤマト</span>) — delivers them straight to your next hotel&apos;s front desk overnight. No post office, no boxes, and no Japanese required.
              </p>
            </div>

            {/* Quick Facts Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
              {[
                { icon: '💴', label: 'Cost per Large Bag', value: '¥2,200–¥3,000', sub: '~$15–$20 USD' },
                { icon: '⏱️', label: 'Delivery Speed', value: 'Overnight', sub: 'Drop off evening before or by ~10 AM' },
                { icon: '🏨', label: 'Hotel Storage', value: 'Up to 7 Days', sub: 'Receiving hotels hold bags free' },
                { icon: '🚫', label: 'Tipping', value: '$0 / Zero', sub: 'Just pay the shipping fee' },
              ].map((f) => (
                <div
                  key={f.label}
                  style={{
                    background: 'rgba(255,255,255,0.88)',
                    border: '1px solid #d8cbb8',
                    borderRadius: '10px',
                    padding: '11px 13px',
                    fontFamily: 'sans-serif',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#7a6a5a', marginBottom: '2px' }}>
                    {f.icon} {f.label}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#1e1208' }}>{f.value}</div>
                  <div style={{ fontSize: '10.5px', color: '#6a5a48' }}>{f.sub}</div>
                </div>
              ))}
            </div>

            {/* 5-Step Walkthrough */}
            <div
              style={{
                background: 'rgba(255,255,255,0.88)',
                borderRadius: '12px',
                border: '1.5px solid #d8cbb8',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
                Exactly What Happens at Your Hotel (5 Easy Steps)
              </h3>
              {[
                {
                  step: '1',
                  title: 'Pack a 1–2 Night Backpack',
                  body: 'Keep passports, cash/cards, medications, chargers, laptops, portable power banks, and 1–2 days of clothes with you. Zip and lock your big suitcases.',
                },
                {
                  step: '2',
                  title: 'Roll Your Big Suitcases to the Front Desk / Bell Desk',
                  body: 'Say "Takkyubin, please" and show one of the ready-made Japanese cards in the Front-Desk Cards tab. Drop off the evening before or by ~9:30–10:00 AM.',
                },
                {
                  step: '3',
                  title: 'Hand Over Your Next Hotel Address',
                  body: 'Show the pre-filled Japanese address voucher from the Your Exact Shipments tab. Hotel staff fill out the paper shipping slip (denpyo) for you ~95% of the time!',
                },
                {
                  step: '4',
                  title: 'Pay Prepaid (PINK Slip!) & Keep Your Receipt',
                  body: 'Always pay upfront at the sending hotel — that’s the Pink/Red Prepaid slip (発払い / hatsubarai), never the Blue COD slip (着払い), which many hotels refuse to pay on arrival. Major hotels take credit card or room charge; keep ¥5,000 cash handy just in case.',
                },
                {
                  step: '5',
                  title: 'Travel Hands-Free → Bags Waiting at Check-In',
                  body: 'Hop on the Shinkansen and mountain trains with just a light weekender. When you check into your next hotel 1–2 days later, your suitcases are already waiting (often placed right inside your room!).',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'flex-start',
                    padding: '9px 12px',
                    background: 'rgba(248,244,236,0.75)',
                    borderRadius: '8px',
                    borderLeft: '3px solid #c87e18',
                  }}
                >
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: '#c87e18',
                      color: '#fff',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontFamily: 'sans-serif',
                    }}
                  >
                    {s.step}
                  </span>
                  <div style={{ fontFamily: 'sans-serif' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e1208', marginBottom: '2px' }}>{s.title}</div>
                    <div style={{ fontSize: '12px', lineHeight: 1.48, color: '#4a3a2a' }}>{s.body}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* 4 Key American Gotchas */}
            <div
              style={{
                background: 'rgba(56, 88, 168, 0.055)',
                borderRadius: '12px',
                border: '1.5px solid rgba(56, 88, 168, 0.25)',
                padding: '15px 17px',
              }}
            >
              <h4 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 800, color: '#1e3252', fontFamily: 'Georgia, serif' }}>
                💡 4 Key American &ldquo;Gotchas&rdquo; to Know
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '9px', fontFamily: 'sans-serif', fontSize: '12px', lineHeight: 1.45, color: '#2b3e5c' }}>
                <div><strong>🚄 Shinkansen 160 cm Rule:</strong> Large American checked bags over 160 cm (L+W+H) require special oversized-luggage seats. Takkyubin eliminates this completely!</div>
                <div><strong>🔋 Never Ship Valuables/Lithium:</strong> Keep passports, prescriptions, jewelry, laptops &amp; portable power banks inside your backpack (couriers prohibit loose lithium batteries).</div>
                <div><strong>📍 Drop an AirTag Inside:</strong> Tucking an Apple AirTag into each suitcase lets you watch them glide across Japan while you soak at Gora Kadan.</div>
                <div><strong>✈️ Airport Needs 2 Days:</strong> Shipping a suitcase straight to <strong>Narita Airport (NRT)</strong> requires dropping it off <strong>2 full days before your flight</strong> (Fri, Jun 11 morning for Sun, Jun 13!).</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button onClick={() => setTab('plan')} style={{ ...pillBtn(true, '#b84428'), padding: '9px 16px' }}>
                Next: View Your Pre-Filled Hotel Shipments →
              </button>
              <button onClick={() => setTab('cards')} style={{ ...pillBtn(false), padding: '9px 16px' }}>
                🗣️ Jump to Front-Desk Show Cards
              </button>
            </div>
          </>
        )}

        {/* ═══════════════ TAB 2: YOUR EXACT SHIPMENTS ═══════════════ */}
        {tab === 'plan' && (
          <>
            {/* LEG 2 — ESSENTIAL (Kyoto -> Tokyo, skip Hakone!) */}
            <div
              style={{
                background: 'rgba(255,255,255,0.92)',
                borderRadius: '12px',
                border: '2px solid #b84428',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ display: 'inline-block', fontFamily: 'sans-serif', fontSize: '10px', fontWeight: 800, background: '#b84428', color: '#fff', padding: '2px 8px', borderRadius: '999px', marginBottom: '4px', letterSpacing: '0.5px' }}>
                    ⭐ #1 ESSENTIAL LEG — DO NOT SKIP
                  </span>
                  <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
                    Kyoto → Tokyo Hotel (Travel Hands-Free to Gora Kadan!)
                  </h3>
                  <div style={{ fontSize: '12px', color: '#6a5a48', fontFamily: 'sans-serif', marginTop: '2px' }}>
                    <strong>Drop off:</strong> Wed night Jun 2 (Day 8) or Thu Jun 3 by 9:30 AM (Day 9) at <strong>Hyatt Place Kyoto</strong> · <strong>Arrives:</strong> Sat Jun 5 (Day 11)
                  </div>
                </div>
                <button
                  onClick={() => copyText('kyoto_tokyo', kyotoToTokyoBlock)}
                  style={{
                    padding: '6px 12px',
                    background: copiedKey === 'kyoto_tokyo' ? '#2f6f3e' : '#2a1810',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {copiedKey === 'kyoto_tokyo' ? '✓ Copied!' : '📋 Copy Address Block'}
                </button>
              </div>

              <p style={{ margin: 0, fontSize: '12px', color: '#4a3a2a', fontFamily: 'sans-serif', lineHeight: 1.45 }}>
                Bring just a 2-night weekender bag up the Shinkansen &amp; steep Hakone mountain train to <strong>Gora Kadan</strong> (Jun 3–5). Your big suitcases skip Hakone entirely and wait safely in Tokyo.
              </p>

              {/* Editable Tokyo hotel fields */}
              <div style={{ background: 'rgba(248,244,236,0.9)', border: '1px dashed #b89868', borderRadius: '8px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#7a5a2a', fontFamily: 'sans-serif' }}>
                  ✏️ Edit Once You Book Your Tokyo Hotel (Jan 2027 — Saved on Your Phone):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '7px' }}>
                  <input
                    style={inputStyle}
                    value={tokyoHotel.name}
                    onChange={(e) => updateTokyo('name', e.target.value)}
                    placeholder="Tokyo Hotel Name (EN or JP)"
                  />
                  <input
                    style={inputStyle}
                    value={tokyoHotel.address}
                    onChange={(e) => updateTokyo('address', e.target.value)}
                    placeholder="Japanese Address (〒...)"
                  />
                  <input
                    style={inputStyle}
                    value={tokyoHotel.phone}
                    onChange={(e) => updateTokyo('phone', e.target.value)}
                    placeholder="Hotel Phone (e.g. 03-xxxx-xxxx)"
                  />
                </div>
              </div>

              <pre style={{ margin: 0, background: '#fff', padding: '13px 15px', borderRadius: '8px', border: '1px solid #d0c8b8', fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.55, color: '#1e1208', whiteSpace: 'pre-wrap' }}>
                {kyotoToTokyoBlock}
              </pre>
            </div>

            {/* LEG 1 — OPTIONAL (Osaka -> Kyoto) */}
            <div
              style={{
                background: 'rgba(255,255,255,0.88)',
                borderRadius: '12px',
                border: '1.5px solid #d8cbb8',
                borderLeft: '4px solid #7a4a88',
                padding: '15px 17px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ display: 'inline-block', fontFamily: 'sans-serif', fontSize: '10px', fontWeight: 800, background: '#f5f3ff', color: '#5b21b6', border: '1px solid #ddd6fe', padding: '2px 8px', borderRadius: '999px', marginBottom: '4px' }}>
                    OPTIONAL — GREAT FOR YAMAZAKI WHISKY
                  </span>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
                    Osaka Station Hotel → Hyatt Place Kyoto
                  </h3>
                  <div style={{ fontSize: '12px', color: '#6a5a48', fontFamily: 'sans-serif', marginTop: '2px' }}>
                    <strong>Drop off:</strong> Sat afternoon/evening May 29 (Day 4) · <strong>Arrives:</strong> Sun May 30 (Day 5)
                  </div>
                </div>
                <button
                  onClick={() => copyText('osaka_kyoto', osakaToKyotoBlock)}
                  style={{
                    padding: '6px 12px',
                    background: copiedKey === 'osaka_kyoto' ? '#2f6f3e' : '#3a2a1a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {copiedKey === 'osaka_kyoto' ? '✓ Copied!' : '📋 Copy Address Block'}
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#4a3a2a', fontFamily: 'sans-serif', lineHeight: 1.45 }}>
                Pack a 1-night bag for Sat night + Sunday&apos;s Suntory Yamazaki Distillery stop so you don&apos;t haul luggage off the local JR train. <em>Alternative:</em> bring bags to Kyoto Station early Sun AM and stash them in coin lockers (~¥700–¥800), or drop them at Osaka Station Hotel Sun AM for Monday morning delivery.
              </p>
              <pre style={{ margin: 0, background: '#fff', padding: '13px 15px', borderRadius: '8px', border: '1px solid #d0c8b8', fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.55, color: '#1e1208', whiteSpace: 'pre-wrap' }}>
                {osakaToKyotoBlock}
              </pre>
            </div>

            {/* LEG 3 — OPTIONAL (Tokyo -> Narita Airport) */}
            <div
              style={{
                background: 'rgba(255,255,255,0.88)',
                borderRadius: '12px',
                border: '1.5px solid #d8cbb8',
                borderLeft: '4px solid #5878a0',
                padding: '15px 17px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ display: 'inline-block', fontFamily: 'sans-serif', fontSize: '10px', fontWeight: 800, background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', padding: '2px 8px', borderRadius: '999px', marginBottom: '4px' }}>
                    OPTIONAL — 2-DAY ADVANCE CUTOFF
                  </span>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
                    Tokyo Hotel → Narita Airport Terminal 1 (ANA NH012)
                  </h3>
                  <div style={{ fontSize: '12px', color: '#6a5a48', fontFamily: 'sans-serif', marginTop: '2px' }}>
                    <strong>Strict Cutoff:</strong> Drop off by <strong>11:00 AM Fri, Jun 11 (Day 17)</strong> · <strong>Pickup:</strong> Sun Jun 13 at NRT T1 4F
                  </div>
                </div>
                <button
                  onClick={() => copyText('tokyo_nrt', tokyoToNaritaBlock)}
                  style={{
                    padding: '6px 12px',
                    background: copiedKey === 'tokyo_nrt' ? '#2f6f3e' : '#3a2a1a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {copiedKey === 'tokyo_nrt' ? '✓ Copied!' : '📋 Copy Address Block'}
                </button>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#4a3a2a', fontFamily: 'sans-serif', lineHeight: 1.45 }}>
                Only worth it if you accumulate extra shopping bags! Otherwise a 5-min taxi from Ginza to Tokyo Station + the direct <strong>Narita Express (N&apos;EX)</strong> (built-in luggage racks right inside each train car) lets you pack right up until Sunday morning.
              </p>
              <pre style={{ margin: 0, background: '#fff', padding: '13px 15px', borderRadius: '8px', border: '1px solid #d0c8b8', fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.55, color: '#1e1208', whiteSpace: 'pre-wrap' }}>
                {tokyoToNaritaBlock}
              </pre>
            </div>
          </>
        )}

        {/* ═══════════════ TAB 3: FRONT-DESK SHOW CARDS & SLIP DECODER ═══════════════ */}
        {tab === 'cards' && (
          <>
            {[
              {
                key: 'card_tokyo',
                badge: 'AT HYATT PLACE KYOTO (WED JUN 2 / THU JUN 3)',
                accent: '#b84428',
                jp: '東京のホテルへ荷物の宅急便（発払い）をお願いできますか？箱根に2泊するため、6月5日（土）午前中着でお願いします。',
                rom: 'Tokyo no hoteru e nimotsu no takkyubin (hatsubarai) o onegai dekimasu ka? Hakone ni nihaku suru tame, roku-gatsu itsuka gozen-chu chaku de onegai shimasu.',
                en: 'Could you please arrange prepaid luggage forwarding to our Tokyo hotel? Since we are staying 2 nights in Hakone, please set delivery for Saturday morning, June 5th.',
              },
              {
                key: 'card_kyoto',
                badge: 'AT OSAKA STATION HOTEL (SAT MAY 29 — OPTIONAL)',
                accent: '#7a4a88',
                jp: 'ハイアット プレイス 京都へ荷物の宅急便（発払い）をお願いできますか？5月30日（日）にチェックイン予定です。',
                rom: 'Hyatt Place Kyoto e nimotsu no takkyubin (hatsubarai) o onegai dekimasu ka? Go-gatsu sanju-nichi ni chekkuin yotei desu.',
                en: 'Could you please arrange prepaid luggage forwarding to Hyatt Place Kyoto? We check in on Sunday, May 30th.',
              },
            ].map((c) => (
              <div
                key={c.key}
                style={{
                  background: '#fff',
                  borderRadius: '12px',
                  border: `2px solid ${c.accent}`,
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'sans-serif', fontSize: '10.5px', fontWeight: 800, color: c.accent, letterSpacing: '0.5px' }}>
                    {c.badge}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => _speak(c.jp)}
                      style={{ padding: '5px 10px', borderRadius: '7px', border: `1.5px solid ${c.accent}`, background: `${c.accent}12`, color: c.accent, fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      🔊 Speak
                    </button>
                    <button
                      onClick={() => copyText(c.key, c.jp)}
                      style={{ padding: '5px 10px', borderRadius: '7px', border: 'none', background: copiedKey === c.key ? '#2f6f3e' : '#2a1810', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      {copiedKey === c.key ? '✓ Copied' : '📋 Copy'}
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: '19px', fontWeight: 800, color: '#1e1208', lineHeight: 1.5, padding: '8px 0' }}>
                  「{c.jp}」
                </div>
                <div style={{ fontSize: '12px', color: '#7a6a5a', fontStyle: 'italic' }}>{c.rom}</div>
                <div style={{ fontSize: '12px', color: '#3b2e22', fontFamily: 'sans-serif', borderTop: '1px solid rgba(0,0,0,0.07)', paddingTop: '6px' }}>
                  <strong>Meaning:</strong> {c.en}
                </div>
              </div>
            ))}

            {/* Waybill Slip Decoder */}
            <div
              style={{
                background: 'rgba(255,255,255,0.9)',
                borderRadius: '12px',
                border: '1.5px solid #d8cbb8',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1e1208', fontFamily: 'Georgia, serif' }}>
                🧾 Paper Shipping Slip (伝票 / Denpyo) Decoder
              </h3>
              <div
                style={{
                  fontSize: '12px',
                  fontFamily: 'sans-serif',
                  background: '#fff1f2',
                  border: '1px solid #fecdd3',
                  color: '#9f1239',
                  padding: '8px 11px',
                  borderRadius: '8px',
                  fontWeight: 700,
                }}
              >
                🎨 Slip Color Rule: Always use the <strong>PINK / RED Prepaid Slip (発払い / Hatsubarai)</strong> — never the Blue Cash-on-Delivery slip (着払い / Chakubarai).
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontFamily: 'sans-serif', fontSize: '12px' }}>
                {[
                  { jp: 'お届け先 (TO)', en: 'Next hotel postal code (〒), address, phone, hotel name + フロント気付' },
                  { jp: 'ご依頼主 (FROM)', en: 'Current hotel address & phone + Collin Shapiro' },
                  { jp: '品名 (CONTENTS)', en: 'Write "Clothes / 衣類" + "Check-in Jun 5 — Collin Shapiro"' },
                  { jp: 'お届け希望日 (DATE)', en: 'Target check-in date: 5月30日 (May 30) or 6月5日 (Jun 5)' },
                  { jp: '時間帯 (TIME SLOT)', en: 'Circle 午前中 (Morning) so bags arrive before you check in!' },
                ].map((row) => (
                  <div
                    key={row.jp}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'baseline',
                      flexWrap: 'wrap',
                      padding: '7px 10px',
                      borderRadius: '7px',
                      background: 'rgba(248,244,236,0.8)',
                    }}
                  >
                    <strong style={{ minWidth: '155px', color: '#1e1208' }}>{row.jp}</strong>
                    <span style={{ color: '#4a3a2a' }}>{row.en}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

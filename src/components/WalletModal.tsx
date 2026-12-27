import React, { useState } from 'react';
import { useStore } from '@/store/ui';
import { hotelStops } from '@/data/hotels';
import { jpAddresses, type JpAddressInfo } from '@/data/jpAddresses';

const WALLET_KEY = 'wanderer_wallet_v1';

interface WalletData {
  anaRecord: string;
  osakaHyattConf: string;
  kyotoHyattConf: string;
  goraKadanConf: string;
  tokyoHotelName: string;
  tokyoHotelConf: string;
  notes: string;
}

const DEFAULT_WALLET: WalletData = {
  anaRecord: '',
  osakaHyattConf: '',
  kyotoHyattConf: '',
  goraKadanConf: '',
  tokyoHotelName: 'Tokyo Luxury Hotel (Jun 5–13)',
  tokyoHotelConf: '',
  notes: 'Emergency Japan Police: 110 · Ambulance/Fire: 119 · US Embassy Tokyo: 03-3224-5000',
};

function loadWallet(): WalletData {
  try {
    return { ...DEFAULT_WALLET, ...JSON.parse(localStorage.getItem(WALLET_KEY) || '{}') };
  } catch {
    return DEFAULT_WALLET;
  }
}

export const WalletModal: React.FC<{
  onClose: () => void;
  onOpenTaxi: (info: JpAddressInfo) => void;
}> = ({ onClose, onOpenTaxi }) => {
  const { toggleBooking, toggleCurrency, toggleTakkyubin, togglePhrasebook, toggleFlight, toggleEtiquette } = useStore();
  const [wallet, setWallet] = useState<WalletData>(loadWallet);
  const [syncText, setSyncText] = useState('');
  const [syncMsg, setSyncMsg] = useState('');

  const updateField = (k: keyof WalletData, v: string) => {
    setWallet((prev) => {
      const next = { ...prev, [k]: v };
      try {
        localStorage.setItem(WALLET_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const exportSyncCode = () => {
    const payload = {
      wallet,
      booked: JSON.parse(localStorage.getItem('wanderer_booked_v1') || '{}'),
      done: JSON.parse(localStorage.getItem('wanderer_done_v1') || '{}'),
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    navigator.clipboard.writeText(encoded).catch(() => {});
    setSyncText(encoded);
    setSyncMsg('✓ Sync code copied! Text it to Maddy to paste into her phone.');
    setTimeout(() => setSyncMsg(''), 4000);
  };

  const importSyncCode = () => {
    try {
      const decoded = JSON.parse(decodeURIComponent(escape(atob(syncText.trim()))));
      if (decoded.wallet) {
        const merged = { ...DEFAULT_WALLET, ...decoded.wallet };
        localStorage.setItem(WALLET_KEY, JSON.stringify(merged));
        setWallet(merged);
      }
      if (decoded.booked) localStorage.setItem('wanderer_booked_v1', JSON.stringify(decoded.booked));
      if (decoded.done) localStorage.setItem('wanderer_done_v1', JSON.stringify(decoded.done));
      setSyncMsg('✓ Synced! Reloading checkoffs & confirmations...');
      setTimeout(() => window.location.reload(), 900);
    } catch {
      setSyncMsg('⚠ Invalid sync code — paste the exact code exported from the other phone.');
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '7px',
    border: '1.5px solid #d0c8b8',
    background: '#fff',
    fontSize: '13.5px',
    fontWeight: 600,
    color: '#1e1208',
    fontFamily: 'inherit',
  };

  return (
    <div className="docs-page">
      <div className="docs-page-header">
        <div>
          <h2 className="docs-page-title">🎒 Travel Wallet &amp; Confirmations</h2>
          <p className="docs-page-sub">Saved permanently on your device · 1-Tap Taxi Cards &amp; 2-Phone Sync</p>
        </div>
        <button className="docs-close-btn" onClick={onClose}>✕ Close</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px 32px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Quick Tool Shortcuts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '8px' }}>
          <button onClick={() => { onClose(); toggleBooking(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #d0c8b8', background: '#fff8ec', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2a1810' }}>📅 Booking Timeline</button>
          <button onClick={() => { onClose(); toggleFlight(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #d0c8b8', background: '#fff8ec', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2a1810' }}>✈ ANA Flights</button>
          <button onClick={() => { onClose(); toggleCurrency(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #d0c8b8', background: '#fff8ec', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2a1810' }}>💴 Rates &amp; Budget</button>
          <button onClick={() => { onClose(); toggleTakkyubin(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #d0c8b8', background: '#fff8ec', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2a1810' }}>📦 Takkyubin Bags</button>
          <button onClick={() => { onClose(); toggleEtiquette(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #4a628a40', background: 'rgba(56,88,168,0.08)', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2b3e5c' }}>🙇 Etiquette &amp; Dress</button>
          <button onClick={() => { onClose(); togglePhrasebook(); }} style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #d0c8b8', background: '#fff8ec', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer', color: '#2a1810' }}>言葉 Phrasebook</button>
        </div>

        {/* Flight Confirmation */}
        <div style={{ background: 'rgba(255,255,255,0.82)', borderRadius: '12px', border: '1.5px solid #c87e1840', borderLeft: '4px solid #c87e18', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <strong style={{ fontSize: '14.5px', color: '#1e1208' }}>✈ ANA Premium Economy (BOOKED ✓)</strong>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#4a7848' }}>May 25 – Jun 13</span>
          </div>
          <div style={{ fontSize: '12px', color: '#5a4a38', marginBottom: '10px' }}>
            Outbound: NH011 (ORD 11:50a → NRT 3:10p) + NH2177 (NRT 5:35p → ITM 6:55p)<br />
            Return: NH012 (NRT 5:00p → ORD 2:55p) · Collin Shapiro &amp; Madeline Story
          </div>
          <input
            type="text"
            placeholder="Paste ANA 6-Character Record Locator / E-Ticket #"
            value={wallet.anaRecord}
            onChange={(e) => updateField('anaRecord', e.target.value)}
            style={fieldStyle}
          />
        </div>

        {/* 4 Hotels + Instant Taxi Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#2a1810', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            🏨 Hotels &amp; Instant Japanese Taxi Cards
          </h3>
          {[
            { stop: hotelStops[0], key: 'osakaHyattConf' as const, jpKey: 'The Osaka Station Hotel', color: '#b84428' },
            { stop: hotelStops[1], key: 'kyotoHyattConf' as const, jpKey: 'Hyatt Place Kyoto', color: '#7a4a88' },
            { stop: hotelStops[2], key: 'goraKadanConf' as const, jpKey: 'Gora Kadan (Suzukake Suite)', color: '#5878a0' },
            { stop: hotelStops[3], key: 'tokyoHotelConf' as const, jpKey: 'Tokyo Luxury Hotel Check-in', color: '#c87e18' },
          ].map(({ stop, key, jpKey, color }) => (
            <div key={key} style={{ background: 'rgba(255,255,255,0.82)', borderRadius: '12px', border: `1.5px solid ${color}30`, borderLeft: `4px solid ${color}`, padding: '12px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e1208' }}>{stop.name}</div>
                  <div style={{ fontSize: '11.5px', color: color, fontWeight: 700 }}>{stop.city} · {stop.checkIn} → {stop.checkOut} ({stop.nights}N)</div>
                </div>
                <button
                  onClick={() => onOpenTaxi(jpAddresses[jpKey])}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#2a1810',
                    color: '#fff',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🚕 Taxi Card
                </button>
              </div>
              <input
                type="text"
                placeholder="Confirmation number (saved automatically)"
                value={wallet[key]}
                onChange={(e) => updateField(key, e.target.value)}
                style={fieldStyle}
              />
            </div>
          ))}
        </div>

        {/* 2-Phone Sync Box (Collin <-> Maddy) */}
        <div style={{ background: 'rgba(248,244,236,0.9)', borderRadius: '12px', border: '1.5px dashed #b89868', padding: '14px 16px' }}>
          <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#2a1810', marginBottom: '4px' }}>
            📱 Sync Between Collin &amp; Maddy’s Phones
          </div>
          <p style={{ fontSize: '12px', color: '#6a5a48', margin: '0 0 10px' }}>
            Everything saves offline on your phone. Tap Export to copy a sync code and text it to each other so both phones share confirmation numbers, bookings, and Hanko stamps.
          </p>
          <textarea
            rows={2}
            placeholder="Sync code appears here or paste code from partner's phone..."
            value={syncText}
            onChange={(e) => setSyncText(e.target.value)}
            style={{ ...fieldStyle, fontSize: '11.5px', fontFamily: 'monospace', marginBottom: '8px' }}
          />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button onClick={exportSyncCode} style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', background: '#3a2a1a', color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
              📤 Export &amp; Copy Sync Code
            </button>
            <button onClick={importSyncCode} style={{ padding: '7px 14px', borderRadius: '8px', border: '1.5px solid #3a2a1a', background: '#fff', color: '#3a2a1a', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
              📥 Import Sync Code
            </button>
          </div>
          {syncMsg && <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: 700, color: '#3a7840' }}>{syncMsg}</div>}
        </div>
      </div>
    </div>
  );
};

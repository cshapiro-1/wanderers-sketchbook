import React, { useState } from 'react';
import type { JpAddressInfo } from '@/data/jpAddresses';

export const TaxiCardModal: React.FC<{ info: JpAddressInfo | null; onClose: () => void }> = ({ info, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!info) return null;

  const fullCopy = `${info.jpName}\n${info.jpAddress}${info.phone ? `\nTEL: ${info.phone}` : ''}`;
  const gmapsDirUrl =
    info.lat && info.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${info.lat},${info.lng}&travelmode=transit`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.jpName + ' ' + info.jpAddress)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullCopy).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(20, 12, 6, 0.88)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          background: '#fffdf8',
          borderRadius: '18px',
          border: '3px solid #2a1810',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          overflow: 'hidden',
        }}
      >
        {/* Top Taxi Driver Banner */}
        <div
          style={{
            background: '#2a1810',
            color: '#f8f4ec',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#e8b050', fontWeight: 700 }}>
              🚕 SHOW TAXI DRIVER · タクシー運転手様へ
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, marginTop: '3px' }}>
              ここまでお願いいたします
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.14)',
              border: 'none',
              color: '#fff',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              fontSize: '16px',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* High-Contrast Japanese Destination Body */}
        <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '26px', fontWeight: 900, color: '#111', lineHeight: 1.3 }}>
              {info.jpName}
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#7a6a5a', marginTop: '4px' }}>
              {info.enName}
            </div>
          </div>

          <div
            style={{
              background: '#f6f1e6',
              border: '2px solid #d4c4a8',
              borderRadius: '12px',
              padding: '16px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#8a6a40', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
              住所 / Address
            </div>
            <div style={{ fontSize: '19px', fontWeight: 800, color: '#1a120a', lineHeight: 1.45 }}>
              {info.jpAddress}
            </div>
            {info.station && (
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#4a3a28', marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed #c8b898' }}>
                🚃 最寄駅: {info.station}
              </div>
            )}
            {info.phone && (
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#b84428', marginTop: '6px' }}>
                📞 TEL: {info.phone}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={handleCopy}
              style={{
                flex: 1,
                minWidth: '140px',
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1.5px solid #2a1810',
                background: copied ? '#3a7840' : '#2a1810',
                color: '#fff',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {copied ? '✓ Copied Address' : '📋 Copy Japanese Address'}
            </button>
            <a
              href={gmapsDirUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1,
                minWidth: '140px',
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1.5px solid #c87e18',
                background: '#fff8ec',
                color: '#8a5008',
                fontSize: '13.5px',
                fontWeight: 700,
                textAlign: 'center',
                textDecoration: 'none',
              }}
            >
              🧭 Google Maps Transit ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

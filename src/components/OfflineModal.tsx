import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearOfflineMaps,
  downloadOfflineMaps,
  getOfflineMapStats,
  OFFLINE_MAP_REGIONS,
  type DownloadProgress,
  type OfflineMapStats,
} from '@/utils/offlineMaps';
import { applyUpdate, triggerInstall, usePwaState } from '@/utils/pwa';

export const OfflineModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const pwa = usePwaState();
  const [stats, setStats] = useState<OfflineMapStats | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const refreshStats = useCallback(async () => {
    const s = await getOfflineMapStats();
    setStats(s);
  }, []);

  useEffect(() => {
    refreshStats();
    return () => {
      abortRef.current?.abort();
    };
  }, [refreshStats]);

  const startDownload = async (regionIds: string[], label: string) => {
    if (downloading) return;
    setStatusMsg('');
    setDownloading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await downloadOfflineMaps(
        regionIds,
        (p) => setProgress({ ...p }),
        controller.signal
      );
      await refreshStats();
      if (controller.signal.aborted) {
        setStatusMsg('Download paused — tap again anytime to resume where you left off.');
      } else if (res.failed > 0) {
        setStatusMsg(`Saved ${res.done - res.failed} tiles for ${label} (${res.failed} skipped/offline).`);
      } else {
        setStatusMsg(`✓ ${label} saved for offline use!`);
      }
    } catch {
      setStatusMsg('Could not finish download — check your Wi-Fi connection and retry.');
    } finally {
      setDownloading(false);
      abortRef.current = null;
      setProgress(null);
    }
  };

  const handleClear = async () => {
    if (downloading) return;
    await clearOfflineMaps();
    await refreshStats();
    setStatusMsg('Cleared cached offline map tiles.');
  };

  const handleInstall = async () => {
    const res = await triggerInstall();
    if (res === 'accepted') setStatusMsg('✓ App installed to your home screen!');
  };

  const totalPct = stats && stats.totalTiles > 0 ? Math.round((stats.totalCached / stats.totalTiles) * 100) : 0;
  const activePct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 950,
        background: 'rgba(20, 12, 6, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#f8f2e4',
          borderRadius: '14px',
          border: '1.5px solid #c8b694',
          boxShadow: '0 24px 60px rgba(0,0,0,0.38)',
          color: '#2a1810',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Header */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 2,
            background: '#2a1810',
            color: '#f8f2e4',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #d99a26',
          }}
        >
          <div>
            <div style={{ fontSize: '10px', letterSpacing: '1.8px', textTransform: 'uppercase', color: '#e8c47a', fontWeight: 700 }}>
              Standalone Mobile PWA
            </div>
            <div style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              📡 Offline Ready &amp; Install App
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.12)',
              color: '#f8f2e4',
              border: '1px solid rgba(255,255,255,0.22)',
              borderRadius: '8px',
              padding: '6px 11px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Status Dashboard */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
            <div style={{ background: '#fff', border: '1px solid #dfd2b8', borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#7a6a58', fontWeight: 700 }}>Network</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: pwa.isOnline ? '#2b6a38' : '#b45309', marginTop: '2px' }}>
                {pwa.isOnline ? '● Online' : '✈️ Offline'}
              </div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #dfd2b8', borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#7a6a58', fontWeight: 700 }}>App Shell</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: pwa.swActive ? '#2b6a38' : '#6a6258', marginTop: '2px' }}>
                {pwa.swActive ? '✓ SW Active' : 'Loading…'}
              </div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #dfd2b8', borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#7a6a58', fontWeight: 700 }}>Install Mode</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: pwa.isStandalone ? '#2b6a38' : '#3858a8', marginTop: '2px' }}>
                {pwa.isStandalone ? '✓ Standalone' : 'Browser'}
              </div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #dfd2b8', borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#7a6a58', fontWeight: 700 }}>Cached Data</div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#2a1810', marginTop: '2px' }}>
                {stats?.storageUsedMB != null ? `${stats.storageUsedMB.toFixed(1)} MB` : '—'}
                {stats?.persisted ? ' 🔒' : ''}
              </div>
            </div>
          </div>

          {pwa.needRefresh && (
            <div style={{ background: '#fef3c7', border: '1.5px solid #d97706', borderRadius: '10px', padding: '11px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#78350f' }}>
                ✨ A newer version of the app is ready!
              </div>
              <button
                onClick={applyUpdate}
                style={{ background: '#b45309', color: '#fff', border: 'none', borderRadius: '999px', padding: '6px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                Tap to Refresh
              </button>
            </div>
          )}

          {/* Install as Standalone App Card */}
          <div style={{ background: '#fff', border: '1.5px solid #d5c3a1', borderRadius: '12px', padding: '14px 16px' }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#2a1810', marginBottom: '6px' }}>
              📲 Install on Your Phone (Standalone App)
            </div>
            {pwa.isStandalone ? (
              <div style={{ fontSize: '12.5px', color: '#2b6a38', fontWeight: 700, background: '#eaf6ec', padding: '10px 12px', borderRadius: '8px', border: '1px solid #a8d5b2' }}>
                ✓ Running as a standalone full-screen app! Works even in airplane mode or underground subways.
              </div>
            ) : pwa.canInstall ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '12.5px', color: '#5a4a38', lineHeight: 1.45 }}>
                  Install <strong>Japan 2027</strong> straight to your home screen for full-screen launch, no browser bars, and instant offline startup.
                </div>
                <button
                  onClick={handleInstall}
                  style={{
                    background: '#b83428',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '11px 16px',
                    fontSize: '14px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  📲 Install App to Home Screen
                </button>
              </div>
            ) : (
              <div style={{ fontSize: '12.5px', color: '#4a3828', lineHeight: 1.55 }}>
                {pwa.isIOS ? (
                  <>
                    <div style={{ fontWeight: 700, marginBottom: '6px', color: '#b83428' }}>iPhone / iPad (Safari):</div>
                    <ol style={{ paddingLeft: '18px', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <li>Open this link in <strong>Safari</strong> (not inside Messages or Gmail).</li>
                      <li>Tap the <strong>Share (⬆️)</strong> button at the bottom toolbar.</li>
                      <li>Scroll down &amp; tap <strong>&ldquo;Add to Home Screen&rdquo;</strong> → <strong>Add</strong>, then launch the <strong>Japan 2027</strong> icon!</li>
                    </ol>
                  </>
                ) : (
                  <>
                    <div style={{ fontWeight: 700, marginBottom: '6px', color: '#3858a8' }}>Android / Desktop Chrome:</div>
                    <ol style={{ paddingLeft: '18px', margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <li>Tap the <strong>⋮ Menu</strong> in the top-right corner of Chrome.</li>
                      <li>Tap <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.</li>
                      <li>Launch <strong>Japan 2027</strong> directly from your home screen.</li>
                    </ol>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Offline Japan Maps Downloader */}
          <div style={{ background: '#fff', border: '1.5px solid #d5c3a1', borderRadius: '12px', padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#2a1810' }}>
                🗺️ Offline Japan Sketch Maps
              </div>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: totalPct === 100 ? '#2b6a38' : '#7a6a58' }}>
                {stats ? `${stats.totalCached} / ${stats.totalTiles} tiles (${totalPct}%)` : 'Checking cache…'}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#5a4a38', lineHeight: 1.45, marginBottom: '10px' }}>
              Pre-download all Osaka, Kobe, Kyoto, Nara, Hakone &amp; Tokyo map tiles over Wi-Fi before flying so your Sketch Map works underground and on airplane mode.
            </div>

            {downloading && progress ? (
              <div style={{ marginBottom: '12px', background: '#f5efe2', borderRadius: '10px', padding: '10px 12px', border: '1px solid #d8c7a8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
                  <span>Downloading {progress.currentRegion}…</span>
                  <span>{progress.done} / {progress.total} ({activePct}%)</span>
                </div>
                <div style={{ height: '8px', borderRadius: '999px', background: '#dfd2b8', overflow: 'hidden', marginBottom: '8px' }}>
                  <div style={{ width: `${activePct}%`, height: '100%', background: '#2b6a38', transition: 'width 0.15s ease' }} />
                </div>
                <button
                  onClick={() => abortRef.current?.abort()}
                  style={{ background: '#7a3018', color: '#fff', border: 'none', borderRadius: '8px', padding: '5px 12px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Stop / Pause
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <button
                  disabled={!pwa.isOnline}
                  onClick={() => startDownload(OFFLINE_MAP_REGIONS.map((r) => r.id), 'All Japan Maps')}
                  style={{
                    flex: 1,
                    minWidth: '210px',
                    background: pwa.isOnline ? '#2a1810' : '#9a9084',
                    color: '#f8f2e4',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: pwa.isOnline ? 'pointer' : 'not-allowed',
                  }}
                >
                  📦 Download All Japan Maps (~14 MB)
                </button>
                {stats && stats.totalCached > 0 && (
                  <button
                    onClick={handleClear}
                    style={{
                      background: 'transparent',
                      color: '#8a3220',
                      border: '1px solid #d4a69a',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Clear Cache
                  </button>
                )}
              </div>
            )}

            {statusMsg && (
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b6a38', background: '#eaf6ec', padding: '7px 10px', borderRadius: '8px', marginBottom: '10px', border: '1px solid #b5dec0' }}>
                {statusMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {OFFLINE_MAP_REGIONS.map((r) => {
                const st = stats?.regions[r.id];
                const pct = st && st.total > 0 ? Math.round((st.cached / st.total) * 100) : 0;
                const isDone = st && st.total > 0 && st.cached >= st.total;
                return (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: '#faf6ec',
                      border: '1px solid #e6dbc4',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700 }}>
                        {r.icon} {r.label} <span style={{ fontWeight: 500, color: '#7a6a58', fontSize: '11px' }}>({r.approxMB})</span>
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#6a5a48' }}>{r.subtitle}</div>
                    </div>
                    <button
                      disabled={downloading || !pwa.isOnline || Boolean(isDone)}
                      onClick={() => startDownload([r.id], r.label)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        cursor: downloading || !pwa.isOnline || isDone ? 'default' : 'pointer',
                        background: isDone ? '#eaf6ec' : '#e8dec8',
                        color: isDone ? '#2b6a38' : '#2a1810',
                      }}
                    >
                      {isDone ? '✓ Saved' : st && st.cached > 0 ? `${pct}% · Resume` : 'Download'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: '11px', color: '#7a6a58', marginTop: '10px', lineHeight: 1.45 }}>
              💡 <strong>Bonus tip:</strong> For offline turn-by-turn transit routing, also open <strong>Google Maps → Profile → Offline maps</strong> and download Osaka/Kyoto &amp; Tokyo before boarding.
            </div>
          </div>

          {/* Guaranteed Offline Features */}
          <div style={{ background: '#f1e7d2', border: '1px solid #d5c3a1', borderRadius: '12px', padding: '12px 14px' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#2a1810', marginBottom: '6px' }}>
              ✓ Always Available 100% Offline (Bundled Inside App):
            </div>
            <div style={{ fontSize: '11.5px', color: '#4a3828', lineHeight: 1.6, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2px 12px' }}>
              <span>• 19-Day Itinerary &amp; Area Guides</span>
              <span>• Interactive &ldquo;My Day&rdquo; Planner</span>
              <span>• Japanese Taxi Show-Cards</span>
              <span>• Phrasebook &amp; Audio Phrases</span>
              <span>• Travel Wallet &amp; Confirmations</span>
              <span>• 2-Phone Sync Code Export/Import</span>
              <span>• Yen Converter &amp; Booking Timeline</span>
              <span>• Etiquette &amp; Takkyubin Guides</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

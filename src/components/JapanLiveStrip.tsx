import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/ui';
import { regionMap } from '@/constants';
import { usePwaState } from '@/utils/pwa';

const CITY_COORDS: Record<string, { label: string; lat: number; lng: number }> = {
  osaka:  { label: 'Osaka',  lat: 34.6937, lng: 135.5023 },
  kyoto:  { label: 'Kyoto',  lat: 35.0116, lng: 135.7681 },
  hakone: { label: 'Hakone', lat: 35.2324, lng: 139.1069 },
  tokyo:  { label: 'Tokyo',  lat: 35.6762, lng: 139.6503 },
};

const WEATHER_CACHE_KEY = 'wanderer_weather_cache_v1';

interface CachedWeather {
  tempF: number;
  tempC: number;
  icon: string;
  updatedAt: number;
}

function loadWeatherCache(): Record<string, CachedWeather> {
  try {
    return JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function saveWeatherCache(region: string, w: CachedWeather) {
  try {
    const all = loadWeatherCache();
    all[region] = w;
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(all));
  } catch {}
}

const WEATHER_ICON = (code: number): string => {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 82) return '🌦️';
  return '⛈️';
};

function getTripDayForNow(): number | null {
  const nowJst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  const start = new Date(2027, 4, 26); // May 26, 2027
  const diffDays = Math.floor((nowJst.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays >= 1 && diffDays <= 19) return diffDays;
  return null;
}

function getDaysUntilTrip(): number {
  const now = new Date();
  const dep = new Date('2027-05-25T11:50:00-05:00');
  return Math.max(0, Math.ceil((dep.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
}

export const JapanLiveStrip: React.FC = () => {
  const { activeDay, setActiveDay } = useStore();
  const { isOnline } = usePwaState();
  const region = regionMap[activeDay] || 'osaka';
  const city = CITY_COORDS[region] || CITY_COORDS.tokyo;

  const [jstTime, setJstTime] = useState<string>('');
  const [weather, setWeather] = useState<(CachedWeather & { cached?: boolean }) | null>(() => {
    const cached = loadWeatherCache()[region];
    return cached ? { ...cached, cached: true } : null;
  });
  const liveTripDay = getTripDayForNow();
  const daysLeft = getDaysUntilTrip();

  useEffect(() => {
    const updateClock = () => {
      try {
        const str = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Tokyo',
          hour: 'numeric',
          minute: '2-digit',
          weekday: 'short',
          hour12: true,
        }).format(new Date());
        setJstTime(str);
      } catch {
        setJstTime('');
      }
    };
    updateClock();
    const t = setInterval(updateClock, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const cached = loadWeatherCache()[region];
    if (cached) {
      setWeather({ ...cached, cached: !isOnline });
    } else {
      setWeather(null);
    }

    if (!isOnline) return;

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=Asia%2FTokyo`
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data?.current) return;
        const tempF = Math.round(data.current.temperature_2m);
        const tempC = Math.round(((tempF - 32) * 5) / 9);
        const fresh: CachedWeather = {
          tempF,
          tempC,
          icon: WEATHER_ICON(data.current.weather_code ?? 1),
          updatedAt: Date.now(),
        };
        saveWeatherCache(region, fresh);
        setWeather({ ...fresh, cached: false });
      })
      .catch(() => {
        if (!cancelled && cached) {
          setWeather({ ...cached, cached: true });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [region, city.lat, city.lng, isOnline]);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: '8px 12px',
        marginBottom: '12px',
        borderRadius: '10px',
        background: 'rgba(255, 255, 255, 0.72)',
        border: '1px solid rgba(180, 156, 124, 0.45)',
        fontSize: '12px',
        color: '#3a2a1a',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 700 }}>🇯🇵 JST: {jstTime || 'Live'}</span>
        {!isOnline && (
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 800,
              color: '#92400e',
              background: '#fef3c7',
              border: '1px solid #f59e0b',
              padding: '1px 7px',
              borderRadius: '999px',
            }}
          >
            ✈️ Offline
          </span>
        )}
        {weather && (
          <span style={{ color: '#5a4a38', fontWeight: 600 }}>
            {weather.icon} {city.label}{weather.cached ? '' : ' Now'}: <strong>{weather.tempF}°F</strong> ({weather.tempC}°C)
            {weather.cached && <span style={{ fontSize: '10.5px', opacity: 0.75 }}> (cached)</span>}
          </span>
        )}
      </div>
      <div>
        {liveTripDay ? (
          <button
            onClick={() => setActiveDay(liveTripDay)}
            style={{
              padding: '3px 10px',
              borderRadius: '14px',
              border: 'none',
              background: '#b84428',
              color: '#fff',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            📍 Jump to Today (Day {liveTripDay})
          </button>
        ) : (
          <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#8a5010', background: '#fff4e0', padding: '3px 9px', borderRadius: '12px' }}>
            ✈ {daysLeft} days to departure (May 25, 2027)
          </span>
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/ui';
import { regionMap } from '@/constants';

const CITY_COORDS: Record<string, { label: string; lat: number; lng: number }> = {
  osaka:  { label: 'Osaka',  lat: 34.6937, lng: 135.5023 },
  kyoto:  { label: 'Kyoto',  lat: 35.0116, lng: 135.7681 },
  hakone: { label: 'Hakone', lat: 35.2324, lng: 139.1069 },
  tokyo:  { label: 'Tokyo',  lat: 35.6762, lng: 139.6503 },
};

const WEATHER_ICON = (code: number): string => {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 82) return '🌦️';
  return '⛈️';
};

function getTripDayForNow(): number | null {
  // May 26, 2027 (Day 1) to June 13, 2027 (Day 19) in Japan Standard Time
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
  const region = regionMap[activeDay] || 'osaka';
  const city = CITY_COORDS[region] || CITY_COORDS.tokyo;

  const [jstTime, setJstTime] = useState<string>('');
  const [weather, setWeather] = useState<{ tempF: number; tempC: number; icon: string } | null>(null);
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
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=Asia%2FTokyo`
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data?.current) return;
        const tempF = Math.round(data.current.temperature_2m);
        const tempC = Math.round(((tempF - 32) * 5) / 9);
        setWeather({ tempF, tempC, icon: WEATHER_ICON(data.current.weather_code ?? 1) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [city.lat, city.lng]);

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
        {weather && (
          <span style={{ color: '#5a4a38', fontWeight: 600 }}>
            {weather.icon} {city.label} Now: <strong>{weather.tempF}°F</strong> ({weather.tempC}°C)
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

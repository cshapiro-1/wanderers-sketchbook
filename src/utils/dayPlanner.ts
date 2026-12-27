import type { GuideCategory, GuideItem } from '@/data/dayGuide';

export interface PlannedStop {
  guideId: string;
  title: string;
  category: GuideCategory;
  neighborhood: string;
  lat: number;
  lng: number;
  openHours: string;
  price: string;
  cuisineStyle?: string;
  etiquette?: string;
  timingTip?: string;
  pinIcon?: string;
  rainFriendly?: 'indoor' | 'covered';
  startMins: number;
  durationMins: number;
}

export interface TransitLegEstimate {
  mode: 'walk' | 'transit';
  icon: string;
  label: string;
  mins: number;
  km: number;
  cabMins: number;
  gmapsUrl: string;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateTransitLeg(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): TransitLegEstimate {
  const km = haversineKm(from.lat, from.lng, to.lat, to.lng);
  if (km < 1.1) {
    const mins = Math.max(2, Math.round((km / 4.5) * 60) + 1);
    return {
      mode: 'walk',
      icon: '🚶',
      label: `~${mins} min walk`,
      mins,
      km,
      cabMins: Math.max(3, Math.round((km / 24) * 60) + 2),
      gmapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}&travelmode=walking`,
    };
  }
  const mins = Math.max(8, Math.ceil(((km / 22) * 60 + 8) / 5) * 5);
  const cabMins = Math.max(5, Math.round((km / 26) * 60 + 4));
  return {
    mode: 'transit',
    icon: '🚇',
    label: `~${mins} min transit · 🚕 ~${cabMins} min cab`,
    mins,
    km,
    cabMins,
    gmapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}&travelmode=transit`,
  };
}

export function formatMinsToTime(mins: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(mins)));
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function parseTimeLabelToMins(timeStr: string): number {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 720;
  let h = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const mer = m[3].toUpperCase();
  if (mer === 'PM' && h < 12) h += 12;
  if (mer === 'AM' && h === 12) h = 0;
  return h * 60 + mins;
}

export function parseDurationToMins(dur?: string): number {
  if (!dur) return 60;
  const lower = dur.toLowerCase();
  if (lower.includes('check-in')) return 45;
  if (lower.includes('departure')) return 60;
  const hrMatch = lower.match(/(\d+(?:\.\d+)?)\s*h/);
  if (hrMatch) return Math.round(parseFloat(hrMatch[1]) * 60);
  const minMatch = lower.match(/(\d+)\s*m/);
  if (minMatch) return parseInt(minMatch[1], 10);
  return 60;
}

export function defaultDurationForCategory(cat: GuideCategory): number {
  switch (cat) {
    case 'restaurants': return 75;
    case 'cafes_bars': return 45;
    case 'museums': return 90;
    case 'gardens': return 60;
    case 'shopping': return 60;
    case 'misc': return 60;
  }
}

function toMins24(hRaw: string, mRaw: string | undefined, merRaw: string): number {
  let h = parseInt(hRaw, 10);
  const m = mRaw ? parseInt(mRaw, 10) : 0;
  const mer = merRaw.toUpperCase();
  if (mer === 'PM' && h < 12) h += 12;
  if (mer === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

export function parseOpenWindow(openHours: string): { openMins: number; closeMins: number } | null {
  if (/24\s*h|flexible/i.test(openHours)) return { openMins: 0, closeMins: 1440 };
  const match = openHours.match(
    /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i
  );
  if (!match) return null;
  const openMins = toMins24(match[1], match[2], match[3]);
  let closeMins = toMins24(match[4], match[5], match[6]);
  if (closeMins <= openMins) closeMins = 1440;
  return { openMins, closeMins };
}

export function checkOpenWarning(stop: PlannedStop): string | null {
  const win = parseOpenWindow(stop.openHours);
  if (!win) return null;
  if (stop.startMins < win.openMins) {
    return `Opens around ${formatMinsToTime(win.openMins)} (${stop.openHours})`;
  }
  if (stop.startMins >= win.closeMins) {
    return `May be closed (${stop.openHours})`;
  }
  return null;
}

export function inferPreferredBucket(
  item: Pick<GuideItem, 'category' | 'openHours' | 'timingTip' | 'title'>
): 'morning' | 'midday' | 'evening' {
  const tipAndTitle = `${item.timingTip || ''} ${item.title}`;
  const tipAndHours = `${item.timingTip || ''} ${item.openHours}`;
  if (
    /early|morning only|before 2 pm|6:00 am|7:00 am|8:00 am/i.test(item.timingTip || '') ||
    /early|morning only|before 2 pm/i.test(tipAndHours) ||
    /tsukiji|kizu|bamboo grove/i.test(item.title)
  ) {
    return 'morning';
  }
  if (
    /dusk|after 5|after 7|after 9|evening|night|5:00 pm–|5:30 pm–|6:00 pm–|7:00 pm–|8:00 pm–/i.test(tipAndHours) ||
    /vinyl|record bar|speakeasy|kabukicho|golden gai|pontocho|hozenji|dinner|midnight|highball|robata|jazz/i.test(tipAndTitle)
  ) {
    return 'evening';
  }
  return 'midday';
}

function roundUp15(mins: number): number {
  return Math.ceil(mins / 15) * 15;
}

export function buildPlannedStop(
  item: GuideItem,
  existing: PlannedStop[],
  lockedAnchors: Array<{ time: string; duration?: string }>
): PlannedStop {
  const bucket = inferPreferredBucket(item);
  const win = parseOpenWindow(item.openHours);
  let startMins = bucket === 'morning' ? 540 : bucket === 'evening' ? 1110 : 690;
  if (bucket === 'evening' && /bar|vinyl|speakeasy|kabukicho|golden gai/i.test(item.title)) {
    startMins = 1200;
  }
  if (win && startMins < win.openMins && win.openMins < 1380) {
    startMins = roundUp15(win.openMins);
  }
  const durationMins = defaultDurationForCategory(item.category);

  const busy: Array<[number, number]> = [
    ...existing.map((s): [number, number] => [s.startMins, s.startMins + s.durationMins]),
    ...lockedAnchors.map((a): [number, number] => {
      const s = parseTimeLabelToMins(a.time);
      return [s, s + parseDurationToMins(a.duration)];
    }),
  ];

  let safety = 0;
  while (safety < 24 && busy.some(([bs, be]) => startMins < be && startMins + durationMins > bs)) {
    startMins += 30;
    safety++;
  }
  startMins = Math.min(1380, startMins);

  return {
    guideId: item.id,
    title: item.title,
    category: item.category,
    neighborhood: item.neighborhood,
    lat: item.lat,
    lng: item.lng,
    openHours: item.openHours,
    price: item.price,
    cuisineStyle: item.cuisineStyle,
    etiquette: item.etiquette,
    timingTip: item.timingTip,
    pinIcon: item.pinIcon,
    rainFriendly: item.rainFriendly,
    startMins,
    durationMins,
  };
}

export function autoPlotStops(
  stops: PlannedStop[],
  hotel: { lat: number; lng: number } | undefined,
  lockedAnchors: Array<{ lat: number; lng: number; time: string; duration?: string }>
): PlannedStop[] {
  if (stops.length === 0) return [];

  const buckets: Record<'morning' | 'midday' | 'evening', PlannedStop[]> = {
    morning: [],
    midday: [],
    evening: [],
  };
  stops.forEach((s) => buckets[inferPreferredBucket(s)].push({ ...s }));

  const ordered: Array<{ stop: PlannedStop; bucket: 'morning' | 'midday' | 'evening' }> = [];
  let cursor: { lat: number; lng: number } | undefined = hotel;

  (['morning', 'midday', 'evening'] as const).forEach((b) => {
    const pool = [...buckets[b]];
    while (pool.length > 0) {
      let bestIdx = 0;
      if (cursor) {
        let bestDist = Infinity;
        pool.forEach((cand, idx) => {
          const d = haversineKm(cursor!.lat, cursor!.lng, cand.lat, cand.lng);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
      }
      const [chosen] = pool.splice(bestIdx, 1);
      ordered.push({ stop: chosen, bucket: b });
      cursor = { lat: chosen.lat, lng: chosen.lng };
    }
  });

  const anchorWindows = lockedAnchors
    .map((a) => {
      const start = parseTimeLabelToMins(a.time);
      const end = start + parseDurationToMins(a.duration);
      return { start, end, lat: a.lat, lng: a.lng };
    })
    .sort((a, b) => a.start - b.start);

  const bucketFloor: Record<'morning' | 'midday' | 'evening', number> = {
    morning: 510,
    midday: 690,
    evening: 1080,
  };

  const result: PlannedStop[] = [];
  let prevEnd = 0;
  let prevPos: { lat: number; lng: number } | undefined = hotel;

  for (const { stop, bucket } of ordered) {
    const travel = prevPos ? estimateTransitLeg(prevPos, stop).mins : 0;
    const win = parseOpenWindow(stop.openHours);
    let candidate = Math.max(bucketFloor[bucket], prevEnd > 0 ? prevEnd + travel + 5 : 0);
    if (win && win.openMins < 1380) {
      candidate = Math.max(candidate, win.openMins);
    }
    candidate = roundUp15(candidate);

    for (const aw of anchorWindows) {
      if (candidate < aw.end + 15 && candidate + stop.durationMins > aw.start - 10) {
        const afterTravel = estimateTransitLeg({ lat: aw.lat, lng: aw.lng }, stop).mins;
        candidate = roundUp15(aw.end + afterTravel + 10);
      }
    }

    const startMins = Math.min(1380, candidate);
    result.push({ ...stop, startMins });
    prevEnd = startMins + stop.durationMins;
    prevPos = { lat: stop.lat, lng: stop.lng };
  }

  return result.sort((a, b) => a.startMins - b.startMins);
}

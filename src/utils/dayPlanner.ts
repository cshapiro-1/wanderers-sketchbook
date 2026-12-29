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

export interface OpenWindow {
  openMins: number;
  closeMins: number;
}

export interface OpenSchedule {
  windows: OpenWindow[];
  lastEntryMins: number | null;
}

export type PaceTier = 'slow' | 'balanced' | 'busy' | 'overpacked';

export interface TimelineBlock {
  kind: 'locked' | 'planned';
  id: string;
  title: string;
  type: string;
  glanceLabel: string;
  glanceIcon: string;
  cuisineStyle?: string;
  neighborhood?: string;
  price?: string;
  desc?: string;
  startMins: number;
  durationMins: number;
  lat: number;
  lng: number;
  transitFromPrev?: TransitLegEstimate;
  transitStartMins?: number;
  transitConflictMins?: number;
}

export function getGlanceLabel(item: { title: string; type: string; cuisineStyle?: string }): { label: string; icon: string } {
  const hay = `${item.title} ${item.cuisineStyle || ''}`.toLowerCase();
  const rules: Array<[RegExp, string, string]> = [
    // Iconic experiences & anchors
    [/shochu|shōchū|umeshu|sg club/, 'Shochu', '🥃'],
    [/sake|shushinkan|yoramu|eureka|hasegawa/, 'Sake', '🍶'],
    [/matcha|ippodo|fukujuen|tokichi/, 'Matcha', '🍵'],
    [/shoyu|soy sauce/, 'Soy Sauce', '🫙'],
    [/miso/, 'Miso', '🥣'],
    [/dashi|ninben/, 'Dashi', '🥣'],
    [/hakko|ferment/, 'Ferments', '🫙'],
    [/sumo|arashio/, 'Sumo', '🤼'],
    [/baseball|swallows|jingu stadium|giants/, 'Baseball', '⚾'],
    [/golf|naruo|rokko/, 'Golf', '⛳'],
    [/shiatsu|massage/, 'Massage', '💆'],
    [/kintsugi|pottery|ceramics|gojozaka|chawan/, 'Pottery', '🏺'],
    [/tea ceremony|camellia|matcha/, 'Tea', '🍵'],
    [/ghibli/, 'Ghibli', '🎬'],
    [/whisky|yamazaki|distillery/, 'Whisky', '🥃'],
    [/airport|itami|\bnh01[12]\b|\bnh2177\b/, 'Flight', '✈️'],
    [/shinkansen|romancecar|narita express|n'ex/, 'Train', '🚄'],
    [/karaoke/, 'Karaoke', '🎤'],
    [/birding|nature study|wetlands/, 'Birding', '🐦'],
    [/hike|hiking|kurama|tokaido|owakudani/, 'Hike', '🥾'],
    [/cruise|pirate ship|water bus/, 'Cruise', '⛵'],
    [/nintendo|arcade|retro game|super potato|gigo|taito/, 'Gaming', '🕹️'],
    [/manga|anime|akihabara|mandarake/, 'Anime', '📚'],
    [/yodobashi|bic camera|electronics/, 'Tech', '📷'],
    [/kappabashi|kitchen|knives|knife|sakai/, 'Knives', '🔪'],
    [/watch|seiko|horology/, 'Watches', '⌚'],
    [/vinyl|record|jazz|cotton club|kissa/, 'Vinyl', '🎵'],
    [/cocktail|speakeasy|high five|star bar|imperial bar|virtù|golden gai|nonbei|bar k|\bbar /, 'Drinks', '🍸'],
    [/coffee|café|cafe|kissaten|roastery|arabica|bakery|anpan/, 'Coffee', '☕'],
    // Food specialties
    [/sushi|omakase/, 'Sushi', '🍣'],
    [/kaiseki/, 'Kaiseki', '🍱'],
    [/teppanyaki|kobe beef|wagyu|sukiyaki|yakiniku|steak/, 'Wagyu', '🥩'],
    [/ramen|tsukemen/, 'Ramen', '🍜'],
    [/soba/, 'Soba', '🍜'],
    [/udon/, 'Udon', '🍜'],
    [/tempura/, 'Tempura', '🍤'],
    [/tonkatsu|katsu|pork/, 'Katsu', '🍖'],
    [/unagi|eel/, 'Unagi', '🍱'],
    [/yakitori|kushikatsu|robata|izakaya/, 'Yakitori', '🍢'],
    [/okonomiyaki|takoyaki|monja/, 'Street Food', '🥞'],
    [/yudofu|tofu|obanzai/, 'Kyoto Food', '🍲'],
    [/market|tsukiji|kuromon|nishiki|ameyoko/, 'Market', '🐟'],
    // Sights, culture, crafts & shopping
    [/castle/, 'Castle', '🏯'],
    [/shrine|inari|meiji jingu|torii/, 'Shrine', '⛩️'],
    [/temple|pavilion|todai|kiyomizu|nanzen|tenryu|ginkaku|senso/, 'Temple', '🛕'],
    [/garden|park|bamboo|grove|hamarikyu|gyoen|forest/, 'Gardens', '🌿'],
    [/museum|gallery|lalique|mori|teamlab|peace|edo-tokyo/, 'Museum', '🏛️'],
    [/observatory|shibuya sky|tower|gov\.|45f/, 'Views', '🌆'],
    [/craft|artisan|woodwork|yosegi|kuramae|kakimori|textile/, 'Crafts', '🎨'],
    [/yokocho|alley|kabukicho/, 'Alleys', '🏮'],
  ];
  for (const [re, label, icon] of rules) {
    if (re.test(hay)) return { label, icon };
  }
  const byType: Record<string, { label: string; icon: string }> = {
    hotel: { label: 'Hotel', icon: '🏨' },
    transit: { label: 'Transit', icon: '🚄' },
    restaurant: { label: 'Dining', icon: '🍽️' },
    restaurants: { label: 'Dining', icon: '🍽️' },
    cafes_bars: { label: 'Café/Bar', icon: '☕' },
    museum: { label: 'Museum', icon: '🏛️' },
    museums: { label: 'Museum', icon: '🏛️' },
    nature: { label: 'Gardens', icon: '🌿' },
    gardens: { label: 'Gardens', icon: '🌿' },
    shop: { label: 'Shopping', icon: '🛍️' },
    shopping: { label: 'Shopping', icon: '🛍️' },
  };
  return byType[item.type] || { label: 'Activity', icon: '✨' };
}

export interface DayAlert {
  severity: 'error' | 'warn' | 'tip';
  message: string;
  action?: 'reflow' | 'optimize';
}

export interface DayScheduleAnalysis {
  blocks: TimelineBlock[];
  returnLeg: TransitLegEstimate | null;
  activityMins: number;
  transitMins: number;
  totalKm: number;
  totalCommittedMins: number;
  spanMins: number;
  freeBufferMins: number;
  expCount: number;
  conflictCount: number;
  tightLegCount: number;
  pace: PaceTier;
  paceLabel: string;
  paceColor: string;
  paceBg: string;
  dayAlerts: DayAlert[];
}

export interface StopAdvisory {
  severity: 'error' | 'warn' | 'tip';
  icon: string;
  message: string;
  fixMins?: number;
  fixLabel?: string;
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

export function formatCompactTime(mins: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(mins)));
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 ? `${h12} ${period}` : `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDurationCompact(mins: number): string {
  const rounded = Math.max(0, Math.round(mins));
  if (rounded < 60) return `${rounded}m`;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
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

export function defaultDurationForItem(
  item: Pick<GuideItem, 'title' | 'timingTip' | 'category'>
): number {
  const text = `${item.title} ${item.timingTip || ''}`;
  if (/kurama.*kibune/i.test(text)) return 150;
  if (/nintendo museum|ukai-tei|floril[eè]ge|udatsu/i.test(text)) return 120;
  if (/old tokaido/i.test(text)) return 100;
  if (/minoh park|tokyo national museum|edo-tokyo museum/i.test(text)) return 120;
  if (/teamlab/i.test(text)) return 105;
  if (/kintsugi|peace osaka|yushukan|showa-kan|lalique|open-air|kappabashi|2k540|yodobashi/i.test(text)) return 90;
  if (/institute for nature study|sengokuhara|fushimi inari|nijo castle/i.test(text)) return 75;
  return defaultDurationForCategory(item.category);
}

function toMins24(hRaw: string, mRaw: string | undefined, merRaw: string): number {
  let h = parseInt(hRaw, 10);
  const m = mRaw ? parseInt(mRaw, 10) : 0;
  const mer = merRaw.toUpperCase();
  if (mer === 'PM' && h < 12) h += 12;
  if (mer === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

export function parseOpenSchedule(openHours: string): OpenSchedule {
  if (/24\s*h|flexible/i.test(openHours)) {
    return { windows: [{ openMins: 0, closeMins: 1440 }], lastEntryMins: null };
  }
  const windows: OpenWindow[] = [];
  const rangeRegex =
    /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi;
  let match: RegExpExecArray | null;
  while ((match = rangeRegex.exec(openHours)) !== null) {
    const openMins = toMins24(match[1], match[2], match[3]);
    let closeMins = toMins24(match[4], match[5], match[6]);
    if (closeMins <= openMins) closeMins = 1440;
    windows.push({ openMins, closeMins });
  }
  windows.sort((a, b) => a.openMins - b.openMins);

  let lastEntryMins: number | null = null;
  const leMatch = openHours.match(/last\s+entry\s+(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (leMatch) {
    lastEntryMins = toMins24(leMatch[1], leMatch[2], leMatch[3]);
  }
  return { windows, lastEntryMins };
}

export function parseOpenWindow(openHours: string): OpenWindow | null {
  const sched = parseOpenSchedule(openHours);
  return sched.windows.length > 0 ? sched.windows[0] : null;
}

export function checkOpenWarning(stop: PlannedStop): string | null {
  const { windows, lastEntryMins } = parseOpenSchedule(stop.openHours);
  if (windows.length === 0) return null;
  if (stop.startMins < windows[0].openMins) {
    return `Opens around ${formatCompactTime(windows[0].openMins)} (${stop.openHours})`;
  }
  const inAny = windows.some((w) => stop.startMins >= w.openMins && stop.startMins < w.closeMins);
  if (!inAny) {
    const nextWin = windows.find((w) => w.openMins > stop.startMins);
    if (nextWin) {
      return `Closed between lunch & dinner — reopens ${formatCompactTime(nextWin.openMins)}`;
    }
    return `May be closed (${stop.openHours})`;
  }
  if (lastEntryMins !== null && stop.startMins > lastEntryMins) {
    return `Past last entry (${formatCompactTime(lastEntryMins)})`;
  }
  return null;
}

export function inferPreferredBucket(
  item: Pick<GuideItem, 'category' | 'openHours' | 'timingTip' | 'title'>
): 'morning' | 'midday' | 'evening' {
  const tipAndTitle = `${item.timingTip || ''} ${item.title}`;
  const tipAndHours = `${item.timingTip || ''} ${item.openHours}`;
  if (
    /early|morning only|before 2 pm|6:00 am|7:00 am|8:00 am|9–11 am|best early/i.test(item.timingTip || '') ||
    /early|morning only|before 2 pm/i.test(tipAndHours) ||
    /tsukiji|kizu|bamboo grove|nature study|sengokuhara|kurama|tokaido/i.test(item.title)
  ) {
    return 'morning';
  }
  if (
    /dusk|after 5|after 7|after 9|evening|night|5:00 pm–|5:30 pm–|6:00 pm–|7:00 pm–|8:00 pm–|sunset/i.test(tipAndHours) ||
    /vinyl|record bar|speakeasy|kabukicho|golden gai|pontocho|hozenji|dinner|midnight|highball|robata|jazz|mori art/i.test(tipAndTitle)
  ) {
    return 'evening';
  }
  return 'midday';
}

function roundUp15(mins: number): number {
  return Math.ceil(mins / 15) * 15;
}

function snapToOpenWindow(candidate: number, openHours: string): number {
  const { windows, lastEntryMins } = parseOpenSchedule(openHours);
  if (windows.length === 0) return candidate;
  for (const w of windows) {
    if (candidate < w.openMins) return roundUp15(w.openMins);
    const hardStop = lastEntryMins !== null && lastEntryMins >= w.openMins && lastEntryMins < w.closeMins ? lastEntryMins : w.closeMins;
    if (candidate < hardStop) return candidate;
  }
  return candidate;
}

export function buildPlannedStop(
  item: GuideItem,
  existing: PlannedStop[],
  lockedAnchors: Array<{ lat?: number; lng?: number; time: string; duration?: string }>,
  hotel?: { lat: number; lng: number }
): PlannedStop {
  const bucket = inferPreferredBucket(item);
  const { windows } = parseOpenSchedule(item.openHours);
  let startMins = bucket === 'morning' ? 540 : bucket === 'evening' ? 1110 : 690;
  if (bucket === 'evening' && /bar|vinyl|speakeasy|kabukicho|golden gai/i.test(item.title)) {
    startMins = 1200;
  }
  if (windows.length > 0 && startMins < windows[0].openMins && windows[0].openMins < 1380) {
    startMins = roundUp15(windows[0].openMins);
  }
  const durationMins = defaultDurationForItem(item);

  const busy: Array<{ start: number; end: number; lat?: number; lng?: number }> = [
    ...existing.map((s) => ({ start: s.startMins, end: s.startMins + s.durationMins, lat: s.lat, lng: s.lng })),
    ...lockedAnchors.map((a) => {
      const s = parseTimeLabelToMins(a.time);
      return { start: s, end: s + parseDurationToMins(a.duration), lat: a.lat, lng: a.lng };
    }),
  ].sort((a, b) => a.start - b.start);

  // If there's a preceding stop in the same day near/before startMins, account for transit time from it
  const prevBusy = [...busy].reverse().find((b) => b.end <= startMins + 15);
  if (prevBusy && prevBusy.lat !== undefined && prevBusy.lng !== undefined) {
    const travel = estimateTransitLeg({ lat: prevBusy.lat, lng: prevBusy.lng }, item).mins;
    if (prevBusy.end + travel + 5 > startMins) {
      startMins = roundUp15(prevBusy.end + travel + 5);
    }
  } else if (busy.length === 0 && hotel) {
    const travel = estimateTransitLeg(hotel, item).mins;
    if (510 + travel > startMins && bucket !== 'evening') {
      startMins = roundUp15(510 + travel);
    }
  }

  let safety = 0;
  while (safety < 28) {
    const hit = busy.find((b) => startMins < b.end + 10 && startMins + durationMins > b.start - 5);
    if (!hit) break;
    const travelFromHit =
      hit.lat !== undefined && hit.lng !== undefined
        ? estimateTransitLeg({ lat: hit.lat, lng: hit.lng }, item).mins
        : 15;
    startMins = roundUp15(hit.end + travelFromHit + 5);
    safety++;
  }
  startMins = snapToOpenWindow(startMins, item.openHours);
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

/**
 * Order-preserving transit-aware time re-flow.
 * Keeps the user's exact dragged/reordered sequence while shifting arrival times
 * so transportation legs, open windows, and locked anchors don't collide.
 */
export function reflowPlannedOrder(
  orderedStops: PlannedStop[],
  hotel: { lat: number; lng: number } | undefined,
  lockedAnchors: Array<{ lat: number; lng: number; time: string; duration?: string }>
): PlannedStop[] {
  if (orderedStops.length === 0) return [];

  const anchorWindows = lockedAnchors
    .map((a) => {
      const start = parseTimeLabelToMins(a.time);
      const end = start + parseDurationToMins(a.duration);
      return { start, end, lat: a.lat, lng: a.lng };
    })
    .sort((a, b) => a.start - b.start);

  const first = orderedStops[0];
  const firstBucket = inferPreferredBucket(first);
  let startFloor = firstBucket === 'morning' ? 510 : firstBucket === 'evening' ? 1050 : 540;
  if (firstBucket === 'evening' && /bar|vinyl|speakeasy|kabukicho|golden gai/i.test(first.title)) {
    startFloor = 1140;
  }

  const result: PlannedStop[] = [];
  let prevEnd = 0;
  let prevPos: { lat: number; lng: number } | undefined = hotel;

  for (let i = 0; i < orderedStops.length; i++) {
    const stop = orderedStops[i];
    const travel = prevPos ? estimateTransitLeg(prevPos, stop).mins : 0;
    let candidate = i === 0
      ? Math.max(startFloor, hotel ? 480 + travel : startFloor)
      : prevEnd + travel + 10;

    candidate = roundUp15(candidate);
    const snapped = snapToOpenWindow(candidate, stop.openHours);
    if (snapped >= candidate && snapped <= 1350) candidate = snapped;

    // Step over any locked anchor collisions using real transit from anchor -> stop
    for (const aw of anchorWindows) {
      const travelToAw = estimateTransitLeg(stop, { lat: aw.lat, lng: aw.lng }).mins;
      if (candidate < aw.end + 10 && candidate + stop.durationMins + travelToAw > aw.start - 5) {
        const afterTravel = estimateTransitLeg({ lat: aw.lat, lng: aw.lng }, stop).mins;
        candidate = roundUp15(aw.end + afterTravel + 10);
        const resnap = snapToOpenWindow(candidate, stop.openHours);
        if (resnap >= candidate && resnap <= 1350) candidate = resnap;
      }
    }

    // Guarantee strictly monotonic order matching user's exact dragged sequence
    if (i > 0 && candidate <= result[i - 1].startMins) {
      candidate = result[i - 1].startMins + Math.max(15, result[i - 1].durationMins);
    }

    const startMins = Math.min(1380, candidate);
    result.push({ ...stop, startMins });
    prevEnd = startMins + stop.durationMins;
    prevPos = { lat: stop.lat, lng: stop.lng };
  }

  return result;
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
    let candidate = Math.max(bucketFloor[bucket], prevEnd > 0 ? prevEnd + travel + 10 : 0);
    candidate = roundUp15(candidate);
    const snapped = snapToOpenWindow(candidate, stop.openHours);
    if (snapped >= candidate && snapped <= 1350) candidate = snapped;

    for (const aw of anchorWindows) {
      const travelToAw = estimateTransitLeg(stop, { lat: aw.lat, lng: aw.lng }).mins;
      if (candidate < aw.end + 10 && candidate + stop.durationMins + travelToAw > aw.start - 5) {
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

export function analyzeDaySchedule(
  lockedActs: Array<{ lat: number; lng: number; title: string; type: string; time: string; duration?: string; cuisineStyle?: string; desc?: string }>,
  plannedStops: PlannedStop[],
  hotel?: { lat: number; lng: number }
): DayScheduleAnalysis {
  const rawBlocks: TimelineBlock[] = [
    ...lockedActs.map((a, idx): TimelineBlock => {
      const glance = getGlanceLabel({ title: a.title, type: a.type, cuisineStyle: a.cuisineStyle });
      return {
        kind: 'locked',
        id: `locked_${idx}`,
        title: a.title,
        type: a.type,
        glanceLabel: glance.label,
        glanceIcon: glance.icon,
        cuisineStyle: a.cuisineStyle,
        desc: a.desc,
        startMins: parseTimeLabelToMins(a.time),
        durationMins: parseDurationToMins(a.duration),
        lat: a.lat,
        lng: a.lng,
      };
    }),
    ...plannedStops.map((s): TimelineBlock => {
      const glance = getGlanceLabel({ title: s.title, type: s.category, cuisineStyle: s.cuisineStyle });
      return {
        kind: 'planned',
        id: s.guideId,
        title: s.title,
        type: s.category,
        glanceLabel: glance.label,
        glanceIcon: glance.icon,
        cuisineStyle: s.cuisineStyle,
        neighborhood: s.neighborhood,
        price: s.price,
        startMins: s.startMins,
        durationMins: s.durationMins,
        lat: s.lat,
        lng: s.lng,
      };
    }),
  ].sort((a, b) => a.startMins - b.startMins);

  let transitMins = 0;
  let totalKm = 0;
  let conflictCount = 0;
  let tightLegCount = 0;

  const blocks: TimelineBlock[] = rawBlocks.map((b, i) => {
    if (i === 0) {
      if (hotel && haversineKm(hotel.lat, hotel.lng, b.lat, b.lng) > 0.08) {
        const leg = estimateTransitLeg(hotel, b);
        transitMins += leg.mins;
        totalKm += leg.km;
        return {
          ...b,
          transitFromPrev: leg,
          transitStartMins: Math.max(360, b.startMins - leg.mins),
          transitConflictMins: 0,
        };
      }
      return b;
    }
    const prev = rawBlocks[i - 1];
    const leg = estimateTransitLeg(prev, b);
    transitMins += leg.mins;
    totalKm += leg.km;
    const prevEnd = prev.startMins + prev.durationMins;
    const arrival = prevEnd + leg.mins;
    const conflictMins = Math.max(0, arrival - b.startMins);
    const buffer = b.startMins - arrival;
    if (conflictMins > 0) conflictCount++;
    else if (buffer < 10) tightLegCount++;
    return {
      ...b,
      transitFromPrev: leg,
      transitStartMins: prevEnd,
      transitConflictMins: conflictMins,
    };
  });

  let returnLeg: TransitLegEstimate | null = null;
  if (hotel && blocks.length > 0) {
    const last = blocks[blocks.length - 1];
    if (haversineKm(last.lat, last.lng, hotel.lat, hotel.lng) > 0.08) {
      returnLeg = estimateTransitLeg(last, hotel);
      transitMins += returnLeg.mins;
      totalKm += returnLeg.km;
    }
  }

  const expBlocks = blocks.filter((b) => b.type !== 'hotel' && b.type !== 'transit');
  const expCount = expBlocks.length;
  const activityMins = expBlocks.reduce((sum, b) => sum + b.durationMins, 0);
  const totalCommittedMins = activityMins + transitMins;

  const firstStart = blocks.length > 0 ? blocks[0].startMins : 0;
  const lastEnd = blocks.length > 0 ? blocks[blocks.length - 1].startMins + blocks[blocks.length - 1].durationMins : 0;
  const spanMins = blocks.length > 0 ? Math.max(activityMins, lastEnd - firstStart) : 0;
  const freeBufferMins = Math.max(0, spanMins - activityMins - Math.max(0, transitMins - (returnLeg?.mins || 0)));

  let pace: PaceTier = 'slow';
  if (totalCommittedMins >= 570 || expCount >= 6 || (conflictCount > 0 && totalCommittedMins >= 420)) {
    pace = 'overpacked';
  } else if (totalCommittedMins >= 435 || (expCount >= 4 && transitMins >= 75) || transitMins >= 120 || tightLegCount >= 2) {
    pace = 'busy';
  } else if (totalCommittedMins >= 255 || expCount >= 2) {
    pace = 'balanced';
  }

  const paceMeta: Record<PaceTier, { label: string; color: string; bg: string }> = {
    slow:       { label: '🌿 Slow & Easy', color: '#2f6f3e', bg: '#eaf6ec' },
    balanced:   { label: '◈ Balanced',    color: '#9a6700', bg: '#fff8e1' },
    busy:       { label: '🔥 Busy',        color: '#c2410c', bg: '#fff1e6' },
    overpacked: { label: '⚡ Overpacked',  color: '#b5281c', bg: '#ffecea' },
  };

  const dayAlerts: DayAlert[] = [];
  if (conflictCount > 0) {
    dayAlerts.push({
      severity: 'error',
      message: `${conflictCount} transit/time overlap${conflictCount > 1 ? 's' : ''} — tap Re-flow Times to space around travel.`,
      action: 'reflow',
    });
  }
  if (transitMins >= 95 && plannedStops.length >= 2) {
    dayAlerts.push({
      severity: 'warn',
      message: `${formatDurationCompact(transitMins)} total transit (${totalKm.toFixed(1)} km) — try Optimize Route to cut backtracking.`,
      action: 'optimize',
    });
  }
  if (pace === 'overpacked') {
    dayAlerts.push({
      severity: 'warn',
      message: `Full ${formatDurationCompact(totalCommittedMins)} committed (activities + transit) — consider saving 1–2 spots for an open day.`,
    });
  }

  return {
    blocks,
    returnLeg,
    activityMins,
    transitMins,
    totalKm,
    totalCommittedMins,
    spanMins,
    freeBufferMins,
    expCount,
    conflictCount,
    tightLegCount,
    pace,
    paceLabel: paceMeta[pace].label,
    paceColor: paceMeta[pace].color,
    paceBg: paceMeta[pace].bg,
    dayAlerts,
  };
}

export interface NeighborContext {
  title: string;
  startMins: number;
  endMins: number;
  lat: number;
  lng: number;
}

export function getStopAdvisories(
  stop: PlannedStop,
  prev?: NeighborContext | null,
  next?: NeighborContext | null
): StopAdvisory[] {
  const advisories: StopAdvisory[] = [];
  const t = stop.title;

  // 1. Open hours / split hours / last entry check
  const { windows, lastEntryMins } = parseOpenSchedule(stop.openHours);
  if (windows.length > 0) {
    if (stop.startMins < windows[0].openMins) {
      advisories.push({
        severity: 'error',
        icon: '🕒',
        message: `Opens around ${formatCompactTime(windows[0].openMins)} (${stop.openHours}).`,
        fixMins: roundUp15(windows[0].openMins),
        fixLabel: `→ ${formatCompactTime(roundUp15(windows[0].openMins))}`,
      });
    } else {
      const inAny = windows.some((w) => stop.startMins >= w.openMins && stop.startMins < w.closeMins);
      if (!inAny) {
        const nextWin = windows.find((w) => w.openMins > stop.startMins);
        if (nextWin) {
          advisories.push({
            severity: 'error',
            icon: '🕒',
            message: `Closed between lunch & dinner — reopens ${formatCompactTime(nextWin.openMins)}.`,
            fixMins: roundUp15(nextWin.openMins),
            fixLabel: `→ ${formatCompactTime(roundUp15(nextWin.openMins))}`,
          });
        } else {
          const fallback = roundUp15(windows[windows.length - 1].openMins);
          advisories.push({
            severity: 'error',
            icon: '🕒',
            message: `May be closed at this hour (${stop.openHours}).`,
            fixMins: fallback < stop.startMins ? fallback : undefined,
            fixLabel: fallback < stop.startMins ? `→ ${formatCompactTime(fallback)}` : undefined,
          });
        }
      } else if (lastEntryMins !== null && stop.startMins > lastEntryMins) {
        const fix = Math.max(windows[0].openMins, lastEntryMins - 30);
        advisories.push({
          severity: 'error',
          icon: '🕒',
          message: `Past last entry (${formatCompactTime(lastEntryMins)}) — move earlier.`,
          fixMins: roundUp15(fix),
          fixLabel: `→ ${formatCompactTime(roundUp15(fix))}`,
        });
      }
    }
  }

  // 2. Transit collision from previous stop & into next stop
  if (prev) {
    const leg = estimateTransitLeg(prev, stop);
    const earliestArrival = prev.endMins + leg.mins;
    if (earliestArrival > stop.startMins) {
      const lateBy = earliestArrival - stop.startMins;
      const fixMins = Math.min(1380, roundUp15(earliestArrival + 5));
      advisories.push({
        severity: 'error',
        icon: '🚇',
        message: `Transit crunch: leaving "${prev.title.split(/[—(]/)[0].trim()}" takes ~${leg.mins}m — arrives ${lateBy}m late (${formatCompactTime(earliestArrival)}).`,
        fixMins,
        fixLabel: `→ Fit Transit (${formatCompactTime(fixMins)})`,
      });
    } else if (leg.mins >= 45) {
      advisories.push({
        severity: 'tip',
        icon: '🚇',
        message: `Long transit leg (~${leg.mins}m / ${leg.km.toFixed(1)} km) from previous stop — consider grouping nearby spots together.`,
      });
    }
  }
  if (next) {
    const leg = estimateTransitLeg(stop, next);
    const arrivalAtNext = stop.startMins + stop.durationMins + leg.mins;
    if (arrivalAtNext > next.startMins) {
      const overBy = arrivalAtNext - next.startMins;
      advisories.push({
        severity: 'error',
        icon: '⏱️',
        message: `Runs ${overBy}m into "${next.title.split(/[—(]/)[0].trim()}" once ~${leg.mins}m transit is included.`,
      });
    }
  }

  // 3. Smart Japan crowd & best-time-of-day advisories
  if (/fushimi inari/i.test(t)) {
    if (stop.startMins >= 630 && stop.startMins <= 930) {
      advisories.push({
        severity: 'warn',
        icon: '👥',
        message: 'Peak tour-bus crowds midday — recommend dawn (before 8:30 AM) or dusk (~5:00 PM) when lanterns light up.',
        fixMins: 1020,
        fixLabel: '→ 5:00 PM',
      });
    }
  } else if (/meiji jingu/i.test(t)) {
    if (stop.startMins >= 660) {
      advisories.push({
        severity: 'warn',
        icon: '🐦',
        message: 'Busiest in the afternoon — recommend early morning (before 9:30 AM) for peaceful cedars & peak songbird activity!',
        fixMins: 510,
        fixLabel: '→ 8:30 AM',
      });
    }
  } else if (/arashiyama|kinkaku-ji|ginkaku-ji|ryoan-ji|higashiyama|shinjuku gyoen|nara park|todai-ji|kasuga taisha|senso-ji/i.test(t)) {
    if (stop.startMins >= 660) {
      advisories.push({
        severity: 'warn',
        icon: '👥',
        message: 'Gardens & temples are busiest in the afternoon — recommend going in the morning (8–10 AM) for calm & soft light.',
        fixMins: 510,
        fixLabel: '→ 8:30 AM',
      });
    }
  } else if (
    stop.category === 'gardens' &&
    !/gion|pontocho|hozenji|namba parks|nakameguro|shirakawa|kurama|tokaido|minoh|nature study|sengokuhara|owakudani/i.test(t) &&
    stop.startMins >= 750
  ) {
    advisories.push({
      severity: 'warn',
      icon: '🌿',
      message: 'Gardens are busiest in the afternoon — recommend visiting in the morning (before 11 AM).',
      fixMins: 570,
      fixLabel: '→ 9:30 AM',
    });
  }

  // 4. Birding spots
  if (/institute for nature study|sengokuhara/i.test(t) && stop.startMins >= 690) {
    advisories.push({
      severity: 'warn',
      icon: '🐦',
      message: 'Birding is best in the morning (9–11 AM) — songbirds go much quieter in midday heat.',
      fixMins: 540,
      fixLabel: '→ 9:00 AM',
    });
  }

  // 5. Mountain hikes
  if (/kurama|tokaido|minoh/i.test(t) && stop.startMins >= 810) {
    advisories.push({
      severity: 'warn',
      icon: '🥾',
      message: "Mountain hike — recommend starting in the morning so you aren't rushed before dusk or closing.",
      fixMins: 570,
      fixLabel: '→ 9:30 AM',
    });
  }

  // 6. Markets (morning wholesale vs midday food arcades)
  if (/tsukiji|kizu/i.test(t) && stop.startMins >= 660) {
    advisories.push({
      severity: 'warn',
      icon: '🐟',
      message: 'Morning market — top stalls sell out early; recommend going before 10:00 AM.',
      fixMins: 510,
      fixLabel: '→ 8:30 AM',
    });
  } else if (/kuromon|nishiki/i.test(t) && stop.startMins >= 870) {
    advisories.push({
      severity: 'warn',
      icon: '🥢',
      message: 'Market stalls wind down by 4:00 PM — best for late morning or lunch (11 AM–1:30 PM).',
      fixMins: 690,
      fixLabel: '→ 11:30 AM',
    });
  }

  // 7. Owakudani / Mt. Fuji clouds
  if (/owakudani/i.test(t) && stop.startMins >= 750) {
    advisories.push({
      severity: 'warn',
      icon: '🗻',
      message: 'Mt. Fuji clouds over most afternoons — recommend going in the morning for clearest views.',
      fixMins: 570,
      fixLabel: '→ 9:30 AM',
    });
  }

  // 8. Museum special timing
  if (/lalique/i.test(t) && stop.startMins >= 780) {
    advisories.push({
      severity: 'warn',
      icon: '🚂',
      message: "Orient Express 'Le Train' tea slots sell out early — go in the morning and sign up at Café LYS upon arrival.",
      fixMins: 570,
      fixLabel: '→ 9:30 AM',
    });
  }
  if (/mori art|tokyo city view|shibuya sky/i.test(t) && stop.startMins < 930) {
    advisories.push({
      severity: 'tip',
      icon: '🌇',
      message: 'Best timed near sunset (~5:30 PM) for daylight, sunset & night skyline in one visit.',
      fixMins: 1050,
      fixLabel: '→ 5:30 PM',
    });
  }

  // 8b. Hakone Shrine water torii morning line tip
  if (/hakone shrine/i.test(t) && stop.startMins >= 630) {
    advisories.push({
      severity: 'warn',
      icon: '⛩️',
      message: 'The lakeside Peace Torii photo line builds heavily mid-morning — recommend visiting before 9:30 AM!',
      fixMins: 540,
      fixLabel: '→ 9:00 AM',
    });
  }

  // 9. Nightlife / lantern alleys / vinyl bars / formal cocktail bars
  if (
    /golden gai|omoide|kabukicho|pontocho|hozenji|gion & shirakawa|vinyl|record bar|speakeasy|jazz|bar high five|robata|new york bar|star bar|bar k\b|old imperial|karaoke/i.test(t) &&
    !/day|museum|uokeya|endo|hario/i.test(t) &&
    stop.startMins < 990
  ) {
    advisories.push({
      severity: 'tip',
      icon: '🏮',
      message: "Evening/nightlife spot — lanterns & bars don't come alive until after 5:30–7:00 PM.",
      fixMins: 1140,
      fixLabel: '→ 7:00 PM',
    });
  }

  // 10. General museum late-entry nudge
  if (
    stop.category === 'museums' &&
    !/mori art|teamlab/i.test(t) &&
    stop.startMins >= 930 &&
    !advisories.some((a) => a.severity === 'error')
  ) {
    advisories.push({
      severity: 'tip',
      icon: '🏛️',
      message: 'Most Japanese museums enforce strict last entry 30–60 min before closing — allow 90+ min earlier.',
    });
  }

  return advisories;
}

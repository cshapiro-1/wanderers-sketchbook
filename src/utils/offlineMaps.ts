export const MAP_TILE_CACHE = 'japan-map-tiles-v1';

const TILE_BASE =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile';

export interface TileBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
  minZoom: number;
  maxZoom: number;
}

export interface OfflineMapRegion {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  approxMB: string;
  boxes: TileBox[];
}

export const OFFLINE_MAP_REGIONS: OfflineMapRegion[] = [
  {
    id: 'overview',
    label: 'All-Japan Overview',
    subtitle: 'Honshu route corridor (z6–z8)',
    icon: '🇯🇵',
    approxMB: '~1 MB',
    boxes: [
      { minLat: 33.4, maxLat: 37.2, minLng: 133.5, maxLng: 141.5, minZoom: 6, maxZoom: 8 },
    ],
  },
  {
    id: 'osaka',
    label: 'Osaka & Kobe',
    subtitle: 'Days 1–4 · Umeda, Namba, Castle & Kobe (z11–z14)',
    icon: '🏯',
    approxMB: '~3 MB',
    boxes: [
      { minLat: 34.62, maxLat: 34.86, minLng: 135.15, maxLng: 135.56, minZoom: 11, maxZoom: 13 },
      { minLat: 34.65, maxLat: 34.72, minLng: 135.48, maxLng: 135.54, minZoom: 14, maxZoom: 14 },
    ],
  },
  {
    id: 'kyoto',
    label: 'Kyoto & Nara',
    subtitle: 'Days 5–8 · Central Kyoto, Higashiyama, Arashiyama & Nara (z11–z14)',
    icon: '⛩️',
    approxMB: '~4 MB',
    boxes: [
      { minLat: 34.66, maxLat: 35.13, minLng: 135.66, maxLng: 135.86, minZoom: 11, maxZoom: 13 },
      { minLat: 34.96, maxLat: 35.04, minLng: 135.67, maxLng: 135.80, minZoom: 14, maxZoom: 14 },
    ],
  },
  {
    id: 'hakone',
    label: 'Hakone Mountains',
    subtitle: 'Days 9–10 · Gora, Owakudani, Sengokuhara & Lake Ashi (z12–z14)',
    icon: '♨️',
    approxMB: '~2 MB',
    boxes: [
      { minLat: 35.19, maxLat: 35.28, minLng: 138.99, maxLng: 139.16, minZoom: 12, maxZoom: 14 },
    ],
  },
  {
    id: 'tokyo',
    label: 'Tokyo Metro',
    subtitle: 'Days 11–19 · Ginza, Shinjuku, Asakusa, Shibuya, Roppongi & Ueno (z11–z14)',
    icon: '🗼',
    approxMB: '~4 MB',
    boxes: [
      { minLat: 35.63, maxLat: 35.73, minLng: 139.56, maxLng: 139.84, minZoom: 11, maxZoom: 13 },
      { minLat: 35.64, maxLat: 35.72, minLng: 139.66, maxLng: 139.81, minZoom: 14, maxZoom: 14 },
    ],
  },
];

function latLngToTile(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const n = Math.pow(2, zoom);
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  return { x, y };
}

export function getRegionTileUrls(region: OfflineMapRegion): string[] {
  const urlSet = new Set<string>();
  for (const box of region.boxes) {
    for (let z = box.minZoom; z <= box.maxZoom; z++) {
      const topLeft = latLngToTile(box.maxLat, box.minLng, z);
      const bottomRight = latLngToTile(box.minLat, box.maxLng, z);
      for (let x = topLeft.x; x <= bottomRight.x; x++) {
        for (let y = topLeft.y; y <= bottomRight.y; y++) {
          urlSet.add(`${TILE_BASE}/${z}/${y}/${x}`);
        }
      }
    }
  }
  return Array.from(urlSet);
}

export interface OfflineRegionStat {
  id: string;
  cached: number;
  total: number;
}

export interface OfflineMapStats {
  regions: Record<string, OfflineRegionStat>;
  totalCached: number;
  totalTiles: number;
  storageUsedMB: number | null;
  storageQuotaMB: number | null;
  persisted: boolean | null;
}

export async function getOfflineMapStats(): Promise<OfflineMapStats> {
  const regions: Record<string, OfflineRegionStat> = {};
  const allUrls = new Set<string>();
  const regionUrlsMap: Record<string, string[]> = {};

  for (const r of OFFLINE_MAP_REGIONS) {
    const urls = getRegionTileUrls(r);
    regionUrlsMap[r.id] = urls;
    urls.forEach((u) => allUrls.add(u));
  }

  let cachedSet = new Set<string>();
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(MAP_TILE_CACHE);
      const keys = await cache.keys();
      cachedSet = new Set(keys.map((k) => k.url));
    } catch {}
  }

  for (const r of OFFLINE_MAP_REGIONS) {
    const urls = regionUrlsMap[r.id];
    let cached = 0;
    for (const u of urls) {
      if (cachedSet.has(u)) cached++;
    }
    regions[r.id] = { id: r.id, cached, total: urls.length };
  }

  let totalCached = 0;
  for (const u of allUrls) {
    if (cachedSet.has(u)) totalCached++;
  }

  let storageUsedMB: number | null = null;
  let storageQuotaMB: number | null = null;
  let persisted: boolean | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') storageUsedMB = est.usage / (1024 * 1024);
      if (typeof est.quota === 'number') storageQuotaMB = est.quota / (1024 * 1024);
    } catch {}
    try {
      if (typeof navigator.storage.persisted === 'function') {
        persisted = await navigator.storage.persisted();
      }
    } catch {}
  }

  return {
    regions,
    totalCached,
    totalTiles: allUrls.size,
    storageUsedMB,
    storageQuotaMB,
    persisted,
  };
}

export interface DownloadProgress {
  done: number;
  total: number;
  failed: number;
  currentRegion: string;
}

export async function downloadOfflineMaps(
  regionIds: string[],
  onProgress: (p: DownloadProgress) => void,
  signal?: AbortSignal
): Promise<DownloadProgress> {
  if (typeof caches === 'undefined') {
    return { done: 0, total: 0, failed: 0, currentRegion: '' };
  }

  // Ask browser for persistent storage so iOS/Android won't evict map tiles before the trip
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      await navigator.storage.persist();
    }
  } catch {}

  const cache = await caches.open(MAP_TILE_CACHE);
  const existingKeys = new Set((await cache.keys()).map((k) => k.url));

  const targetRegions = OFFLINE_MAP_REGIONS.filter((r) => regionIds.includes(r.id));
  const queue: Array<{ url: string; regionLabel: string }> = [];
  const seen = new Set<string>();

  for (const r of targetRegions) {
    for (const url of getRegionTileUrls(r)) {
      if (seen.has(url)) continue;
      seen.add(url);
      queue.push({ url, regionLabel: r.label });
    }
  }

  const total = queue.length;
  let done = 0;
  let failed = 0;
  let currentRegion = targetRegions[0]?.label || '';

  const toFetch: Array<{ url: string; regionLabel: string }> = [];
  for (const item of queue) {
    if (existingKeys.has(item.url)) {
      done++;
    } else {
      toFetch.push(item);
    }
  }
  onProgress({ done, total, failed, currentRegion });

  const CONCURRENCY = 6;
  let idx = 0;

  const worker = async () => {
    while (idx < toFetch.length) {
      if (signal?.aborted) break;
      const item = toFetch[idx++];
      currentRegion = item.regionLabel;
      try {
        const res = await fetch(item.url, { mode: 'cors', signal });
        if (res.ok) {
          await cache.put(item.url, res.clone());
        } else {
          failed++;
        }
      } catch {
        if (!signal?.aborted) failed++;
      }
      done++;
      if (done % 4 === 0 || done === total) {
        onProgress({ done, total, failed, currentRegion });
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, toFetch.length || 1) }, () => worker()));
  onProgress({ done, total, failed, currentRegion });
  return { done, total, failed, currentRegion };
}

export async function clearOfflineMaps(): Promise<void> {
  if (typeof caches === 'undefined') return;
  await caches.delete(MAP_TILE_CACHE);
}

import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaState {
  isOnline: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  canInstall: boolean;
  swActive: boolean;
  offlineReady: boolean;
  needRefresh: boolean;
}

const detectStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
};

const detectIOS = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
};

let state: PwaState = {
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isStandalone: detectStandalone(),
  isIOS: detectIOS(),
  canInstall: false,
  swActive: false,
  offlineReady: false,
  needRefresh: false,
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let initialized = false;
const listeners = new Set<(s: PwaState) => void>();

function emit(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}

export function initPwa(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('online', () => emit({ isOnline: true }));
  window.addEventListener('offline', () => emit({ isOnline: false }));

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    emit({ canInstall: true });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    emit({ canInstall: false, isStandalone: true });
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = (e: MediaQueryListEvent) => emit({ isStandalone: e.matches });
    mq.addEventListener?.('change', onChange);
  }

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    updateSWFn = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        emit({ swActive: Boolean(registration) });
      },
      onOfflineReady() {
        emit({ offlineReady: true, swActive: true });
      },
      onNeedRefresh() {
        emit({ needRefresh: true, swActive: true });
      },
    });
    navigator.serviceWorker.ready
      .then((reg) => {
        if (reg) emit({ swActive: true, offlineReady: true });
      })
      .catch(() => {});
  }
}

export async function triggerInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  await deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  emit({ canInstall: false, ...(choice.outcome === 'accepted' ? { isStandalone: true } : {}) });
  return choice.outcome;
}

export function applyUpdate(): void {
  if (updateSWFn) {
    updateSWFn(true).catch(() => window.location.reload());
  } else {
    window.location.reload();
  }
}

export function dismissUpdate(): void {
  emit({ needRefresh: false });
}

export function usePwaState(): PwaState {
  const [snap, setSnap] = useState<PwaState>(state);
  useEffect(() => {
    listeners.add(setSnap);
    setSnap(state);
    return () => {
      listeners.delete(setSnap);
    };
  }, []);
  return snap;
}

import { getLocalDateString } from './timeFormat.js';

const DEFAULT_BRIDGE_URL = 'http://127.0.0.1:4780/api/bridge/progress';
const backoffMs = 60000;
let bridgeTimer = null;
let pendingPayload = null;
let lastContext = { routePath: '/', label: 'Tập gần nhất' };
let backoffUntil = 0;

export function resetHubBridgeState() {
  if (bridgeTimer) clearTimeout(bridgeTimer);
  bridgeTimer = null;
  pendingPayload = null;
  lastContext = { routePath: '/', label: 'Tập gần nhất' };
  backoffUntil = 0;
}

export function resolveBridgeUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const custom = window.localStorage.getItem('dmh_bridge_url')?.trim();
    if (custom) {
      try {
        const parsed = new URL(custom);
        const allowedProtocol = parsed.protocol === 'http:' || parsed.protocol === 'https:';
        const allowedHost =
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname === '[::1]' ||
          parsed.origin === window.location.origin;
        if (allowedProtocol && allowedHost) return parsed.toString();
      } catch {
        // invalid custom URL falls through
      }
      return null;
    }
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return DEFAULT_BRIDGE_URL;
    }
  } catch {
    return null;
  }
  return null;
}

export function reportShadowingProgress(payload = {}, options = {}) {
  const endpoint = resolveBridgeUrl();
  if (!endpoint) return;
  if (Date.now() < backoffUntil) return;

  const next = { ...(pendingPayload || {}) };
  if (typeof payload.routePath === 'string' && payload.routePath.trim()) {
    lastContext.routePath = payload.routePath.trim();
    next.routePath = lastContext.routePath;
  }
  if (typeof payload.label === 'string' && payload.label.trim()) {
    lastContext.label = payload.label.trim();
    next.label = lastContext.label;
  }
  if (payload.completedToday === true) {
    next.completedToday = true;
  } else if (payload.completedToday === false && pendingPayload?.completedToday !== true) {
    next.completedToday = false;
  }
  if (payload.minutesToday !== undefined) {
    next.minutesToday = Number(payload.minutesToday) || 0;
  }
  if (payload.streak !== undefined) {
    next.streak = Number(payload.streak) || 0;
  }

  pendingPayload = next;
  if (bridgeTimer) clearTimeout(bridgeTimer);

  const delayMs = typeof options.delayMs === 'number' ? options.delayMs : 1500;

  bridgeTimer = setTimeout(() => {
    const merged = pendingPayload || {};
    pendingPayload = null;
    bridgeTimer = null;
    try {
      const body = {
        appId: 'german_shadowing',
        routePath: merged.routePath || lastContext.routePath,
        label: merged.label || lastContext.label,
        completedToday: Boolean(merged.completedToday),
        minutesToday: Number(merged.minutesToday) || 0,
        streak: Number(merged.streak) || 0,
      };
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 2500) : null;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller?.signal,
      })
        .then((res) => {
          if (!res || !res.ok) {
            backoffUntil = Date.now() + backoffMs;
          } else {
            backoffUntil = 0;
          }
        })
        .catch(() => {
          backoffUntil = Date.now() + backoffMs;
        })
        .finally(() => {
          if (timeoutId) clearTimeout(timeoutId);
        });
    } catch {
      backoffUntil = Date.now() + backoffMs;
    }
  }, delayMs);
}

export function reportShadowingGamification(data) {
  try {
    const lastDate =
      typeof data?.dailyGoal?.lastDate === 'string'
        ? data.dailyGoal.lastDate
        : typeof data?.dailyGoal?.date === 'string'
          ? data.dailyGoal.date
          : null;
    const count = Number(data?.dailyGoal?.completedToday ?? data?.dailyGoal?.completed ?? 0);
    const completedToday = Boolean(lastDate === getLocalDateString() && count >= 1);
    reportShadowingProgress({ completedToday, streak: data?.streak?.currentStreak || 0 });
  } catch {
    // fail-silent
  }
}

export function readDeepLinkParams() {
  if (typeof window === 'undefined') return { videoId: null, mode: null };
  const params = new URLSearchParams(window.location.search);
  const rawVideoId = params.get('videoId')?.trim() || '';
  const mode = params.get('mode');
  return {
    videoId: /^[a-zA-Z0-9_-]{11}$/.test(rawVideoId) ? rawVideoId : null,
    mode: mode === 'shadowing' || mode === 'dictation' ? mode : null,
  };
}

export function syncActiveVideoToHub(currentVideo, studyMode, completedCount, streak) {
  if (!currentVideo?.videoId) return;
  const params = new URLSearchParams({ videoId: currentVideo.videoId, mode: studyMode || 'dictation' });
  const total = currentVideo.sentences?.length || 0;
  reportShadowingProgress({
    routePath: `/?${params.toString()}`,
    label: currentVideo.title || 'Tập đang học',
    completedToday: total > 0 && completedCount >= total ? true : undefined,
    streak: streak || 0,
  });
}

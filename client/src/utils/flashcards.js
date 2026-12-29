/**
 * Spaced-repetition flashcards engine.
 * Stores per-user, per word+language scheduling state in localStorage.
 */
import {track} from './insights.js';
import { getUserStorageKey } from './userStorage.js';

export const FLASHCARDS_STORAGE_BASE = 'flashcards';
export const RATINGS = ['again', 'hard', 'good', 'easy'];
export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const MAX_EASE = 4.0;

function toFinite(value, fallback) {
  const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof num === 'number' && Number.isFinite(num) ? num : fallback;
}

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch {
    // Storage access can throw in private mode or sandboxed iframes.
  }
  return null;
}

function normalizeLanguage(language) {
  return typeof language === 'string' && language.trim() ? language.trim().toLowerCase() : 'en';
}

export function getCardKey(item) {
  if (!item || typeof item !== 'object') return '';
  const word = typeof item.word === 'string' ? item.word.trim().toLowerCase() : '';
  if (!word) return '';
  return `${normalizeLanguage(item.language)}:${word}`;
}

export function createCardState(now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  return {
    intervalMs: 0,
    ease: DEFAULT_EASE,
    repetitions: 0,
    lapses: 0,
    dueAt: stamp,
    lastReviewedAt: null,
  };
}

/** Tolerate malformed or legacy persisted states. */
export function normalizeCardState(raw, now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createCardState(stamp);
  const legacyDays = toFinite(raw.interval, 0);
  const intervalMs = Math.max(0, toFinite(raw.intervalMs, legacyDays > 0 ? legacyDays * DAY_MS : 0));
  const ease = Math.min(MAX_EASE, Math.max(MIN_EASE, toFinite(raw.ease ?? raw.easeFactor, DEFAULT_EASE)));
  const repetitions = Math.max(0, Math.floor(toFinite(raw.repetitions ?? raw.reps, 0)));
  const lapses = Math.max(0, Math.floor(toFinite(raw.lapses, 0)));
  const dueCandidate = toFinite(raw.dueAt ?? raw.due, NaN);
  const dueAt = Number.isFinite(dueCandidate) ? dueCandidate : stamp;
  const lastCandidate = toFinite(raw.lastReviewedAt, NaN);
  return {
    intervalMs: Math.round(intervalMs),
    ease: Math.round(ease * 1000) / 1000,
    repetitions,
    lapses,
    dueAt,
    lastReviewedAt: Number.isFinite(lastCandidate) ? lastCandidate : null,
  };
}

export function loadFlashcardState(username) {
  if (!username) return {};
  const storage = getStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(getUserStorageKey(username, FLASHCARDS_STORAGE_BASE));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const source = parsed.cards && typeof parsed.cards === 'object' && !Array.isArray(parsed.cards)
      ? parsed.cards
      : parsed;
    const clean = {};
    for (const [key, value] of Object.entries(source)) {
      if (!key || !value || typeof value !== 'object') continue;
      clean[key] = normalizeCardState(value);
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveFlashcardState(username, state) {
  if (!username) return false;
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(getUserStorageKey(username, FLASHCARDS_STORAGE_BASE), JSON.stringify(state || {}));
    return true;
  } catch {
    return false;
  }
}

export function getCardState(username, item, now = Date.now()) {
  const key = getCardKey(item);
  if (!key) return createCardState(now);
  const state = loadFlashcardState(username);
  return state[key] ? normalizeCardState(state[key], now) : createCardState(now);
}

function computeIntervals(state) {
  const base = state.intervalMs > 0 ? state.intervalMs : 0;
  const ease = state.ease;
  const again = 10 * MINUTE_MS;
  if (base <= 0 || state.repetitions === 0) {
    return {
      again,
      hard: 30 * MINUTE_MS,
      good: DAY_MS,
      easy: 4 * DAY_MS,
    };
  }
  const hard = Math.max(base * 1.2, base + 30 * MINUTE_MS);
  const good = Math.max(base * ease, hard + 30 * MINUTE_MS);
  const easy = Math.max(good * 1.3, base * ease * 1.3 + HOUR_MS);
  return { again, hard, good, easy };
}

/** Next review intervals (milliseconds from now) for each rating. */
export function getNextIntervals(state, now = Date.now()) {
  return computeIntervals(normalizeCardState(state, now));
}

export function scheduleCard(state, rating, now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  const current = normalizeCardState(state, stamp);
  const key = RATINGS.includes(rating) ? rating : 'good';
  const intervals = computeIntervals(current);
  const delay = intervals[key];
  let { ease, repetitions, lapses } = current;

  if (key === 'again') {
    ease = Math.max(MIN_EASE, ease - 0.2);
    repetitions = 0;
    lapses += 1;
  } else if (key === 'hard') {
    ease = Math.max(MIN_EASE, ease - 0.15);
    repetitions = Math.max(1, repetitions);
  } else if (key === 'good') {
    repetitions += 1;
  } else {
    ease = Math.min(MAX_EASE, ease + 0.15);
    repetitions += 1;
  }

  return {
    intervalMs: Math.round(delay),
    ease: Math.round(ease * 1000) / 1000,
    repetitions,
    lapses,
    dueAt: stamp + Math.round(delay),
    lastReviewedAt: stamp,
  };
}

function sanitizeCards(savedWords) {
  if (!Array.isArray(savedWords)) return [];
  return savedWords.filter((item) => getCardKey(item));
}

export function getDueCards(username, savedWords, now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  const cards = sanitizeCards(savedWords);
  const state = loadFlashcardState(username);
  return cards.filter((item) => {
    const saved = state[getCardKey(item)];
    if (!saved) return true;
    const normalized = normalizeCardState(saved, stamp);
    return normalized.dueAt <= stamp;
  });
}

/** Earliest future due timestamp among cards that are not due yet, or null. */
export function getNextDueTime(username, savedWords, now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  const cards = sanitizeCards(savedWords);
  const state = loadFlashcardState(username);
  let next = null;
  for (const item of cards) {
    const saved = state[getCardKey(item)];
    if (!saved) continue;
    const dueAt = normalizeCardState(saved, stamp).dueAt;
    if (dueAt > stamp && (next === null || dueAt < next)) next = dueAt;
  }
  return next;
}

export function reviewCard(username, item, rating, now = Date.now()) {
  const stamp = toFinite(now, Date.now());
  const key = getCardKey(item);
  if (!key) return createCardState(stamp);
  const all = loadFlashcardState(username);
  const existing = all[key] ? normalizeCardState(all[key], stamp) : createCardState(stamp);
  const next = scheduleCard(existing, rating, stamp);
  if (username) {
    if(item.language==='de' && existing.lastReviewedAt && stamp>existing.lastReviewedAt) {
      track(username,{time:stamp,card:key,gap:Math.round((stamp-existing.lastReviewedAt)/DAY_MS),remembered:rating!=='again'});
    }
    all[key] = next;
    saveFlashcardState(username, all);
  }
  return next;
}

export function formatInterval(ms) {
  const value = Math.max(0, toFinite(ms, 0));
  if (value < MINUTE_MS) return 'bây giờ';
  if (value < HOUR_MS) return `${Math.max(1, Math.round(value / MINUTE_MS))} phút`;
  if (value < DAY_MS) return `${Math.max(1, Math.round(value / HOUR_MS))} giờ`;
  const days = Math.round(value / DAY_MS);
  if (days < 30) return `${days} ngày`;
  if (days < 365) return `${Math.round(days / 30)} tháng`;
  return `${Math.max(1, Math.round(days / 365))} năm`;
}

export function resetFlashcardState(username) {
  return saveFlashcardState(username, {});
}

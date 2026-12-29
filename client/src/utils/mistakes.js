import { compareSentence } from './textDiff.js';
import { getUserStorageKey } from './userStorage.js';

const STORAGE_BASE = 'mistakes_v1';
const MAX_ENTRIES = 150;
const MAX_TEXT = 600;

function hasStorage() {
  try {
    return typeof localStorage !== 'undefined';
  } catch (e) {
    return false;
  }
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, MAX_TEXT) : '';
}

function toPosition(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function storageKey(username) {
  return getUserStorageKey(username || 'guest', STORAGE_BASE);
}

function entryId({ videoId, language, position, expected }) {
  return `${videoId || 'speaking'}|${language}|${position}|${cleanText(expected).toLowerCase()}`;
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const expected = cleanText(raw.expected);
  if (!expected) return null;
  const position = toPosition(raw.position);
  const videoId = raw.videoId == null || raw.videoId === '' ? null : String(raw.videoId);
  const language = typeof raw.language === 'string' && raw.language ? raw.language : 'de';
  const id = raw.id ? String(raw.id) : entryId({ videoId, language, position, expected });
  return {
    id,
    videoId,
    language,
    title: cleanText(raw.title),
    position,
    expected,
    answer: cleanText(raw.answer),
    score: Math.max(0, Math.min(100, Math.round(Number(raw.score) || 0))),
    wrongCount: Math.max(1, Math.floor(Number(raw.wrongCount) || 1)),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
    resolved: Boolean(raw.resolved)
  };
}

function readAll(username) {
  if (!hasStorage()) return [];
  try {
    const raw = localStorage.getItem(storageKey(username));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeEntry).filter(Boolean);
  } catch (e) {
    return [];
  }
}

function writeAll(username, entries) {
  if (!hasStorage()) return;
  try {
    const sorted = [...entries].sort((a, b) => {
      if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
      return String(b.updatedAt).localeCompare(String(a.updatedAt));
    });
    const bounded = sorted.slice(0, MAX_ENTRIES);
    if (bounded.length === 0) {
      localStorage.removeItem(storageKey(username));
    } else {
      localStorage.setItem(storageKey(username), JSON.stringify(bounded));
    }
  } catch (e) {
    // Ignore quota or serialization failures so practice is never blocked.
  }
}

/**
 * Grade a typed answer against the expected lesson sentence.
 * Returns { score, isCorrect, result } where result is compareSentence output.
 */
export function gradeMistake(expected, answer, options = {}) {
  const exp = cleanText(expected);
  const ans = cleanText(answer);
  const result = compareSentence(ans, exp, options);
  const score = Math.max(0, Math.min(100, Math.round(Number(result?.score) || 0)));
  const isCorrect = exp ? Boolean(result?.isPerfect) || score >= 100 : ans === '';
  return { score, isCorrect, result };
}

/**
 * Unresolved mistakes for a user, most recently updated first.
 */
export function getMistakes(username) {
  return readAll(username)
    .filter((entry) => !entry.resolved)
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

/**
 * Record one submitted attempt. Repeated errors for the same lesson sentence
 * are grouped and counted; a correct later attempt resolves the entry.
 */
export function recordAttempt(username, attempt = {}) {
  const expected = cleanText(attempt.expected);
  if (!expected) return { entry: null, resolved: false, isCorrect: false, score: 0 };

  const answer = cleanText(attempt.answer);
  const videoId = attempt.videoId == null || attempt.videoId === '' ? null : String(attempt.videoId);
  const language = typeof attempt.language === 'string' && attempt.language ? attempt.language : 'de';
  const position = toPosition(attempt.position);
  const title = cleanText(attempt.title);
  const id = entryId({ videoId, language, position, expected });
  const graded = gradeMistake(expected, answer);
  const givenScore = Number(attempt.score);
  const score = Number.isFinite(givenScore) ? Math.max(0, Math.min(100, Math.round(givenScore))) : graded.score;
  const isCorrect = score >= 100;
  const now = new Date().toISOString();

  const entries = readAll(username);
  const matches = entries.filter((entry) => entry.id === id);

  if (isCorrect) {
    if (matches.length === 0) return { entry: null, resolved: true, isCorrect: true, score: 100 };
    const updated = entries.map((entry) =>
      entry.id === id ? { ...entry, resolved: true, updatedAt: now } : entry
    );
    writeAll(username, updated);
    return { entry: null, resolved: true, isCorrect: true, score: 100 };
  }

  const existing = matches.find((entry) => !entry.resolved) || matches[0];
  let saved;
  let next;
  if (existing) {
    saved = {
      ...existing,
      videoId,
      language,
      title: title || existing.title,
      position,
      expected,
      answer,
      score,
      wrongCount: (existing.wrongCount || 1) + 1,
      updatedAt: now,
      resolved: false
    };
    next = entries.map((entry) => (entry === existing || entry.id === id ? saved : entry));
  } else {
    saved = {
      id,
      videoId,
      language,
      title,
      position,
      expected,
      answer,
      score,
      wrongCount: 1,
      createdAt: now,
      updatedAt: now,
      resolved: false
    };
    next = [saved, ...entries];
  }
  writeAll(username, next);
  return { entry: saved, resolved: false, isCorrect: false, score };
}

/**
 * Manually mark a mistake as resolved.
 */
export function resolveMistake(username, id) {
  if (!id) return false;
  const entries = readAll(username);
  if (!entries.some((entry) => entry.id === id)) return false;
  const now = new Date().toISOString();
  writeAll(
    username,
    entries.map((entry) => (entry.id === id ? { ...entry, resolved: true, updatedAt: now } : entry))
  );
  return true;
}

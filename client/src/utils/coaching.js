import { getUserStorageKey } from './userStorage.js';

export function readCoach(username, key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(getUserStorageKey(username, 'coach_' + key))) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveCoach(username, key, value) {
  try {
    localStorage.setItem(getUserStorageKey(username, 'coach_' + key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function logScore(username, skill, score, detail = {}) {
  if (!username || !Number.isFinite(score)) return;
  const list = readCoach(username, 'scores', []);
  const event = { skill, score, time: Date.now(), ...detail };
  saveCoach(username, 'scores', [event, ...list].slice(0, 300));
}

export function nextRate(rate, recent) {
  if (recent.length >= 2 && recent.slice(0, 2).every(s => s < 80)) return Math.max(0.5, rate - 0.25);
  if (recent.length >= 3 && recent.slice(0, 3).every(s => s >= 95)) return Math.min(1.25, rate + 0.25);
  return rate;
}

export function errorRange(segment, tokens) {
  const words = tokens.filter(t => t.status !== 'extra');
  const index = words.findIndex(t => t.status !== 'correct');
  if (index < 0 || segment.end <= segment.start) return null;
  const step = (segment.end - segment.start) / words.length;
  return {
    start: Math.max(segment.start, segment.start + step * (index - 1) - 0.25),
    end: Math.min(segment.end, segment.start + step * (index + 2) + 0.25),
    word: words[index].word
  };
}

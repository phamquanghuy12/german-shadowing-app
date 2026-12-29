import { getLocalDateString } from './timeFormat.js';
import { readCoach, saveCoach } from './coaching.js';
import { getUserSavedVocab } from './userStorage.js';

export function track(user, event) {
  if (!user) return;
  const rows = readCoach(user, 'metrics', []);
  saveCoach(user, 'metrics', [{ time: Date.now(), ...event }, ...rows].slice(0, 2000));
}
export function activeWords(user, text) {
  const tokens = new Set(text.toLowerCase().match(/[\p{L}]+/gu) || []);
  const used = getUserSavedVocab(user)
    .filter((w) => w.language === 'de' && tokens.has(w.word?.toLowerCase()))
    .map((w) => w.word.toLowerCase());
  if (used.length) track(user, { used: [...new Set(used)] });
}
export function datesEnding(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() - n + 1);
  return Array.from({ length: n }, () => {
    const value = getLocalDateString(d);
    d.setDate(d.getDate() + 1);
    return value;
  });
}
export function aggregate(rows, days) {
  const subset = rows.filter((row) => days.includes(getLocalDateString(new Date(row.time))));
  const average = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const skills = {};
  for (const r of subset) if (r.skill && Number.isFinite(r.score)) (skills[r.skill] ??= []).push(r.score);
  return {
    skills: Object.fromEntries(
      Object.entries(skills).map(([k, v]) => [k, { avg: Math.round(average(v)), n: v.length }]),
    ),
    seconds: subset.reduce((s, r) => s + (r.voiced || 0), 0),
    secondsToAnswer: average(subset.filter((r) => r.mode === 'nói').map((r) => r.seconds)),
    used: [...new Set(subset.flatMap((r) => r.used || []))],
    speed: average(subset.filter((r) => r.skill === 'dictation' && r.rate && r.score >= 80).map((r) => r.rate)),
    counts: days.map((day) => subset.filter((r) => r.skill && getLocalDateString(new Date(r.time)) === day).length),
  };
}
export function retention(rows) {
  return [1, 7, 30].map((day) => {
    const attempts = rows.filter((r) => r.gap === day);
    const correct = attempts.filter((r) => r.remembered).length;
    return {
      day,
      count: attempts.length,
      correct,
      pct: attempts.length ? Math.round((correct * 100) / attempts.length) : null,
    };
  });
}
export function events(user) {
  return [
    ...readCoach(user, 'metrics', []),
    ...readCoach(user, 'scores', []).filter((r) => !r.language || r.language === 'de'),
    ...readCoach(user, 'reflex', []).map((r) => ({ ...r, time: r.date })),
  ];
}

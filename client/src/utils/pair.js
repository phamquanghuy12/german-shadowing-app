import { getUserStorageKey } from './userStorage.js';
import { readCoach } from './coaching.js';

const lists = { scores: 300, metrics: 2000, reflex: 100, practice: 500 };
function read(user, key, initial) {
  return JSON.parse(localStorage.getItem(getUserStorageKey(user, key))) ?? initial;
}
export function snapshot(user) {
  const history = read(user, 'study_history', [])
    .filter((h) => !h.customLesson)
    .map((h) => ({
      videoId: h.videoId,
      title: h.title,
      language: h.language,
      mode: h.mode,
      position: h.position,
      totalSentences: h.totalSentences,
      completedCount: h.completedCount,
      lastStudiedAt: h.lastStudiedAt,
      practiceCount: h.practiceCount,
    }));
  const rows = Object.fromEntries(
    Object.keys(lists).map((key) => [key, readCoach(user, key, []).map(({ prompt, ...event }) => event)]),
  );
  return {
    v: 1,
    history,
    rows,
    cards: read(user, 'flashcards', {}),
    vocab: read(user, 'saved_vocab', []).map(({ word, language, definition, nounInfo, savedAt }) => ({
      word,
      language,
      definition,
      nounInfo,
      savedAt,
    })),
    completed: Object.fromEntries(history.map((h) => [h.videoId, read(user, 'completed_' + h.videoId, [])])),
  };
}
export function mergeProgress(user, remote) {
  if (remote.v !== 1 || !Array.isArray(remote.vocab) || !Array.isArray(remote.history))
    throw Error('Dữ liệu không hợp lệ.');
  const next = new Map();
  const save = (key, value) => next.set(getUserStorageKey(user, key), JSON.stringify(value));
  const keyOf = (w) => w.language + ':' + w.word.toLowerCase();
  const vocab = new Map([...remote.vocab, ...read(user, 'saved_vocab', [])].map((w) => [keyOf(w), w]));
  save('saved_vocab', [...vocab.values()]);
  const cards = read(user, 'flashcards', {});
  for (const [key, value] of Object.entries(remote.cards)) {
    if (
      !['constructor', 'prototype', '__proto__'].includes(key) &&
      (!Object.hasOwn(cards, key) || value.lastReviewedAt > cards[key].lastReviewedAt)
    )
      cards[key] = value;
  }
  save('flashcards', cards);
  const history = new Map(read(user, 'study_history', []).map((h) => [h.videoId, h]));
  for (const lesson of remote.history) {
    const id = lesson.videoId,
      local = history.get(id);
    if (!id || local?.customLesson) continue;
    const done = [...new Set([...read(user, 'completed_' + id, []), ...remote.completed[id]])];
    save('completed_' + id, done);
    const latest = !local || lesson.lastStudiedAt > local.lastStudiedAt ? lesson : local;
    history.set(id, {
      ...local,
      ...latest,
      completedCount: Math.max(done.length, local?.completedCount || 0, lesson.completedCount || 0),
    });
  }
  save(
    'study_history',
    [...history.values()].sort((a, b) => String(b.lastStudiedAt).localeCompare(String(a.lastStudiedAt))),
  );
  for (const [key, limit] of Object.entries(lists)) {
    const stamp = (r) => r.time || r.date;
    const rows = new Map(
      [...remote.rows[key], ...readCoach(user, key, [])].map((r) => [
        JSON.stringify([stamp(r), r.skill, r.card, r.category, r.mode, r.used, r.voiced]),
        r,
      ]),
    );
    save('coach_' + key, [...rows.values()].sort((a, b) => stamp(b) - stamp(a)).slice(0, limit));
  }
  const old = new Map();
  try {
    for (const [key, value] of next) {
      old.set(key, localStorage.getItem(key));
      localStorage.setItem(key, value);
    }
  } catch {
    for (const [key, value] of [...old].reverse())
      value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
    throw Error('Không đủ dung lượng để nhập.');
  }
}
async function pairing(secret) {
  const hash = await crypto.subtle.digest('SHA-256', secret);
  const id = Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { key, headers: { 'X-Transfer': id, 'Content-Type': 'application/octet-stream' } };
}
export async function sendProgress(user) {
  const secret = crypto.getRandomValues(new Uint8Array(16));
  const { key, headers } = await pairing(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot(user)));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  const res = await fetch('/api/pair', { method: 'POST', headers, body: new Blob([iv, cipher]) });
  if (res.status !== 201)
    throw Error(res.status === 413 ? 'Gói dữ liệu vượt 1 MB.' : 'Máy chủ chưa hỗ trợ ghép thiết bị hoặc đang bận.');
  return btoa(String.fromCharCode(...secret))
    .slice(0, 22)
    .replaceAll('+', '-')
    .replaceAll('/', '_');
}
export async function receiveProgress(code) {
  if (!/^[\w-]{22}$/.test(code)) throw Error('Mã cần đủ 22 ký tự.');
  const secret = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/') + '=='), (ch) =>
    ch.charCodeAt(0),
  );
  const { key, headers } = await pairing(secret);
  const res = await fetch('/api/pair', { headers, cache: 'no-store' });
  if (!res.ok) throw Error('Mã không đúng, đã dùng hoặc hết hạn.');
  const bytes = new Uint8Array(await res.arrayBuffer());
  const clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(clear));
}

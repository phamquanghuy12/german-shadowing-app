import assert from 'node:assert/strict';
import { aggregate, retention, datesEnding } from '../client/src/utils/insights.js';
import { readCoach, saveCoach } from '../client/src/utils/coaching.js';
import { getGamificationData, saveGamificationData, recordLearningAction } from '../client/src/utils/gamification.js';
import { reviewCard, DAY_MS } from '../client/src/utils/flashcards.js';
import { getUserStorageKey } from '../client/src/utils/userStorage.js';
import { snapshot, mergeProgress } from '../client/src/utils/pair.js';
import { calendar } from '../client/src/components/progress/reminder.js';
const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, val) => storage.set(key, val),
  removeItem: (key) => storage.delete(key),
};
const user = 'A';
const dates = datesEnding(new Date(), 8);
assert.equal(new Set(dates).size, 8);
const game = getGamificationData(user);
assert.equal(game.streak.currentStreak, 0);
game.streak = { ...game.streak, freeze: true, currentStreak: 5, lastStudyDate: dates.at(-3) };
saveGamificationData(game, user);
const streak = recordLearningAction('COMPLETE_DICTATION', {}, user).updatedData.streak;
assert.equal(streak.currentStreak, 6);
assert.equal(streak.freeze, false);
assert.equal(streak.activityDates.includes(dates.at(-2)), false);
assert.equal(recordLearningAction('SAVE_VOCAB', {}, user).updatedData.streak.currentStreak, 6);
game.streak.lastStudyDate = dates.at(-4);
saveGamificationData(game, user);
assert.equal(recordLearningAction('SAVE_VOCAB', {}, user).updatedData.streak.currentStreak, 1);
const card = { word: 'Buch', language: 'de' };
let time = Date.now() - 38 * DAY_MS;
reviewCard(user, card, 'good', time);
for (const n of [1, 7, 30]) reviewCard(user, card, n === 7 ? 'again' : 'easy', (time += n * DAY_MS));
const metrics = readCoach(user, 'metrics', []);
assert.deepEqual(
  retention(metrics).map((x) => x.pct),
  [100, 0, 100],
);
assert.equal(retention([])[0].pct, null);
const rows = [
  { skill: 'dictation', score: 92, rate: 0.75, time },
  { skill: 'dictation', score: 50, rate: 1, time },
  { voiced: 10, time },
  { used: ['buch', 'buch'], time },
];
const report = aggregate(rows, dates);
assert.deepEqual(report.skills.dictation, { avg: 71, n: 2 });
assert.equal(report.seconds, 10);
assert.equal(report.speed, 0.75);
assert.deepEqual(report.used, ['buch']);
const put = (key, value) => storage.set(getUserStorageKey(user, key), JSON.stringify(value));
put('settings', { geminiApiKey: 'excluded-key' });
put('saved_vocab', [card]);
put('study_history', [
  { videoId: 'test', position: 3 },
  { videoId: 'private', customLesson: { text: 'excluded-content' } },
]);
put('completed_test', [1, 2]);
saveCoach(user, 'practice', [{ time, prompt: 'excluded-draft', ok: false }]);
const data = snapshot(user);
assert(!JSON.stringify(data).includes('excluded'));
mergeProgress('B', data);
mergeProgress('B', data);
const copy = snapshot('B');
assert.equal(copy.vocab.length, 1);
assert.deepEqual(copy.completed.test, [1, 2]);
assert.equal(copy.rows.metrics.length, 3);
assert.equal(copy.history.length, 1);
assert(decodeURIComponent(calendar('18:45')).includes('RRULE:FREQ=DAILY'));
console.log('Phase 8 metrics, streak protection, transfer privacy and deduplication passed');

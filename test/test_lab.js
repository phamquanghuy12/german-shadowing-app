import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { bank, clean, record, transforms, drills } from '../client/src/components/lab/practice.js';
import { recordAttempt } from '../client/src/utils/mistakes.js';
import { tutor } from '../server/src/routes/tutor.js';
const data = new Map();
globalThis.localStorage = {
  getItem: (k) => data.get(k),
  setItem: (k, v) => data.set(k, v),
  removeItem: (k) => data.delete(k),
};
assert.equal(clean('  Ich    bin da! '), 'ich bin da');
assert.notEqual(clean('schön'), clean('schon'));
for (const row of transforms) assert.equal(row.length, 6);
for (const list of Object.values(drills))
  for (const [prompt, ...options] of list) {
    assert.ok(prompt && options[0]);
    assert.equal(new Set(options).size, options.length);
  }
recordAttempt('Lisa', { expected: 'Ich helfe dem Mann.', answer: 'Ich helfe den Mann.', score: 60, language: 'de' });
assert.equal(bank('Lisa')[0].id, 'case');
assert.equal(bank('Lisa')[0].count, 1);
record('Lisa', 'order', 'weil ich müde bin', false);
record('Lisa', 'case', 'Ich helfe dem Mann.', true);
assert.equal(bank('Lisa')[0].id, 'order');
assert.equal(bank('Max')[0].count, 0);
const requireServer = createRequire(new URL('../server/src/routes/tutor.js', import.meta.url));
const { default: axios } = await import(
  requireServer.resolve('axios/package.json').replace('package.json', 'index.js')
);
const original = axios.post;
const res = {
  status(n) {
    this.code = n;
    return this;
  },
  sendStatus(n) {
    this.code = n;
  },
  json(value) {
    this.value = value;
  },
};
const headers = { 'x-gemini-api-key': 'placeholder-test-key' };
const run = (task, input = '{}') => tutor({ body: { task, input }, headers }, res);
try {
  for (const task of ['plan', 'write', 'talk', 'context', 'sentence', 'drill', 'think']) {
    axios.post = async (url, payload, config) => {
      assert.equal(config.headers['x-goog-api-key'], headers['x-gemini-api-key']);
      assert.equal(payload.generationConfig.responseMimeType, 'application/json');
      return {
        data: {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      feedback: task,
                      next: 'Wie geht es dir?',
                      model: 'Gut.',
                      errors: ['case', 123],
                    }),
                  },
                ],
              },
            },
          ],
        },
      };
    };
    await run(task);
    assert.equal(res.value.feedback, task);
    assert.deepEqual(res.value.errors, ['case']);
  }
  await run('unknown');
  assert.equal(res.code, 400);
  await run('write', 'a'.repeat(9001));
  assert.equal(res.code, 400);
  axios.post = async () => ({ data: { candidates: [] } });
  await run('talk');
  assert.equal(res.code, 502);
} finally {
  axios.post = original;
}
console.log('German exercises, error priority, isolation and tutor contracts passed.');

const { missions, papers } = await import('../client/src/components/lab/life.js');
assert.equal(missions.length, 8);
for (const level of ['A1', 'A2', 'B1', 'B2']) {
  const scenarios = missions.filter((m) => m[0] === level);
  assert.equal(scenarios.length, 2);
  for (const [, title, goal, turns] of scenarios) {
    assert.ok(title && goal);
    assert.equal(turns.length, 3);
    for (const [line, answer, distractor, hint] of turns) {
      assert.ok(line && answer && distractor && hint);
      assert.notEqual(answer, distractor);
    }
  }
  const paper = papers[level];
  assert.equal(paper.length, 8);
  for (const i of [1, 2, 4, 5]) assert.equal(new Set(paper[i]).size, 4);
  for (const i of [0, 3, 6, 7]) assert.ok(paper[i].trim());
}
console.log('All eight scenarios and four mini exams passed content checks.');

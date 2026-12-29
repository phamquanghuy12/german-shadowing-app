import assert from 'node:assert/strict';
import { nextRate, errorRange } from '../client/src/utils/coaching.js';
import { roleplay } from '../server/src/routes/roleplay.js';
import axios from '../server/node_modules/axios/index.js';

assert.equal(nextRate(1, [79, 70]), 0.75);
assert.equal(nextRate(1, [95, 95, 95]), 1.25);
assert.equal(nextRate(0.5, [60, 60]), 0.5);
assert.equal(nextRate(1.25, [100, 100, 100]), 1.25);
assert.equal(nextRate(1, [95, 96]), 1);
const segment = { start: 10, end: 16 };
assert.equal(errorRange(segment, [{ status: 'correct' }]), null);
assert.deepEqual(errorRange(segment, [{ status: 'missing', word: 'Haus' }]), { ...segment, word: 'Haus' });

const body = { scenario: 0, level: 'A2', history: ['Guten Tag', 'Hallo'], end: false };
const headers = { 'x-gemini-api-key': 'test-key-placeholder' };
const res = {
  status(code) {
    this.code = code;
    return this;
  },
  json(data) {
    this.data = data;
  },
};
const original = axios.post;
try {
  for (const end of [false, true]) {
    axios.post = async (url, payload, config) => {
      assert.equal(config.headers['x-goog-api-key'], headers['x-gemini-api-key']);
      assert.equal(payload.systemInstruction.parts[0].text.includes('Vietnamese'), end);
      assert.equal(JSON.parse(payload.contents[0].parts[0].text)[1].speaker, 'student');
      return { data: { candidates: [{ content: { parts: [{ text: 'Antwort' }] } }] } };
    };
    await roleplay({ body: { ...body, end }, headers }, res);
    assert.equal(res.data.reply, 'Antwort');
  }
  axios.post = async () => {
    throw new Error('offline');
  };
  await roleplay({ body, headers }, res);
  assert.equal(res.code, 502);
  for (const patch of [
    { level: 'X' },
    { history: ['x'] },
    { scenario: 10 },
    { history: ['x', 'a'.repeat(601)] },
  ]) {
    await roleplay({ body: { ...body, ...patch }, headers }, res);
    assert.equal(res.code, 400);
  }
} finally {
  axios.post = original;
}
console.log('Adaptive playback and roleplay tests passed');

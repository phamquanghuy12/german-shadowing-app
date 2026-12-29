import assert from 'assert';
import {
  readDeepLinkParams,
  resolveBridgeUrl,
  reportShadowingProgress,
  reportShadowingGamification,
  syncActiveVideoToHub,
  resetHubBridgeState,
} from '../client/src/utils/hubBridge.js';
import { getLocalDateString } from '../client/src/utils/timeFormat.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let storage = {};
let fetchCalls = [];

globalThis.window = {
  location: {
    hostname: 'localhost',
    origin: 'http://localhost:5173',
    search: '',
  },
  localStorage: {
    getItem: (key) => (key in storage ? storage[key] : null),
  },
};

globalThis.fetch = async (url, options) => {
  fetchCalls.push({ url, options, body: JSON.parse(options.body) });
  return { ok: true };
};

function reset() {
  resetHubBridgeState();
  storage = {};
  fetchCalls = [];
  window.location.hostname = 'localhost';
  window.location.origin = 'http://localhost:5173';
  window.location.search = '';
}

async function flush() {
  reportShadowingProgress({}, { delayMs: 20 });
  await sleep(60);
}

async function run() {
  // Test 1: readDeepLinkParams
  reset();
  window.location.search = '?videoId=dC6ZGLzdaTs&mode=shadowing';
  assert.deepStrictEqual(readDeepLinkParams(), { videoId: 'dC6ZGLzdaTs', mode: 'shadowing' });
  window.location.search = '?videoId=dC6ZGLzdaTs&mode=dictation';
  assert.deepStrictEqual(readDeepLinkParams(), { videoId: 'dC6ZGLzdaTs', mode: 'dictation' });
  window.location.search = '?videoId=short&mode=shadowing';
  assert.strictEqual(readDeepLinkParams().videoId, null);
  window.location.search = '?videoId=dC6ZGLzdaTs&mode=bogus';
  assert.strictEqual(readDeepLinkParams().mode, null);
  console.log('  ✅ Test 1: readDeepLinkParams validated');

  // Test 2: resolveBridgeUrl
  reset();
  assert.strictEqual(resolveBridgeUrl(), 'http://127.0.0.1:4780/api/bridge/progress');
  storage.dmh_bridge_url = 'http://localhost:4780/api/bridge/progress';
  assert.strictEqual(resolveBridgeUrl(), 'http://localhost:4780/api/bridge/progress');
  storage.dmh_bridge_url = 'http://[::1]:4780/api/bridge/progress';
  assert.strictEqual(resolveBridgeUrl(), 'http://[::1]:4780/api/bridge/progress');
  storage.dmh_bridge_url = 'http://localhost:5173/api/bridge/progress';
  assert.strictEqual(resolveBridgeUrl(), 'http://localhost:5173/api/bridge/progress');
  storage.dmh_bridge_url = 'https://evil.example/steal';
  assert.strictEqual(resolveBridgeUrl(), null);
  storage.dmh_bridge_url = 'javascript:alert(1)';
  assert.strictEqual(resolveBridgeUrl(), null);
  storage.dmh_bridge_url = 'not a url';
  assert.strictEqual(resolveBridgeUrl(), null);
  console.log('  ✅ Test 2: resolveBridgeUrl validation');

  // Test 3: reportShadowingGamification schema + debounce flush
  reset();
  reportShadowingGamification({
    dailyGoal: { lastDate: getLocalDateString(), completedToday: 1 },
    streak: { currentStreak: 3 },
  });
  await flush();
  assert.strictEqual(fetchCalls.length, 1);
  assert.strictEqual(fetchCalls[0].body.completedToday, true);
  assert.strictEqual(fetchCalls[0].body.streak, 3);

  reset();
  reportShadowingGamification({
    dailyGoal: { lastDate: getLocalDateString(), completedToday: 0 },
  });
  await flush();
  assert.strictEqual(fetchCalls[0].body.completedToday, false);

  reset();
  reportShadowingGamification({
    dailyGoal: { lastDate: '2000-01-01', completedToday: 1 },
  });
  await flush();
  assert.strictEqual(fetchCalls[0].body.completedToday, false);
  console.log('  ✅ Test 3: reportShadowingGamification schema');

  // Test 4: sync + gamification merge into single POST with real 1500ms debounce
  reset();
  syncActiveVideoToHub(
    { videoId: 'dC6ZGLzdaTs', title: 'Folge 1', sentences: [{}, {}, {}] },
    'dictation',
    1,
    2
  );
  reportShadowingGamification({
    dailyGoal: { lastDate: getLocalDateString(), completedToday: 1 },
    streak: { currentStreak: 4 },
  });
  await sleep(1650);
  assert.strictEqual(fetchCalls.length, 1);
  assert.strictEqual(fetchCalls[0].url, 'http://127.0.0.1:4780/api/bridge/progress');
  assert.strictEqual(fetchCalls[0].options.method, 'POST');
  assert.deepStrictEqual(fetchCalls[0].body, {
    appId: 'german_shadowing',
    routePath: '/?videoId=dC6ZGLzdaTs&mode=dictation',
    label: 'Folge 1',
    completedToday: true,
    minutesToday: 0,
    streak: 4,
  });
  console.log('  ✅ Test 4: merged debounced POST');
  console.log('\n🎉 ALL HUB BRIDGE TESTS PASSED SUCCESSFULLY!\n');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

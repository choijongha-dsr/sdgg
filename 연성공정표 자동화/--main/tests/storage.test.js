const test = require('node:test');
const assert = require('node:assert/strict');

function makeMemoryLocalStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

global.localStorage = makeMemoryLocalStorage();
const { saveDraft, loadDraft, clearDraft, queuePendingSubmission, getPendingQueue, clearPendingQueue } = require('../js/storage.js');

test('saveDraft then loadDraft round-trips state', () => {
  saveDraft({ step: 2, basicInfo: { equipmentId: '16X6B-4' } });
  const loaded = loadDraft();
  assert.equal(loaded.step, 2);
  assert.equal(loaded.basicInfo.equipmentId, '16X6B-4');
});

test('clearDraft removes saved draft', () => {
  saveDraft({ step: 1 });
  clearDraft();
  assert.equal(loadDraft(), null);
});

test('queuePendingSubmission accumulates payloads', () => {
  clearPendingQueue();
  queuePendingSubmission({ submissionId: 'a' });
  queuePendingSubmission({ submissionId: 'b' });
  const queue = getPendingQueue();
  assert.equal(queue.length, 2);
  assert.equal(queue[1].submissionId, 'b');
});

test('loadDraft returns null when stored data is corrupted JSON', () => {
  localStorage.setItem('workReportDraft', '{invalid json');
  assert.doesNotThrow(() => {
    const result = loadDraft();
    assert.equal(result, null);
  });
});

test('getPendingQueue returns [] when stored data is corrupted JSON', () => {
  localStorage.setItem('pendingSubmissions', '{invalid json');
  assert.doesNotThrow(() => {
    const result = getPendingQueue();
    assert.deepEqual(result, []);
  });
});

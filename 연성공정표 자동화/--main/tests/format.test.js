const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSubmissionPayload } = require('../js/format.js');
const { createInitialState, addCompositionRow, setBobbinField, addDowntimeInterval, setEnvironment } = require('../js/wizardState.js');

test('buildSubmissionPayload serializes repeating structures to JSON strings', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  setBobbinField(state, 1, 'length', '1160');
  addDowntimeInterval(state, { start: 9, end: 11, reasonCode: '2' });
  setEnvironment(state, 'feedStand', '양호');

  const payload = buildSubmissionPayload(state);

  assert.equal(payload.date, '2026-07-08');
  assert.equal(payload.equipmentId, '16X6B-4');
  assert.deepEqual(JSON.parse(payload.composition), [{ no: '1', construction: 'POW G.35X7(WS)' }]);
  assert.deepEqual(JSON.parse(payload.bobbin), { 1: { length: '1160' } });
  assert.deepEqual(JSON.parse(payload.downtime), [{ start: 9, end: 11, reasonCode: '2' }]);
  assert.deepEqual(JSON.parse(payload.environment), { feedStand: '양호', body: '', winder: '' });
  assert.match(payload.submissionId, /^2026-07-08_16X6B-4_\d+$/);
  assert.ok(payload.submittedAt);
});

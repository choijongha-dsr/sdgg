const test = require('node:test');
const assert = require('node:assert/strict');
const { isBasicInfoValid, canSubmit } = require('../js/validate.js');
const { createInitialState, addCompositionRow } = require('../js/wizardState.js');

test('isBasicInfoValid false when equipment missing', () => {
  const basicInfo = { date: '2026-07-08', equipmentId: '', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(isBasicInfoValid(basicInfo), false);
});

test('isBasicInfoValid true when all fields present', () => {
  const basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(isBasicInfoValid(basicInfo), true);
});

test('canSubmit false without composition rows', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(canSubmit(state), false);
});

test('canSubmit true with basic info and at least one composition row', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  assert.equal(canSubmit(state), true);
});

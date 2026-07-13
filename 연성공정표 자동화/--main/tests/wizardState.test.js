const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createInitialState,
  addCompositionRow,
  removeCompositionRow,
  setBobbinField,
  setSoseonField,
  addDowntimeInterval,
  removeDowntimeInterval,
  setEnvironment
} = require('../js/wizardState.js');

test('createInitialState returns default shape', () => {
  const state = createInitialState();
  assert.equal(state.step, 1);
  assert.equal(state.basicInfo.shift, '주간');
  assert.deepEqual(state.composition, []);
  assert.deepEqual(state.downtime, []);
});

test('addCompositionRow appends a row', () => {
  const state = createInitialState();
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  assert.equal(state.composition.length, 1);
  assert.equal(state.composition[0].construction, 'POW G.35X7(WS)');
});

test('removeCompositionRow removes by index', () => {
  const state = createInitialState();
  addCompositionRow(state, { no: '1' });
  addCompositionRow(state, { no: '2' });
  removeCompositionRow(state, 0);
  assert.equal(state.composition.length, 1);
  assert.equal(state.composition[0].no, '2');
});

test('setBobbinField sets a field for a given bobbin index', () => {
  const state = createInitialState();
  setBobbinField(state, 1, 'length', '1160');
  assert.equal(state.bobbin[1].length, '1160');
});

test('setSoseonField sets a field for a given group', () => {
  const state = createInitialState();
  setSoseonField(state, 'group1', 'd0', '0.61');
  assert.equal(state.soseon.group1.d0, '0.61');
});

test('addDowntimeInterval and removeDowntimeInterval', () => {
  const state = createInitialState();
  addDowntimeInterval(state, { start: 9, end: 11, reasonCode: '2' });
  assert.equal(state.downtime.length, 1);
  removeDowntimeInterval(state, 0);
  assert.equal(state.downtime.length, 0);
});

test('setEnvironment sets a key', () => {
  const state = createInitialState();
  setEnvironment(state, 'feedStand', '양호');
  assert.equal(state.environment.feedStand, '양호');
});

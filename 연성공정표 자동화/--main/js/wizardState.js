(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WizardState = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function createInitialState() {
    return {
      step: 1,
      basicInfo: {
        date: new Date().toISOString().slice(0, 10),
        equipmentId: '',
        workerId: '',
        shift: '주간'
      },
      composition: [],
      bobbin: {},
      soseon: {
        group1: { d0: '', d1: '', dwdf: '', ds: '', d2: '' },
        group2: { d0: '', d1: '', dwdf: '', ds: '', d2: '' }
      },
      downtime: [],
      disconnectionNote: '',
      environment: { feedStand: '', body: '', winder: '' }
    };
  }

  function addCompositionRow(state, row) {
    state.composition.push(row);
    return state;
  }

  function removeCompositionRow(state, index) {
    state.composition.splice(index, 1);
    return state;
  }

  function setBobbinField(state, bobbinIndex, field, value) {
    if (!state.bobbin[bobbinIndex]) state.bobbin[bobbinIndex] = {};
    state.bobbin[bobbinIndex][field] = value;
    return state;
  }

  function setSoseonField(state, group, field, value) {
    state.soseon[group][field] = value;
    return state;
  }

  function addDowntimeInterval(state, interval) {
    state.downtime.push(interval);
    return state;
  }

  function removeDowntimeInterval(state, index) {
    state.downtime.splice(index, 1);
    return state;
  }

  function setEnvironment(state, key, value) {
    state.environment[key] = value;
    return state;
  }

  return {
    createInitialState,
    addCompositionRow,
    removeCompositionRow,
    setBobbinField,
    setSoseonField,
    addDowntimeInterval,
    removeDowntimeInterval,
    setEnvironment
  };
});

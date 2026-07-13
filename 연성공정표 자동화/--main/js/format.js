(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Format = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function buildSubmissionPayload(state) {
    return {
      submissionId: `${state.basicInfo.date}_${state.basicInfo.equipmentId}_${Date.now()}`,
      date: state.basicInfo.date,
      equipmentId: state.basicInfo.equipmentId,
      workerId: state.basicInfo.workerId,
      shift: state.basicInfo.shift,
      composition: JSON.stringify(state.composition),
      bobbin: JSON.stringify(state.bobbin),
      soseon: JSON.stringify(state.soseon),
      downtime: JSON.stringify(state.downtime),
      disconnectionNote: state.disconnectionNote,
      environment: JSON.stringify(state.environment),
      submittedAt: new Date().toISOString()
    };
  }

  return { buildSubmissionPayload };
});

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Validate = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function isBasicInfoValid(basicInfo) {
    return Boolean(
      basicInfo.date && basicInfo.equipmentId && basicInfo.workerId && basicInfo.shift
    );
  }

  function canSubmit(state) {
    return isBasicInfoValid(state.basicInfo) && state.composition.length > 0;
  }

  return { isBasicInfoValid, canSubmit };
});

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Storage = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const DRAFT_KEY = 'workReportDraft';
  const QUEUE_KEY = 'pendingSubmissions';

  function saveDraft(state) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  }

  function loadDraft() {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function getPendingQueue() {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function queuePendingSubmission(payload) {
    const queue = getPendingQueue();
    queue.push(payload);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }

  function clearPendingQueue() {
    localStorage.removeItem(QUEUE_KEY);
  }

  return { saveDraft, loadDraft, clearDraft, queuePendingSubmission, getPendingQueue, clearPendingQueue };
});

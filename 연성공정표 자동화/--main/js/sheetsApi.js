const SheetsApi = (function () {
  function getUrl() {
    if (!window.SHEET_API_URL) {
      throw new Error('SHEET_API_URL이 설정되지 않았습니다. js/config.js를 확인하세요.');
    }
    return window.SHEET_API_URL;
  }

  async function submitReport(payload) {
    const res = await fetch(getUrl(), {
      method: 'POST',
      body: JSON.stringify({ action: 'create', row: payload })
    });
    if (!res.ok) throw new Error('제출 실패: ' + res.status);
    return res.json();
  }

  async function fetchReports(filters) {
    const params = new URLSearchParams(Object.assign({ action: 'read' }, filters));
    const res = await fetch(`${getUrl()}?${params.toString()}`);
    if (!res.ok) throw new Error('조회 실패: ' + res.status);
    return res.json();
  }

  return { submitReport, fetchReports };
})();

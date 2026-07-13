const SHEET_NAME = '작업일보';
const HEADERS = ['제출ID', '작업일자', '공정/설비', '작업자', '주야구분', '구성표', '보빈검사', '소선DIA', '불가동요인', '단선내역', '환경정리상태', '제출시각'];

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.action === 'create') {
    return createRow(body.row);
  }
  return jsonOutput({ error: 'unknown action' });
}

function doGet(e) {
  if (e.parameter.action === 'read') {
    return readRows(e.parameter);
  }
  return jsonOutput({ error: 'unknown action' });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function createRow(row) {
  const sheet = getSheet();
  sheet.appendRow([
    row.submissionId, row.date, row.equipmentId, row.workerId, row.shift,
    row.composition, row.bobbin, row.soseon, row.downtime, row.disconnectionNote,
    row.environment, row.submittedAt
  ]);
  return jsonOutput({ ok: true });
}

function readRows(filters) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  let rows = data.map(function (r) {
    const obj = {};
    headers.forEach(function (h, i) { obj[h] = r[i]; });
    return obj;
  });
  if (filters.date) rows = rows.filter(function (r) { return r['작업일자'] === filters.date; });
  if (filters.equipmentId) rows = rows.filter(function (r) { return r['공정/설비'] === filters.equipmentId; });
  return jsonOutput(rows);
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

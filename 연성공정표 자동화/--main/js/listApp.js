(async function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const equipmentSelect = document.getElementById('filter-equipment');
  const equipmentList = await DataLoader.loadEquipment();
  equipmentSelect.innerHTML += equipmentList.map(eq => `<option value="${eq.id}">${eq.name}</option>`).join('');

  document.getElementById('btn-search').addEventListener('click', async () => {
    const filters = {};
    const date = document.getElementById('filter-date').value;
    const equipmentId = equipmentSelect.value;
    if (date) filters.date = date;
    if (equipmentId) filters.equipmentId = equipmentId;

    const body = document.getElementById('result-body');
    body.innerHTML = '<tr><td colspan="6">조회 중...</td></tr>';
    try {
      const rows = await SheetsApi.fetchReports(filters);
      renderRows(rows);
    } catch (err) {
      body.innerHTML = `<tr><td colspan="6">조회 실패: ${err.message}</td></tr>`;
    }
  });

  function renderRows(rows) {
    const body = document.getElementById('result-body');
    if (rows.length === 0) {
      body.innerHTML = '<tr><td colspan="6">결과가 없습니다.</td></tr>';
      return;
    }
    body.innerHTML = rows.map((r, idx) => `
      <tr>
        <td>${escapeHtml(r['작업일자'])}</td>
        <td>${escapeHtml(r['공정/설비'])}</td>
        <td>${escapeHtml(r['작업자'])}</td>
        <td>${escapeHtml(r['주야구분'])}</td>
        <td>${escapeHtml(r['제출시각'])}</td>
        <td><button class="btn btn-secondary" data-idx="${idx}">보기</button></td>
      </tr>
    `).join('');

    body.querySelectorAll('button[data-idx]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const row = rows[Number(e.target.dataset.idx)];
        document.getElementById('detail').textContent = JSON.stringify(row, null, 2);
      });
    });
  }
})();

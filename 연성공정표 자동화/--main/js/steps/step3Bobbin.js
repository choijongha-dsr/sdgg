function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const Step3Bobbin = (function () {
  const BOBBIN_COUNT = 12;
  const BOBBIN_ROWS = [
    { key: 'length', label: '각보빈 생산길이' },
    { key: 'actualStDia', label: '실제 S,T DIA(mm)' },
    { key: 'selfRotation', label: '자전회수' },
    { key: 'unmannedLength', label: '무인가동 길이(M)' },
    { key: 'appearance', label: '외관(도유)상태' },
    { key: 'roller', label: '뽀이스,교정로라' },
    { key: 'rpm', label: 'RPM' },
    { key: 'pitch', label: 'PITCH(핏치)' }
  ];
  const SOSEON_ROWS = [
    { key: 'd0', label: 'd0' },
    { key: 'd1', label: 'd1' },
    { key: 'dwdf', label: 'dw,df' },
    { key: 'ds', label: 'ds' },
    { key: 'd2', label: 'd2' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead>
          <tr><th>검사항목 \\ 보빈No.</th>${Array.from({ length: BOBBIN_COUNT }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>
        </thead>
        <tbody id="bobbin-body">
          ${BOBBIN_ROWS.map(row => `
            <tr>
              <th>${row.label}</th>
              ${Array.from({ length: BOBBIN_COUNT }, (_, i) => {
                const bobbinIndex = i + 1;
                const value = (state.bobbin[bobbinIndex] || {})[row.key] || '';
                return `<td><input data-bobbin="${bobbinIndex}" data-key="${row.key}" value="${escapeHtml(value)}"></td>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>

      <table class="grid">
        <thead><tr><th>소선 DIA(mm)</th><th>그룹1 (보빈1~6)</th><th>그룹2 (보빈7~12)</th></tr></thead>
        <tbody id="soseon-body">
          ${SOSEON_ROWS.map(row => `
            <tr>
              <th>${row.label}</th>
              <td><input data-group="group1" data-key="${row.key}" value="${escapeHtml(state.soseon.group1[row.key] || '')}"></td>
              <td><input data-group="group2" data-key="${row.key}" value="${escapeHtml(state.soseon.group2[row.key] || '')}"></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    container.querySelector('#bobbin-body').querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        WizardState.setBobbinField(state, Number(e.target.dataset.bobbin), e.target.dataset.key, e.target.value);
        onChange();
      });
    });

    container.querySelector('#soseon-body').querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        WizardState.setSoseonField(state, e.target.dataset.group, e.target.dataset.key, e.target.value);
        onChange();
      });
    });
  }

  return { render };
})();

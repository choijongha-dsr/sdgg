const Step5Environment = (function () {
  const ITEMS = [
    { key: 'feedStand', label: '급선대 및 주변' },
    { key: 'body', label: '동체 및 주변' },
    { key: 'winder', label: '권취기 및 주변' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead><tr><th>점검항목</th><th>양호</th><th>불량</th></tr></thead>
        <tbody id="env-body">
          ${ITEMS.map(item => `
            <tr>
              <th>${item.label}</th>
              <td><button class="btn-toggle ${state.environment[item.key] === '양호' ? 'active-good' : ''}" data-key="${item.key}" data-value="양호">양호</button></td>
              <td><button class="btn-toggle ${state.environment[item.key] === '불량' ? 'active-bad' : ''}" data-key="${item.key}" data-value="불량">불량</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h3>제출 전 확인</h3>
      <pre id="summary" style="white-space:pre-wrap;background:#fff;border:1px solid #c8d4e8;padding:12px"></pre>
    `;

    renderSummary(container, state);

    container.querySelector('#env-body').querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        WizardState.setEnvironment(state, e.target.dataset.key, e.target.dataset.value);
        render(container, state, onChange);
        onChange();
      });
    });
  }

  function renderSummary(container, state) {
    const summary = [
      `작업일자: ${state.basicInfo.date}`,
      `설비: ${state.basicInfo.equipmentId}`,
      `작업자: ${state.basicInfo.workerId}`,
      `주/야: ${state.basicInfo.shift}`,
      `구성표 줄 수: ${state.composition.length}`,
      `불가동 구간 수: ${state.downtime.length}`,
      `환경정리상태: ${ITEMS.map(item => `${item.label}=${state.environment[item.key] || '미입력'}`).join(', ')}`
    ].join('\n');
    container.querySelector('#summary').textContent = summary;
  }

  return { render };
})();

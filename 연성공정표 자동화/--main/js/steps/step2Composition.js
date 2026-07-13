const Step2Composition = (function () {
  const COLUMNS = [
    { key: 'no', label: '번호' },
    { key: 'surface', label: '표면' },
    { key: 'construction', label: '구성' },
    { key: 'direction', label: '연방향' },
    { key: 'lubrication', label: '도유' },
    { key: 'diameter', label: '경(mm)' },
    { key: 'grade', label: 'GRADE' },
    { key: 'output', label: '생산량(M)' },
    { key: 'stDia', label: 'S,T DIA(mm)' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead>
          <tr>${COLUMNS.map(c => `<th>${c.label}</th>`).join('')}<th>삭제</th></tr>
        </thead>
        <tbody id="composition-body"></tbody>
      </table>
      <button id="btn-add-row" class="btn btn-secondary">줄 추가</button>
    `;

    renderRows(container, state, onChange);

    container.querySelector('#btn-add-row').addEventListener('click', () => {
      WizardState.addCompositionRow(state, Object.fromEntries(COLUMNS.map(c => [c.key, ''])));
      renderRows(container, state, onChange);
      onChange();
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderRows(container, state, onChange) {
    const body = container.querySelector('#composition-body');
    body.innerHTML = state.composition.map((row, idx) => `
      <tr>
        ${COLUMNS.map(c => `<td><input data-idx="${idx}" data-key="${c.key}" value="${escapeHtml(row[c.key] || '')}"></td>`).join('')}
        <td><button class="btn btn-secondary" data-remove="${idx}">X</button></td>
      </tr>
    `).join('');

    body.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        const key = e.target.dataset.key;
        state.composition[idx][key] = e.target.value;
        onChange();
      });
    });

    body.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.target.dataset.remove);
        WizardState.removeCompositionRow(state, idx);
        renderRows(container, state, onChange);
        onChange();
      });
    });
  }

  return { render };
})();

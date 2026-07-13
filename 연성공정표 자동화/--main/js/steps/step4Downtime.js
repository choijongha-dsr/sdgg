function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const Step4Downtime = (function () {
  let reasonList = [];

  async function ensureReasons() {
    if (reasonList.length === 0) reasonList = await DataLoader.loadDowntimeReasons();
  }

  async function render(container, state, onChange) {
    await ensureReasons();
    container.innerHTML = `
      <div class="field-row">
        <div class="field">
          <label for="f-start">시작 시(1~24)</label>
          <input type="number" id="f-start" min="1" max="24">
        </div>
        <div class="field">
          <label for="f-end">종료 시(1~24)</label>
          <input type="number" id="f-end" min="1" max="24">
        </div>
        <div class="field">
          <label for="f-reason">사유</label>
          <select id="f-reason">
            ${reasonList.map(r => `<option value="${r.code}">${r.code}. ${r.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <button id="btn-add-downtime" class="btn btn-secondary">불가동 발생 추가</button>

      <ul class="downtime-list" id="downtime-list"></ul>

      <div class="field">
        <label for="f-disconnection">단선내역</label>
        <textarea id="f-disconnection" rows="4">${escapeHtml(state.disconnectionNote)}</textarea>
      </div>
    `;

    renderList(container, state, onChange);

    container.querySelector('#btn-add-downtime').addEventListener('click', () => {
      const start = Number(container.querySelector('#f-start').value);
      const end = Number(container.querySelector('#f-end').value);
      const reasonCode = container.querySelector('#f-reason').value;
      if (!start || !end) return;
      const isValidHour = (v) => Number.isInteger(v) && v >= 1 && v <= 24;
      if (!isValidHour(start) || !isValidHour(end) || start >= end) {
        alert('시작/종료 시간을 1~24 사이로, 시작이 종료보다 빠르게 입력하세요.');
        return;
      }
      WizardState.addDowntimeInterval(state, { start, end, reasonCode });
      renderList(container, state, onChange);
      onChange();
    });

    container.querySelector('#f-disconnection').addEventListener('change', (e) => {
      state.disconnectionNote = e.target.value;
      onChange();
    });
  }

  function renderList(container, state, onChange) {
    const list = container.querySelector('#downtime-list');
    list.innerHTML = state.downtime.map((d, idx) => {
      const reason = reasonList.find(r => r.code === d.reasonCode);
      return `<li>${d.start}시~${d.end}시 · ${reason ? reason.label : d.reasonCode} <button class="btn btn-secondary" data-remove="${idx}">삭제</button></li>`;
    }).join('');

    list.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        WizardState.removeDowntimeInterval(state, Number(e.target.dataset.remove));
        renderList(container, state, onChange);
        onChange();
      });
    });
  }

  return { render };
})();

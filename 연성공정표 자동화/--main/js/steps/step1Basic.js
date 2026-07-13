const Step1Basic = (function () {
  let equipmentList = [];
  let workerList = [];

  async function ensureLists() {
    if (equipmentList.length === 0) equipmentList = await DataLoader.loadEquipment();
    if (workerList.length === 0) workerList = await DataLoader.loadWorkers();
  }

  async function render(container, state, onChange) {
    await ensureLists();
    container.innerHTML = `
      <div class="field-row">
        <div class="field">
          <label for="f-date">작업일자</label>
          <input type="date" id="f-date" value="${state.basicInfo.date}">
        </div>
        <div class="field">
          <label for="f-shift">주/야</label>
          <select id="f-shift">
            <option value="주간" ${state.basicInfo.shift === '주간' ? 'selected' : ''}>주간</option>
            <option value="야간" ${state.basicInfo.shift === '야간' ? 'selected' : ''}>야간</option>
          </select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="f-equipment">설비</label>
          <select id="f-equipment">
            <option value="">선택하세요</option>
            ${equipmentList.map(eq => `<option value="${eq.id}" ${state.basicInfo.equipmentId === eq.id ? 'selected' : ''}>${eq.name}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-worker">작업자</label>
          <select id="f-worker">
            <option value="">선택하세요</option>
            ${workerList.map(w => `<option value="${w.id}" ${state.basicInfo.workerId === w.id ? 'selected' : ''}>${w.name}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    container.querySelector('#f-date').addEventListener('change', (e) => {
      state.basicInfo.date = e.target.value;
      onChange();
    });
    container.querySelector('#f-shift').addEventListener('change', (e) => {
      state.basicInfo.shift = e.target.value;
      onChange();
    });
    container.querySelector('#f-equipment').addEventListener('change', (e) => {
      state.basicInfo.equipmentId = e.target.value;
      onChange();
    });
    container.querySelector('#f-worker').addEventListener('change', (e) => {
      state.basicInfo.workerId = e.target.value;
      onChange();
    });
  }

  return { render };
})();

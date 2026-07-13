(function () {
  const STEPS = [
    { label: '기본정보', render: Step1Basic.render },
    { label: '구성표', render: Step2Composition.render },
    { label: '보빈검사', render: Step3Bobbin.render },
    { label: '불가동요인', render: Step4Downtime.render },
    { label: '환경정리/확인', render: Step5Environment.render }
  ];

  let state = Storage.loadDraft() || WizardState.createInitialState();

  const root = document.getElementById('wizard-root');
  const stepIndicator = document.getElementById('step-indicator');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnSubmit = document.getElementById('btn-submit');

  function onChange() {
    Storage.saveDraft(state);
    updateNavButtons();
  }

  function updateNavButtons() {
    btnPrev.style.visibility = state.step === 1 ? 'hidden' : 'visible';
    const isLast = state.step === STEPS.length;
    btnNext.style.display = isLast ? 'none' : 'inline-block';
    btnSubmit.style.display = isLast ? 'inline-block' : 'none';
    btnSubmit.disabled = !Validate.canSubmit(state);
  }

  async function renderStep() {
    stepIndicator.textContent = `${state.step} / ${STEPS.length} · ${STEPS[state.step - 1].label}`;
    await STEPS[state.step - 1].render(root, state, onChange);
    updateNavButtons();
  }

  btnPrev.addEventListener('click', () => {
    if (state.step > 1) {
      state.step -= 1;
      onChange();
      renderStep();
    }
  });

  btnNext.addEventListener('click', () => {
    if (state.step < STEPS.length) {
      state.step += 1;
      onChange();
      renderStep();
    }
  });

  btnSubmit.addEventListener('click', async () => {
    if (!Validate.canSubmit(state)) return;
    const payload = Format.buildSubmissionPayload(state);
    btnSubmit.disabled = true;
    btnSubmit.textContent = '제출 중...';
    try {
      await SheetsApi.submitReport(payload);
      Storage.clearDraft();
      state = WizardState.createInitialState();
      alert('작업일보가 제출되었습니다.');
      renderStep();
    } catch (err) {
      Storage.queuePendingSubmission(payload);
      alert('네트워크 오류로 제출에 실패해 임시 저장했습니다. 인터넷 연결 후 다시 시도해주세요.');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = '제출';
    }
  });

  async function flushPendingQueue() {
    const queue = Storage.getPendingQueue();
    if (!queue || queue.length === 0) return;

    for (let i = 0; i < queue.length; i += 1) {
      try {
        await SheetsApi.submitReport(queue[i]);
      } catch (err) {
        console.error('대기열 재전송 실패:', err);
        return;
      }
    }

    Storage.clearPendingQueue();
  }

  window.addEventListener('online', flushPendingQueue);

  renderStep();
  flushPendingQueue();
})();

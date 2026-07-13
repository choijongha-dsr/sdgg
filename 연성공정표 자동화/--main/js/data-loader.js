const DataLoader = (function () {
  async function loadJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`데이터 로드 실패: ${path}`);
    return res.json();
  }

  function loadEquipment() { return loadJson('js/data/equipment.json'); }
  function loadWorkers() { return loadJson('js/data/workers.json'); }
  function loadDowntimeReasons() { return loadJson('js/data/downtimeReasons.json'); }

  return { loadEquipment, loadWorkers, loadDowntimeReasons };
})();

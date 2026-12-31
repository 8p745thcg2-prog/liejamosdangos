/* Interaktyvūs įrankiai apsauginių dangų puslapiui (epdm-danga.html) */
(function () {
  var picker = document.getElementById('thicknessPicker');
  if (!picker) return;

  var buttons = picker.querySelectorAll('.equip-btn');
  var resultThickness = document.getElementById('tpThickness');
  var resultHic = document.getElementById('tpHic');
  var resultBuild = document.getElementById('tpBuild');
  var resultNote = document.getElementById('tpNote');
  var resultTitle = document.getElementById('tpTitle');
  var tableRows = document.querySelectorAll('#storiai .data-table tbody tr');

  function selectItem(btn) {
    buttons.forEach(function (b) {
      var isTarget = b === btn;
      b.classList.toggle('is-active', isTarget);
      b.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
    });

    if (resultTitle) resultTitle.textContent = btn.getAttribute('data-title') || '';
    if (resultThickness) resultThickness.textContent = btn.getAttribute('data-thickness') || '–';
    if (resultHic) resultHic.textContent = btn.getAttribute('data-hic') || '–';
    if (resultBuild) resultBuild.textContent = btn.getAttribute('data-build') || '–';
    if (resultNote) resultNote.textContent = btn.getAttribute('data-note') || '';

    var rowIdx = parseInt(btn.getAttribute('data-row'), 10);
    tableRows.forEach(function (row, idx) {
      row.classList.toggle('is-highlighted', idx === rowIdx);
    });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectItem(btn);
    });
  });

  var initial = picker.querySelector('.equip-btn.is-active') || buttons[0];
  if (initial) {
    selectItem(initial);
  }
})();

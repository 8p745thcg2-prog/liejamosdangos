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
  var ctaLink = picker.querySelector('.tp-cta');
  var tableRows = document.querySelectorAll('#storiai .data-table tbody tr');
  var rowToHic = ['0.6', '1.0', '1.3', '1.6', '2.0', '2.0'];

  function selectItem(btn) {
    buttons.forEach(function (b) {
      var isTarget = b === btn;
      b.classList.toggle('is-active', isTarget);
      b.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
    });

    var titleText = btn.getAttribute('data-title') || '';
    if (resultTitle) resultTitle.textContent = titleText;
    if (resultThickness) resultThickness.textContent = btn.getAttribute('data-thickness') || '–';
    if (resultHic) resultHic.textContent = btn.getAttribute('data-hic') || '–';
    if (resultBuild) resultBuild.textContent = btn.getAttribute('data-build') || '–';
    if (resultNote) resultNote.textContent = btn.getAttribute('data-note') || '';

    var rowIdx = parseInt(btn.getAttribute('data-row'), 10);
    tableRows.forEach(function (row, idx) {
      row.classList.toggle('is-highlighted', idx === rowIdx);
    });

    if (ctaLink) {
      var hicVal = rowToHic[rowIdx] || '';
      var params = new URLSearchParams();
      if (hicVal) params.set('hic', hicVal);
      if (titleText) params.set('iranga', titleText);
      ctaLink.setAttribute('href', 'projekto-parengimas.html?' + params.toString());
    }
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

/* EPDM spalvų ir raštų derintuvas (epdm-danga.html) */
(function () {
  var combiner = document.getElementById('colorCombiner');
  if (!combiner) return;

  var primaryRect = document.getElementById('ccPrimaryRect');
  var accentFills = combiner.querySelectorAll('.cc-accent-fill');
  var accentStrokes = combiner.querySelectorAll('.cc-accent-stroke');
  var patGroups = combiner.querySelectorAll('.cc-pat-group');
  var patternLabel = document.getElementById('ccPatternLabel');
  var comboName = document.getElementById('ccComboName');
  var tierBadge = document.getElementById('ccTierBadge');
  var priceNote = document.getElementById('ccPriceNote');
  var accentGroup = document.getElementById('ccAccentGroup');
  var seg1 = document.getElementById('ccSeg1');
  var seg2 = document.getElementById('ccSeg2');
  var seg3 = document.getElementById('ccSeg3');

  function imgToPatId(imgPath) {
    if (!imgPath) return 'pat-green';
    var m = imgPath.match(/epdm-([a-z]+)\.jpg/i);
    return m ? 'pat-' + m[1].toLowerCase() : 'pat-green';
  }

  var state = {
    primary: { name: 'Miško žalia', img: 'assets/swatches/epdm-green.jpg', tier: 'standard' },
    accent: { name: 'Terakota', img: 'assets/swatches/epdm-terracotta.jpg', tier: 'standard' },
    pattern: 'single',
    patternLabel: 'Viena spalva',
    patternCost: 0
  };

  function updateUI() {
    var isSingle = state.pattern === 'single';
    var primaryUrl = 'url(#' + imgToPatId(state.primary.img) + ')';
    var accentUrl = 'url(#' + imgToPatId(state.accent.img) + ')';

    if (primaryRect) {
      primaryRect.setAttribute('fill', primaryUrl);
    }
    accentFills.forEach(function (el) {
      el.setAttribute('fill', accentUrl);
    });
    accentStrokes.forEach(function (el) {
      el.setAttribute('stroke', accentUrl);
    });

    patGroups.forEach(function (g) {
      var active = g.getAttribute('data-pat') === state.pattern;
      g.classList.toggle('is-active', active);
      g.style.display = active ? '' : 'none';
    });

    if (patternLabel) {
      patternLabel.textContent = state.patternLabel;
    }
    if (accentGroup) {
      accentGroup.classList.toggle('is-muted', isSingle);
    }

    if (comboName) {
      comboName.textContent = isSingle
        ? state.primary.name
        : state.primary.name + ' + ' + state.accent.name + ' · ' + state.patternLabel;
    }

    // Orientacinis kainos įtakos įvertinimas (be išgalvotų €/m²)
    var score = 0;
    if (state.primary.tier === 'premium') score += 2;
    if (!isSingle && state.accent.tier === 'premium') score += 1;
    score += state.patternCost;

    var level = 1;
    var badgeText = 'Ekonomiškesnis';
    var badgeClass = 'cc-tier-badge cc-tier--low';
    var noteText = 'Viena standartinės kainos grupės spalva – racionaliausias variantas pagal biudžetą.';

    if (score >= 3) {
      level = 3;
      badgeText = 'Brangesnis variantas';
      badgeClass = 'cc-tier-badge cc-tier--high';
      noteText = 'Brangesnės kainos grupės spalvos ir (arba) sudėtingesnis raštas – didėja granulių, rišiklio ir rankinio liejimo sąnaudos.';
    } else if (score >= 1) {
      level = 2;
      badgeText = 'Vidutinė kaina';
      badgeClass = 'cc-tier-badge cc-tier--mid';
      if (state.primary.tier === 'premium' && isSingle) {
        noteText = 'Šviesesnė arba ryškesnė spalva paprastai brangesnė už klasikinius atspalvius (dažnai reikia UV atsparesnio rišiklio).';
      } else {
        noteText = 'Dviejų spalvų raštas ir (arba) akcento zona didina liejimo darbų laiką bei medžiagų išeigą.';
      }
    }

    if (tierBadge) {
      tierBadge.textContent = badgeText;
      tierBadge.className = badgeClass;
    }
    if (priceNote) {
      priceNote.textContent = noteText;
    }
    if (seg1) seg1.className = 'cc-meter-seg is-active level-' + level;
    if (seg2) seg2.className = 'cc-meter-seg' + (level >= 2 ? ' is-active level-' + level : '');
    if (seg3) seg3.className = 'cc-meter-seg' + (level >= 3 ? ' is-active level-' + level : '');

    var quoteLink = document.getElementById('ccQuoteLink');
    if (quoteLink) {
      var comboText = isSingle
        ? state.primary.name
        : state.primary.name + ' + ' + state.accent.name + ' (' + state.patternLabel + ')';
      var qParams = new URLSearchParams();
      qParams.set('derinys', comboText);
      qParams.set('lygis', badgeText);
      quoteLink.setAttribute('href', 'index.html?' + qParams.toString() + '#uzklausa');
    }
  }

  combiner.querySelectorAll('.cc-swatches').forEach(function (group) {
    var target = group.getAttribute('data-target');
    var btns = group.querySelectorAll('.cc-swatch');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        state[target] = {
          name: btn.getAttribute('data-name') || '',
          img: btn.getAttribute('data-img') || '',
          tier: btn.getAttribute('data-tier') || 'standard'
        };
        updateUI();
      });
    });
  });

  var patternBtns = combiner.querySelectorAll('.cc-pattern-btn');
  patternBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      patternBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      state.pattern = btn.getAttribute('data-pattern') || 'single';
      state.patternLabel = btn.getAttribute('data-label') || 'Viena spalva';
      state.patternCost = parseInt(btn.getAttribute('data-cost') || '0', 10);
      updateUI();
    });
  });

  updateUI();
})();

/* Sportinės dangos parinkiklis pagal sporto šaką (sporto-dangos.html) */
(function () {
  var picker = document.getElementById('sportPicker');
  if (!picker) return;

  var buttons = picker.querySelectorAll('.equip-btn');
  var titleEl = document.getElementById('spTitle');
  var sysEl = document.getElementById('spSystem');
  var noteEl = document.getElementById('spNote');
  var thickEl = document.getElementById('spThickness');
  var baseEl = document.getElementById('spBase');
  var ctaEl = document.getElementById('spCta');
  var tableRows = document.querySelectorAll('.data-table tbody tr');

  function selectSport(btn) {
    buttons.forEach(function (b) {
      var active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var title = btn.getAttribute('data-title') || '';
    var sysVal = btn.getAttribute('data-system-val') || '';

    if (titleEl) titleEl.textContent = title;
    if (sysEl) sysEl.textContent = btn.getAttribute('data-system') || '';
    if (noteEl) noteEl.textContent = btn.getAttribute('data-note') || '';
    if (thickEl) thickEl.textContent = btn.getAttribute('data-thickness') || '';
    if (baseEl) baseEl.textContent = btn.getAttribute('data-base') || '';

    var rowIdx = parseInt(btn.getAttribute('data-row'), 10);
    tableRows.forEach(function (row, idx) {
      row.classList.toggle('is-highlighted', rowIdx >= 0 && idx === rowIdx);
    });

    if (ctaEl) {
      var params = new URLSearchParams();
      params.set('purpose', 'sport');
      params.set('hic', '0.6');
      if (sysVal) params.set('system', sysVal);
      if (title) params.set('iranga', title);
      ctaEl.setAttribute('href', 'projekto-parengimas.html?' + params.toString());
    }
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectSport(btn);
    });
  });

  var initial = picker.querySelector('.equip-btn.is-active') || buttons[0];
  if (initial) {
    selectSport(initial);
  }
})();

/* Pirkimo ir apklausos kontrolinis sąrašas (ugdymo-istaigoms.html) */
(function () {
  var wrap = document.getElementById('procChecklist');
  if (!wrap) return;

  var boxes = wrap.querySelectorAll('.cl-box');
  var countEl = document.getElementById('clCount');
  var statusEl = document.getElementById('clStatus');
  var fillEl = document.getElementById('clFill');
  var resetBtn = document.getElementById('clReset');
  var printBtn = document.getElementById('clPrint');
  var total = boxes.length;

  function update() {
    var done = 0;
    boxes.forEach(function (box) {
      var row = box.closest('.cl-row');
      if (box.checked) done += 1;
      if (row) row.classList.toggle('is-done', box.checked);
    });
    if (countEl) countEl.textContent = done + ' / ' + total;
    if (statusEl) {
      statusEl.textContent = done === total
        ? 'viskas paruošta pirkimui'
        : 'pažymėta punktų';
    }
    if (fillEl) {
      fillEl.style.width = total > 0 ? Math.round((done / total) * 100) + '%' : '0%';
    }
  }

  boxes.forEach(function (box) {
    box.addEventListener('change', update);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; });
      update();
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  update();
})();




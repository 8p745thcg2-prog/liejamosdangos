/* ==========================================================================
   Pagrindinis JavaScript: mobilus meniu, paprasta skaičiuoklė ir užklausos forma
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobilus meniu
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileBackdrop = document.getElementById("mobileMenuBackdrop");

  const closeMobileMenu = () => {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.remove("is-open");
    if (mobileBackdrop) mobileBackdrop.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Atidaryti meniu");
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      if (mobileBackdrop) mobileBackdrop.classList.toggle("is-open", isOpen);
      document.body.classList.toggle("menu-open", isOpen);
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Uždaryti meniu" : "Atidaryti meniu");
    });

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener("click", closeMobileMenu);
    }

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMobileMenu();
        document.querySelectorAll(".nav-dropdown.is-open").forEach((d) => d.classList.remove("is-open"));
        if (document.activeElement) document.activeElement.blur();
      }
    });
  }

  // 2. Paprasta preliminari skaičiuoklė
  const areaRange = document.getElementById("calcAreaRange");
  const areaInput = document.getElementById("calcAreaInput");
  const surfaceBtns = document.querySelectorAll(".choice-btn[data-surface]");
  const thicknessSelect = document.getElementById("calcThickness");
  const equipmentSelect = document.getElementById("calcEquipment");

  const priceRangeEl = document.getElementById("calcPriceRange");
  const sumAreaEl = document.getElementById("sumArea");
  const sumSurfaceEl = document.getElementById("sumSurface");
  const sumThicknessEl = document.getElementById("sumThickness");
  const sumEquipmentEl = document.getElementById("sumEquipment");
  const applyBtn = document.getElementById("applyCalcToForm");

  let selectedSurfaceRate = 82;
  let selectedSurfaceLabel = "EPDM danga";

  const formatEur = (amount) =>
    Math.round(amount / 100) * 100
      ? (Math.round(amount / 100) * 100)
          .toString()
          .replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €"
      : Math.round(amount) + " €";

  function updateCalculator() {
    if (!areaInput || !thicknessSelect || !equipmentSelect || !priceRangeEl) {
      return;
    }

    const area = Math.max(1, Number(areaInput.value) || 0);
    const selectedThicknessOpt = thicknessSelect.options[thicknessSelect.selectedIndex];
    const thicknessExtra = Number(selectedThicknessOpt.dataset.extra || 0);
    const thicknessLabel = `${selectedThicknessOpt.value} mm`;

    const equipmentCost = Number(equipmentSelect.value || 0);
    const equipmentLabel =
      equipmentCost === 0
        ? "Be įrangos"
        : equipmentSelect.options[equipmentSelect.selectedIndex].text.split(" (")[0];

    const baseSurfaceTotal = area * (selectedSurfaceRate + thicknessExtra);
    const total = baseSurfaceTotal + equipmentCost;
    const minTotal = total * 0.9;
    const maxTotal = total * 1.12;

    priceRangeEl.textContent = `${formatEur(minTotal)} – ${formatEur(maxTotal)}`;
    if (sumAreaEl) sumAreaEl.textContent = `${area} m²`;
    if (sumSurfaceEl) sumSurfaceEl.textContent = selectedSurfaceLabel;
    if (sumThicknessEl) sumThicknessEl.textContent = thicknessLabel;
    if (sumEquipmentEl) sumEquipmentEl.textContent = equipmentLabel;

    return { area, selectedSurfaceLabel, thicknessLabel, equipmentLabel, minTotal, maxTotal };
  }

  function updateRangeTrack() {
    if (!areaRange) return;
    const min = Number(areaRange.min) || 0;
    const max = Number(areaRange.max) || 500;
    const val = Math.min(max, Math.max(min, Number(areaRange.value) || min));
    const pct = ((val - min) / (max - min)) * 100;
    areaRange.style.background =
      `linear-gradient(90deg, #176639 0%, #176639 ${pct}%, #dde2df ${pct}%, #dde2df 100%)`;
  }

  if (areaRange && areaInput) {
    areaRange.addEventListener("input", () => {
      areaInput.value = areaRange.value;
      updateRangeTrack();
      updateCalculator();
    });

    areaInput.addEventListener("input", () => {
      const val = Number(areaInput.value);
      if (val >= Number(areaRange.min) && val <= Number(areaRange.max)) {
        areaRange.value = String(val);
      }
      updateRangeTrack();
      updateCalculator();
    });
  }

  updateRangeTrack();

  // 4. Antraštės šešėlis ir mobilios apatinės juostos rodymas slenkant puslapiu
  const siteHeader = document.querySelector(".site-header");
  const mobileCtaBar = document.querySelector(".mobile-cta-bar");
  const inquirySection = document.getElementById("uzklausa");

  const syncScrollUI = () => {
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    if (mobileCtaBar) {
      const pastHero = window.scrollY > 460;
      let inInquiry = false;
      if (inquirySection) {
        const rect = inquirySection.getBoundingClientRect();
        inInquiry = rect.top < window.innerHeight * 0.65 && rect.bottom > 80;
      }
      mobileCtaBar.classList.toggle("is-visible", pastHero && !inInquiry);
    }
  };
  window.addEventListener("scroll", syncScrollUI, { passive: true });
  syncScrollUI();

  // 5. Subtilus elementų atsiradimas slenkant
  const revealTargets = document.querySelectorAll(
    ".reveal, .service-card, .benefit-card, .compare-card, .equip-item, .step-card, .package-card, .swatch-item, .mistake-card"
  );
  if ("IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach((el) => el.classList.add("reveal"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  surfaceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      surfaceBtns.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      selectedSurfaceRate = Number(btn.dataset.rate || 82);
      selectedSurfaceLabel = btn.textContent.trim();
      updateCalculator();
    });
  });

  if (thicknessSelect) {
    thicknessSelect.addEventListener("change", updateCalculator);
  }
  if (equipmentSelect) {
    equipmentSelect.addEventListener("change", updateCalculator);
  }

  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      const result = updateCalculator();
      const messageEl = document.getElementById("reqMessage");
      const typeEl = document.getElementById("reqType");
      const formSection = document.getElementById("uzklausos-forma") || document.getElementById("uzklausa");

      if (result && messageEl) {
        const calcSummaryText = [
          `Preliminarus skaičiavimas iš svetainės:`,
          `Plotas: ${result.area} m²`,
          `Danga: ${result.selectedSurfaceLabel}`,
          `Storis: ${result.thicknessLabel}`,
          `Įranga: ${result.equipmentLabel}`,
          `Orientacinė suma: ${formatEur(result.minTotal)} – ${formatEur(result.maxTotal)} be PVM`
        ].join("\n");
        messageEl.value = calcSummaryText;
      }

      if (typeEl && result) {
        if (result.equipmentLabel !== "Be įrangos") {
          typeEl.value = "Kompleksas: įranga + danga";
        } else if (result.selectedSurfaceLabel.toLowerCase().includes("sport")) {
          typeEl.value = "Lauko sporto aikštelė";
        } else {
          typeEl.value = "Liejama EPDM / SBR danga";
        }
      }

      if (formSection) {
        formSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  updateCalculator();

  // 3. Užklausos forma (kol kas demonstracinė / paruošta pajungti backend arba el. paštą)
  const inquiryForm = document.getElementById("inquiryForm");
  const formStatus = document.getElementById("formStatus");

  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = (inquiryForm.querySelector("#reqName")?.value || "").trim();
      const city = (inquiryForm.querySelector("#reqCity")?.value || "").trim();
      const email = (inquiryForm.querySelector("#reqEmail")?.value || "").trim();

      const consent = Boolean(inquiryForm.querySelector("#reqConsent")?.checked);

      if (!name || !city || !email || !email.includes("@")) {
        formStatus.textContent = "Užpildykite privalomus laukus: vardą arba įstaigą, miestą ir teisingą el. paštą.";
        formStatus.className = "form-status is-visible";
        formStatus.style.backgroundColor = "#f7eef0";
        formStatus.style.border = "1px solid #e2c6cb";
        formStatus.style.color = "#410b16";
        return;
      }

      if (!consent) {
        formStatus.textContent = "Pažymėkite sutikimą dėl duomenų naudojimo pagal privatumo politiką.";
        formStatus.className = "form-status is-visible";
        formStatus.style.backgroundColor = "#f7eef0";
        formStatus.style.border = "1px solid #e2c6cb";
        formStatus.style.color = "#410b16";
        return;
      }

      formStatus.innerHTML =
        `Ačiū, <strong>${name.replace(/[<>&"]/g, "")}</strong>. Užklausos forma šioje kūrimo versijoje (dev) veikia demonstraciniu režimu. ` +
        `Kai bus prijungtas domenas ir el. pašto siuntimas, laiškai keliaus tiesiai į Jūsų dėžutę.`;
      formStatus.className = "form-status form-status--success is-visible";
      formStatus.removeAttribute("style");
      inquiryForm.reset();
    });
  }

  // Automatinis užpildymas iš EPDM spalvų ir raštų derintuvo (epdm-danga.html)
  const urlParams = new URLSearchParams(window.location.search);
  const presetCombo = urlParams.get("derinys");
  const presetLevel = urlParams.get("lygis");
  if (presetCombo) {
    const msgEl = document.getElementById("reqMessage");
    const typeEl = document.getElementById("reqType");
    if (msgEl && !msgEl.value.trim()) {
      const lines = [`Pasirinktas EPDM spalvų derinys: ${presetCombo}`];
      if (presetLevel) lines.push(`Orientacinė kainos grupė: ${presetLevel}`);
      msgEl.value = lines.join("\n");
    }
    if (typeEl) {
      typeEl.value = "Liejama EPDM / SBR danga";
    }
  }
});

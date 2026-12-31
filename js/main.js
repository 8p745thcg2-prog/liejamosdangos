/* ==========================================================================
   Pagrindinis JavaScript: mobilus meniu, paprasta skaičiuoklė ir užklausos forma
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobilus meniu
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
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

  if (areaRange && areaInput) {
    areaRange.addEventListener("input", () => {
      areaInput.value = areaRange.value;
      updateCalculator();
    });

    areaInput.addEventListener("input", () => {
      const val = Number(areaInput.value);
      if (val >= Number(areaRange.min) && val <= Number(areaRange.max)) {
        areaRange.value = String(val);
      }
      updateCalculator();
    });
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
      const formSection = document.getElementById("uzklausa");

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

      if (!name || !city || !email) {
        formStatus.textContent = "Užpildykite privalomus laukus: vardą arba įstaigą, miestą ir el. paštą.";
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
});

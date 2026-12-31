/* ==========================================================================
   Automatinis dokumento / specifikacijos ruošinio generatorius (dev versija)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("specGenForm");
  if (!form) return;

  const orgTypeEl = document.getElementById("genOrgType");
  const cityEl = document.getElementById("genCity");
  const purposeEl = document.getElementById("genPurpose");
  const areaEl = document.getElementById("genArea");
  const hicEl = document.getElementById("genHic");
  const systemEl = document.getElementById("genSystem");
  const baseEl = document.getElementById("genBase");
  const colorEl = document.getElementById("genColor");
  const emailEl = document.getElementById("genEmail");
  const orgNameEl = document.getElementById("genOrgName");
  const phoneEl = document.getElementById("genPhone");
  const notesEl = document.getElementById("genNotes");

  const metricThicknessEl = document.getElementById("genMetricThickness");
  const metricAreaEl = document.getElementById("genMetricArea");
  const metricStandardsEl = document.getElementById("genMetricStandards");
  const metricBudgetEl = document.getElementById("genMetricBudget");

  const errorEl = document.getElementById("genError");
  const docStatusText = document.getElementById("genDocStatusText");
  const docContentEl = document.getElementById("genDocContent");
  const actionsEl = document.getElementById("genActions");
  const successNoticeEl = document.getElementById("genSuccessNotice");

  const downloadBtn = document.getElementById("genDownloadDoc");
  const printBtn = document.getElementById("genPrintPdf");
  const copyBtn = document.getElementById("genCopyText");

  let lastPlainText = "";
  let lastHtmlDoc = "";
  let lastFileName = "specifikacijos-ruosinys.doc";

  const thicknessExtraMap = {
    15: 0,
    30: 10,
    40: 18,
    50: 26,
    65: 38,
  };

  const formatEur = (amount) => {
    const rounded = Math.max(100, Math.round(amount / 100) * 100);
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function getValues() {
    const rawArea = Number(areaEl.value);
    const area = areaEl.value.trim() && rawArea > 0 ? rawArea : 0;

    const hicOpt = hicEl.options[hicEl.selectedIndex];
    const hasHic = Boolean(hicEl.value);
    const thickness = hasHic ? Number(hicOpt.dataset.thickness || 0) : 0;
    const hicLabel = hasHic ? hicOpt.text : "";

    const systemOpt = systemEl.options[systemEl.selectedIndex];
    const hasSystem = Boolean(systemEl.value);
    const baseRate = hasSystem ? Number(systemOpt.dataset.rate || 0) : 0;
    const systemLabel = hasSystem ? systemOpt.text : "";
    const systemValue = hasSystem ? systemOpt.value : "";

    const purposeValue = purposeEl.value;
    const purposeLabel = purposeValue ? purposeEl.options[purposeEl.selectedIndex].text : "";

    const base = baseEl.value;
    const needsBaseWork =
      Boolean(base) &&
      (base.toLowerCase().includes("neparuoštas") ||
        base.toLowerCase().includes("papildomai"));

    let minTotal = 0;
    let maxTotal = 0;
    if (area > 0 && hasHic && hasSystem) {
      const extra = thicknessExtraMap[thickness] ?? 18;
      const baseCost = area * (baseRate + extra);
      minTotal = baseCost * 0.9 + (needsBaseWork ? area * 22 : 0);
      maxTotal = baseCost * 1.12 + (needsBaseWork ? area * 34 : 0);
    }

    const standards =
      purposeValue === "playground"
        ? "LST EN 1177:2018+A1:2024 / HN 131:2023"
        : purposeValue === "sport"
        ? "EN 14877"
        : purposeValue === "universal"
        ? "LST EN 1177:2018+A1:2024"
        : "";

    return {
      orgType: orgTypeEl.value,
      city: cityEl.value.trim(),
      purposeValue,
      purposeLabel,
      area,
      hasHic,
      hicLabel,
      thickness,
      hasSystem,
      systemValue,
      systemLabel,
      base,
      needsBaseWork,
      color: colorEl.value || "Nenurodyta (derinama)",
      email: emailEl.value.trim(),
      orgName: orgNameEl.value.trim(),
      phone: phoneEl.value.trim(),
      notes: notesEl.value.trim(),
      minTotal,
      maxTotal,
      standards,
    };
  }

  function updateSummary() {
    const v = getValues();
    if (metricThicknessEl) {
      metricThicknessEl.textContent = v.hasHic ? `${v.thickness} mm` : "–";
    }
    if (metricAreaEl) {
      metricAreaEl.textContent = v.area > 0 ? `${v.area} m²` : "–";
    }
    if (metricStandardsEl) {
      metricStandardsEl.textContent = v.standards || "–";
    }
    if (metricBudgetEl) {
      metricBudgetEl.textContent =
        v.minTotal > 0 ? `${formatEur(v.minTotal)} – ${formatEur(v.maxTotal)}` : "–";
    }
  }

  function buildDocument(v) {
    const today = new Date().toLocaleDateString("lt-LT");
    const orgLine = v.orgName ? `${v.orgName} (${v.orgType})` : v.orgType;
    const title = `Preliminari techninės specifikacijos suvestinė`;
    const budgetText = `${formatEur(v.minTotal)} – ${formatEur(v.maxTotal)} be PVM`;

    const baseRequirement = v.needsBaseWork
      ? `Pagrindas šiuo metu neparuoštas. Prieš rengiant galutinius pirkimo dokumentus būtina įvertinti skaldos, bordiūrų ir lyginimo darbų apimtis.`
      : `Numatomas pagrindas: ${v.base}. Prieš dangos liejimą pagrindas turi būti tvirtas, sausas, švarus ir su nuolydžiu vandens nutekėjimui.`;

    const layerDesc =
      v.systemValue === "sbr"
        ? `Dviejų sluoksnių sistema (apatinis amortizuojantis SBR gumos sluoksnis ir viršutinis spalvotas EPDM granulių sluoksnis su poliuretano rišikliu).`
        : v.systemValue === "sport"
        ? `Vandeniui pralaidi sportinė liejama EPDM / SBR granulių sistema su galimybe sužymėti sporto linijas.`
        : v.systemValue === "sport_spray"
        ? `Dviejų sluoksnių purškiama sportinė sistema (elastingas SBR pagrindas ir purškiamas poliuretano bei smulkių EPDM granulių viršutinis sluoksnis).`
        : v.systemValue === "sport_pur"
        ? `Vandeniui nelaidi pilna poliuretaninė (PUR) sporto sistema su EPDM granulėmis, skirta intensyvioms aikštelėms ir bėgimo takams.`
        : v.systemValue === "sport_acrylic"
        ? `Kieta daugiasluoksnė akrilinė lauko sporto danga ant asfalto arba betono, pritaikyta teniso ir krepšinio aikštelėms.`
        : `Besiūlė, vandeniui pralaidi liejama EPDM granulių danga su poliuretano rišikliu.`;

    const plainLines = [
      title.toUpperCase(),
      `Data: ${today}`,
      ``,
      `1. BENDROJI INFORMACIJA`,
      `Užsakovas: ${orgLine}`,
      `Objekto vieta: ${v.city}`,
      `Aikštelės paskirtis: ${v.purposeLabel}`,
      `Preliminarus plotas: ${v.area} m²`,
      ``,
      `2. REKOMENDUOJAMI DANGOS PARAMETRAI`,
      `Dangos sistema: ${v.systemLabel}`,
      `Sistemos aprašymas: ${layerDesc}`,
      `Didžiausias kritimo aukštis (HIC): ${v.hicLabel}`,
      `Rekomenduojamas bendras storis: apie ${v.thickness} mm`,
      `Pageidaujama spalva: ${v.color}`,
      `Taikomi standartai: ${v.standards}`,
      ``,
      `3. PAGRINDO REIKALAVIMAI`,
      baseRequirement,
      ``,
      `4. ORIENTACINIS BIUDŽETAS`,
      `Preliminari suma: ${budgetText}`,
      `Pastaba: galutinė kaina ir pirkimo reikalavimai tikslinami įvertinus objekto nuotraukas arba sklypo planą, privažiavimą, spalvų skaičių ir papildomus darbus.`,
      ``,
      `5. REKOMENDUOJAMAS KITAS ŽINGSNIS PIRKIMUI`,
      `Norint gauti galutinę techninę specifikaciją viešajam pirkimui arba apklausai, atsiųskite esamos aikštelės nuotraukas arba sklypo planą el. paštu info@liejamosdangos.lt (arba tel. +370 641 11306).`,
    ];

    if (v.notes) {
      plainLines.splice(17, 0, ``, `Papildomos pastabos: ${v.notes}`);
    }

    lastPlainText = plainLines.join("\n");
    lastFileName = `liejama-danga-${v.area}m2-suvestine.doc`;

    const htmlBody = `
      <div class="generated-doc">
        <div class="generated-doc__meta">
          <span>${escapeHtml(today)}</span>
          <span>Preliminarus ruošinys pirkimo planavimui</span>
        </div>
        <h3>${escapeHtml(title)}</h3>

        <h4>1. Bendroji informacija</h4>
        <ul>
          <li><strong>Užsakovas:</strong> ${escapeHtml(orgLine)}</li>
          <li><strong>Objekto vieta:</strong> ${escapeHtml(v.city)}</li>
          <li><strong>Paskirtis:</strong> ${escapeHtml(v.purposeLabel)}</li>
          <li><strong>Preliminarus plotas:</strong> ${v.area} m²</li>
        </ul>

        <h4>2. Rekomenduojami dangos parametrai</h4>
        <ul>
          <li><strong>Dangos sistema:</strong> ${escapeHtml(v.systemLabel)}</li>
          <li><strong>Aprašymas:</strong> ${escapeHtml(layerDesc)}</li>
          <li><strong>Didžiausias kritimo aukštis (HIC):</strong> ${escapeHtml(v.hicLabel)}</li>
          <li><strong>Rekomenduojamas storis:</strong> apie ${v.thickness} mm</li>
          <li><strong>Pageidaujama spalva:</strong> ${escapeHtml(v.color)}</li>
          <li><strong>Standartai:</strong> ${escapeHtml(v.standards)}</li>
        </ul>

        <h4>3. Pagrindo reikalavimai</h4>
        <p>${escapeHtml(baseRequirement)}</p>
        ${v.notes ? `<p><strong>Papildomos pastabos:</strong> ${escapeHtml(v.notes)}</p>` : ""}

        <h4>4. Orientacinis biudžetas</h4>
        <p><strong>${escapeHtml(budgetText)}</strong>. Galutinė kaina tikslinama įvertinus objekto vietą, pagrindo būklę, spalvų skaičių ir papildomus darbus.</p>

        <div class="generated-doc__cta">
          <strong>Reikia galutinių dokumentų pirkimui?</strong>
          <span>Atsiųskite aikštelės nuotrauką arba planą į <a href="mailto:info@liejamosdangos.lt">info@liejamosdangos.lt</a> arba susisiekite tel. <a href="tel:+37064111306">+370 641 11306</a> – patikslinsime specifikaciją pagal realų sklypą.</span>
        </div>
      </div>
    `;

    lastHtmlDoc = `<!DOCTYPE html><html lang="lt"><head><meta charset="UTF-8"><title>${escapeHtml(title)}</title>
      <style>body{font-family:Arial,sans-serif;line-height:1.5;color:#1c2124;padding:28px;}h3{color:#176639;margin-bottom:8px;}h4{margin:18px 0 6px;color:#393e42;}ul{margin:4px 0 12px;padding-left:20px;}p{margin:6px 0;}.generated-doc__meta{font-size:12px;color:#667077;margin-bottom:10px;display:flex;justify-content:space-between;}.generated-doc__cta{margin-top:18px;padding:12px;background:#edf5f0;border:1px solid #c9dfd1;}</style>
      </head><body>${htmlBody}</body></html>`;

    return htmlBody;
  }

  [areaEl, hicEl, systemEl, purposeEl, baseEl].forEach((el) => {
    if (el) el.addEventListener("input", updateSummary);
    if (el) el.addEventListener("change", updateSummary);
  });

  updateSummary();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = getValues();

    if (
      !v.orgType ||
      !v.city ||
      !v.purposeValue ||
      v.area <= 0 ||
      !v.hasHic ||
      !v.hasSystem ||
      !v.base ||
      !v.email ||
      !v.email.includes("@")
    ) {
      errorEl.textContent =
        "Užpildykite visus privalomus laukus, pažymėtus žvaigždute (*), ir įveskite teisingą el. pašto adresą.";
      errorEl.className = "form-status is-visible";
      errorEl.style.backgroundColor = "#f7eef0";
      errorEl.style.border = "1px solid #e2c6cb";
      errorEl.style.color = "#410b16";
      return;
    }

    const consentEl = document.getElementById("genConsent");
    if (consentEl && !consentEl.checked) {
      errorEl.textContent = "Pažymėkite sutikimą dėl duomenų naudojimo pagal privatumo politiką.";
      errorEl.className = "form-status is-visible";
      errorEl.style.backgroundColor = "#f7eef0";
      errorEl.style.border = "1px solid #e2c6cb";
      errorEl.style.color = "#410b16";
      return;
    }

    errorEl.className = "form-status";
    errorEl.textContent = "";

    docContentEl.innerHTML = buildDocument(v);
    docContentEl.classList.remove("is-locked");
    docStatusText.textContent = `Sugeneruota pagal suvestus duomenis (${v.city}, ${v.area} m²).`;
    actionsEl.hidden = false;

    successNoticeEl.innerHTML =
      `Suvestinė atrakinta. Demonstracinėje versijoje el. paštas (<strong>${escapeHtml(v.email)}</strong>) dar nesiunčiamas į serverį – ` +
      `kai prijungsime el. paštą arba Google Sheets, kiekviena užklausa iškart keliaus Jums.`;
    successNoticeEl.className = "form-status form-status--success is-visible";

    docContentEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!lastPlainText) return;
      try {
        await navigator.clipboard.writeText(lastPlainText);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Nukopijuota ✓";
        setTimeout(() => (copyBtn.textContent = orig), 2000);
      } catch {
        alert("Nepavyko automatiškai nukopijuoti. Pažymėkite tekstą ranka ir nukopijuokite.");
      }
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (!lastHtmlDoc) return;
      const blob = new Blob(["\ufeff", lastHtmlDoc], { type: "application/msword" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = lastFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }

  // Automatinis užpildymas iš storio arba sporto parinkiklio
  const params = new URLSearchParams(window.location.search);
  const presetPurpose = params.get("purpose");
  const presetHic = params.get("hic");
  const presetSystem = params.get("system");
  const presetEquip = params.get("iranga");
  if (presetPurpose && purposeEl) {
    const hasOpt = Array.from(purposeEl.options).some((opt) => opt.value === presetPurpose);
    if (hasOpt) purposeEl.value = presetPurpose;
  }
  if (presetHic && hicEl) {
    const hasOpt = Array.from(hicEl.options).some((opt) => opt.value === presetHic);
    if (hasOpt) hicEl.value = presetHic;
  }
  if (presetSystem && systemEl) {
    const hasOpt = Array.from(systemEl.options).some((opt) => opt.value === presetSystem);
    if (hasOpt) systemEl.value = presetSystem;
  }
  if (presetEquip && notesEl && !notesEl.value.trim()) {
    notesEl.value = `Pasirinktas tipas / paskirtis: ${presetEquip}`;
  }
  if (presetPurpose || presetHic || presetSystem || presetEquip) {
    updateSummary();
  }
});
